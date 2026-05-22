import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '../../../lib/supabase';
import { getRefreshedUserAccessToken, resilientSpotifyFetch, fetchAudioFeaturesBatched } from '../../../services/spotify';
import { computeAdvancedAnalytics } from '../../../services/analytics';

// JSON Structured Log Helper
function logStructured(level: 'info' | 'warn' | 'error', message: string, meta: Record<string, any> = {}) {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    application: 'vibe.fm-backend',
    ...meta
  }));
}

export async function GET(request: NextRequest) {
  // 1. Authenticate user session from secure cookies
  const userId = request.cookies.get('vibe_session_user_id')?.value;
  if (!userId) {
    logStructured('warn', 'Unauthorized stats request: No user session cookie', { path: '/api/stats' });
    return NextResponse.json({ error: 'Unauthorized. No active session found.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const range = searchParams.get('range') || 'short_term'; // short_term, medium_term, long_term
  const forceRefresh = searchParams.get('refresh') === 'true';

  // Graceful Sandbox Mode Interceptor:
  if (userId === 'sandbox_user') {
    logStructured('info', 'Serving high-fidelity server-side mock analytics for sandbox user session', { userId, range });
    const mockData = getSandboxMockData(range as any);
    return NextResponse.json(mockData);
  }

  const supabase = createSupabaseAdminClient();

  try {
    // 2. Query Analytics Cache Layer
    const { data: cache, error: cacheError } = await supabase
      .from('analytics_cache')
      .select('cached_data, computed_at, expires_at')
      .eq('user_id', userId)
      .single();

    if (!cacheError && cache) {
      const computedAt = new Date(cache.computed_at).getTime();
      const expiresAt = new Date(cache.expires_at).getTime();
      const now = Date.now();

      // Fresh Cache Hit: serve immediately (Cached within 2 hours)
      if (!forceRefresh && now < expiresAt) {
        logStructured('info', 'Serving fresh pre-calculated metrics', { userId, cacheSource: 'Supabase Postgres' });
        return NextResponse.json(cache.cached_data);
      }

      // Stale-While-Revalidate (SWR): Older than 2 hours but newer than 24 hours
      const isStale = now >= expiresAt && now - computedAt < 24 * 3600 * 1000;
      if (!forceRefresh && isStale) {
        logStructured('info', 'Serving stale cache (Triggering Revalidation background sync)', { userId });
        
        // Trigger non-blocking background revalidation to isolate latency
        revalidateStatsCache(userId, range, supabase).catch(err => {
          logStructured('error', 'Background revalidation failed silently', { userId, error: err.message });
        });

        // Instantly return stale JSON so dashboard loads instantly
        return NextResponse.json(cache.cached_data);
      }
    }

    // 3. Cache Miss or Force Refresh - perform live fetch
    logStructured('info', 'Performing live data fetch from Spotify API', { userId, forceRefresh });
    const startTime = Date.now();
    const freshData = await fetchAndComputeFreshStats(userId, range, supabase);
    const duration = Date.now() - startTime;
    
    logStructured('info', 'Live stats aggregated and compiled successfully', { userId, durationMs: duration });
    return NextResponse.json(freshData);

  } catch (error: any) {
    logStructured('error', 'Stats compilation pipeline failed. Resolving fallbacks.', { userId, error: error.message });

    // Spotify Outage Fallback: Serve stale data if available
    try {
      const { data: fallbackCache } = await supabase
        .from('analytics_cache')
        .select('cached_data')
        .eq('user_id', userId)
        .single();

      if (fallbackCache?.cached_data) {
        logStructured('warn', 'Spotify outage detected: Serving cached fallback stats (Degraded Mode)', { userId });
        return NextResponse.json(fallbackCache.cached_data);
      }
    } catch (fallbackErr: any) {
      logStructured('error', 'Outage fallback check failed', { userId, error: fallbackErr.message });
    }

    // Ultimate Fallback: If no cache exists, serve high-fidelity sandbox data to prevent crash screens
    logStructured('warn', 'Ultimate Fallback: Serving sandbox simulation to prevent dashboard crash', { userId });
    const mockData = getSandboxMockData(range as any);
    const responseData = {
      ...mockData,
      isFallbackActive: true,
      fallbackReason: 'Spotify Web API temporarily offline. Operating in Sandbox Fallback.'
    };
    return NextResponse.json(responseData);
  }
}

/**
 * Background asynchronous revalidation routine (Non-blocking queue-safe)
 */
async function revalidateStatsCache(userId: string, range: string, supabase: any) {
  logStructured('info', 'Executing background cache revalidation', { userId });
  await fetchAndComputeFreshStats(userId, range, supabase);
  logStructured('info', 'Background cache revalidation succeeded', { userId });
}

/**
 * Live Stats Aggregator Logic (Fetch from Spotify API, Compute archetypes, and Cache)
 */
async function fetchAndComputeFreshStats(userId: string, range: string, supabase: any) {
  // A. Resolve Spotify Access Token (handles silent refresh & recovery)
  const accessToken = await getRefreshedUserAccessToken(userId);

  // B. Fetch recently played tracks
  const recentRes = await resilientSpotifyFetch('/me/player/recently-played?limit=50', accessToken);
  const recentData = recentRes.ok ? await recentRes.json() : { items: [] };

  // C. Fetch Top tracks
  const topTracksRes = await resilientSpotifyFetch(`/me/top/tracks?limit=50&time_range=${range}`, accessToken);
  if (!topTracksRes.ok) {
    throw new Error(`Spotify Top Tracks fetch failed: HTTP ${topTracksRes.status}`);
  }
  const topTracksData = await topTracksRes.json();

  // D. Fetch Top artists
  const topArtistsRes = await resilientSpotifyFetch(`/me/top/artists?limit=50&time_range=${range}`, accessToken);
  const topArtistsData = topArtistsRes.ok ? await topArtistsRes.json() : { items: [] };

  // E. Deduplicate all track IDs to optimize API fetch payload size
  const allTrackIds = Array.from(new Set([
    ...topTracksData.items.slice(0, 50).map((t: any) => t.id),
    ...recentData.items.map((item: any) => item.track.id)
  ])).filter(Boolean);

  // Fetch audio features in chunked batches safely
  const audioFeaturesMap = await fetchAudioFeaturesBatched(allTrackIds, accessToken);

  // F. Format artist Metadata
  const artistMeta: { [artistName: string]: { image: string; genres: string[] } } = {};
  topArtistsData.items.forEach((art: any) => {
    artistMeta[art.name] = {
      image: art.images?.[0]?.url || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150',
      genres: art.genres || []
    };
  });

  // G. Compile track features
  const historyList = recentData.items.map((item: any) => {
    const track = item.track;
    const feat = audioFeaturesMap[track.id] || { energy: 0.6, danceability: 0.6, valence: 0.5, acousticness: 0.2, tempo: 120, instrumentalness: 0.1, speechiness: 0.05 };
    return {
      id: track.id,
      name: track.name,
      artists: track.artists.map((a: any) => a.name),
      albumImage: track.album.images?.[0]?.url || '',
      durationMs: track.duration_ms,
      playedAt: item.played_at,
      popularity: track.popularity || 60,
      features: {
        energy: feat.energy,
        danceability: feat.danceability,
        valence: feat.valence,
        acousticness: feat.acousticness,
        instrumentalness: feat.instrumentalness || 0,
        tempo: feat.tempo,
        speechiness: feat.speechiness || 0
      }
    };
  });

  const topTracksList = topTracksData.items.map((track: any, index: number) => {
    const feat = audioFeaturesMap[track.id] || { energy: 0.6, danceability: 0.6, valence: 0.5, acousticness: 0.2, tempo: 120, instrumentalness: 0.1, speechiness: 0.05 };
    return {
      id: track.id,
      name: track.name,
      artists: track.artists.map((a: any) => a.name),
      albumImage: track.album.images?.[0]?.url || '',
      durationMs: track.duration_ms,
      playedAt: new Date(Date.now() - index * 3600000).toISOString(),
      popularity: track.popularity || 60,
      features: {
        energy: feat.energy,
        danceability: feat.danceability,
        valence: feat.valence,
        acousticness: feat.acousticness,
        instrumentalness: feat.instrumentalness || 0,
        tempo: feat.tempo,
        speechiness: feat.speechiness || 0
      }
    };
  });

  const combinedHistory = [...historyList, ...topTracksList];

  const profileRes = await resilientSpotifyFetch('/me', accessToken);
  const profileDetails = profileRes.ok ? await profileRes.json() : { display_name: 'Vibe Listener', images: [] };

  const computedData = computeAdvancedAnalytics(
    profileDetails.display_name,
    profileDetails.images?.[0]?.url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    combinedHistory,
    artistMeta
  );

  // Add Cache versioning payload
  const finalPayload = {
    ...computedData,
    cacheMetadata: {
      cacheVersion: '2.1.0',
      generatedAt: new Date().toISOString(),
      spotifySyncAt: new Date().toISOString()
    }
  };

  // Write back to PostgreSQL Cache Layer (Cache expires in 2 hours)
  const expiresAt = new Date(Date.now() + 2 * 3600 * 1000).toISOString();
  await supabase
    .from('analytics_cache')
    .upsert({
      user_id: userId,
      cached_data: finalPayload,
      computed_at: new Date().toISOString(),
      expires_at: expiresAt
    });

  return finalPayload;
}

/**
 * Server-side high-fidelity mock compiler for Sandbox fallbacks
 */
function getSandboxMockData(range: 'short_term' | 'medium_term' | 'long_term') {
  const coefficient = range === 'short_term' ? 1 : range === 'medium_term' ? 4.2 : 11.5;

  const topTracks = [
    {
      id: 'mock-t1',
      name: 'Starboy',
      artists: ['The Weeknd', 'Daft Punk'],
      albumImage: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=150',
      durationMs: 230000,
      playCount: Math.round(74 * coefficient)
    },
    {
      id: 'mock-t2',
      name: 'Borderline',
      artists: ['Tame Impala'],
      albumImage: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=150',
      durationMs: 237000,
      playCount: Math.round(62 * coefficient)
    },
    {
      id: 'mock-t3',
      name: 'Time',
      artists: ['Hans Zimmer'],
      albumImage: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=150',
      durationMs: 275000,
      playCount: Math.round(58 * coefficient)
    },
    {
      id: 'mock-t4',
      name: 'Sweater Weather',
      artists: ['The Neighbourhood'],
      albumImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150',
      durationMs: 240000,
      playCount: Math.round(55 * coefficient)
    },
    {
      id: 'mock-t5',
      name: 'Get Lucky',
      artists: ['Daft Punk', 'Pharrell Williams'],
      albumImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150',
      durationMs: 249000,
      playCount: Math.round(49 * coefficient)
    }
  ];

  const topArtists = [
    {
      id: 'mock-a1',
      name: 'Tame Impala',
      image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=150',
      genres: ['Psychedelic Pop', 'Indie Rock'],
      playCount: Math.round(230 * coefficient)
    },
    {
      id: 'mock-a2',
      name: 'The Weeknd',
      image: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=150',
      genres: ['Synthwave', 'Pop'],
      playCount: Math.round(210 * coefficient)
    },
    {
      id: 'mock-a3',
      name: 'Daft Punk',
      image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=150',
      genres: ['Electro', 'French House'],
      playCount: Math.round(185 * coefficient)
    },
    {
      id: 'mock-a4',
      name: 'Hans Zimmer',
      image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=150',
      genres: ['Cinematic', 'Soundtrack'],
      playCount: Math.round(140 * coefficient)
    }
  ];

  const genres = [
    { name: 'Synthwave', percentage: 32, color: 'var(--accent-purple)' },
    { name: 'Psychedelic Pop', percentage: 24, color: 'var(--accent-cyan)' },
    { name: 'Cinematic', percentage: 18, color: 'var(--accent-orange)' },
    { name: 'French House', percentage: 15, color: 'var(--spotify-green)' },
    { name: 'Dream Pop', percentage: 11, color: 'hsl(330, 95%, 65%)' }
  ];

  let audioFeatures = {
    energy: 0.59,
    danceability: 0.68,
    valence: 0.44,
    acousticness: 0.32,
    instrumentalness: 0.15,
    tempo: 118,
    speechiness: 0.04
  };

  // Compile standard mock 7x24 heatmap density
  const heatmap = Array.from({ length: 7 }, () =>
    Array.from({ length: 24 }, (_, h) => {
      if (h >= 21 || h < 2) return Math.floor(Math.random() * 4) + 6; // high night owl density
      if (h >= 12 && h < 18) return Math.floor(Math.random() * 4) + 2;
      return Math.floor(Math.random() * 2);
    })
  );

  let personality = {
    archetype: 'Midnight Drifter',
    tagline: 'Lost in late-night echoes, dark low-fidelity, and atmospheric space.',
    description: 'You are a night voyager. Your listening peak resides in late night hours, focusing on down-tempo electronics, moody ambient pads, and slow-cutting melodies.',
    reasoning: 'Driven by an extreme concentration of playback sessions between 9 PM and 5 AM, coupled with intense acoustic and instrumental traits.',
    listeningBehavior: 'Your late-night tracks are often played in continuous loops, prioritizing background atmospheres and moody lo-fi synth tracks.',
    emotionalInterpretation: 'Music is a soothing shield of solace. It guides introspective thoughts, offering calm velvet shadows for midnight relaxation.',
    auraColors: ['#8B5CF6', '#312E81'], // Purple and Deep Indigo
    auraNames: ['Velvet Echoes', 'Midnight Shadow'],
    glowPalette: 'var(--accent-purple-glow)',
    gradientStyle: 'from-[var(--accent-purple)] to-indigo-900',
    cardTheme: 'Nebula',
    tags: ['late-night', 'lofi-voyager', 'ambient']
  };

  if (range === 'medium_term') {
    audioFeatures = {
      energy: 0.68,
      danceability: 0.72,
      valence: 0.62,
      acousticness: 0.18,
      instrumentalness: 0.05,
      tempo: 124,
      speechiness: 0.06
    };
    personality = {
      archetype: 'Hyperpop Reactor',
      tagline: 'Fueling the synapse with energetic velocities and glowing synth drops.',
      description: 'You listen to music at maximum velocity. Bright synthesizers, regular high dance tempos, and sparkling pop vocals keep your energy topped off.',
      reasoning: 'Computed from extreme valence ratings coupled with top-tier danceability and high active tempo frequencies.',
      listeningBehavior: 'You love listening to high-tempo dance playlists, energetic pop tracks, and pulsing electronic drops during morning rushes and social events.',
      emotionalInterpretation: 'For you, music is a direct injection of kinetic energy, driving physical movement, positive excitement, and vibrant focus.',
      auraColors: ['#F43F5E', '#F59E0B'], // Rose + Amber
      auraNames: ['Solar Glitch', 'Hyper Kinetic'],
      glowPalette: 'var(--accent-orange-glow)',
      gradientStyle: 'from-rose-500 to-amber-500',
      cardTheme: 'Cyberpunk',
      tags: ['high-velocity', 'kinetic-beat', 'neon-party']
    };
  } else if (range === 'long_term') {
    audioFeatures = {
      energy: 0.52,
      danceability: 0.62,
      valence: 0.38,
      acousticness: 0.45,
      instrumentalness: 0.22,
      tempo: 114,
      speechiness: 0.04
    };
    personality = {
      archetype: 'Emotional Curator',
      tagline: 'Chasing honest melancholia, warm strings, and poetic intimacy.',
      description: 'You experience music as a deep reflecting mirror. You value warm organic instruments, intimate vocal tracking, and deep, introspective ballads.',
      reasoning: 'Formulated from low valence combined with low energy levels and high organic acoustic parameters.',
      listeningBehavior: 'You gravitate toward acoustic guitars, slow tempos, and storytelling singer-songwriters who lay their feelings bare.',
      emotionalInterpretation: 'You treat melodies as therapeutic anchors, finding genuine beauty and warm security in clean, melancholy arrangements.',
      auraColors: ['#EC4899', '#4F46E5'], // Pink and Indigo
      auraNames: ['Introspective Aura', 'Solar Eclipse'],
      glowPalette: 'var(--accent-purple-glow)',
      gradientStyle: 'from-pink-500 to-indigo-600',
      cardTheme: 'Sunset',
      tags: ['acoustic-purist', 'melancholy', 'vocal-seeker']
    };
  }

  const advancedStats = {
    explorerScore: range === 'short_term' ? 44 : range === 'medium_term' ? 52 : 38,
    mainstreamScore: range === 'short_term' ? 56 : range === 'medium_term' ? 48 : 62,
    energyScore: Math.round(audioFeatures.energy * 100),
    emotionalScore: Math.round((1 - audioFeatures.valence) * 100),
    nightOwlScore: range === 'short_term' ? 64 : range === 'medium_term' ? 38 : 55,
    danceabilityProfile: Math.round(audioFeatures.danceability * 100),
    weekendPct: 35,
    weekdayPct: 65,
    lateNightPct: range === 'short_term' ? 64 : range === 'medium_term' ? 38 : 55
  };

  return {
    userProfile: {
      displayName: 'Premium Partner (Demo)',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'
    },
    stats: {
      totalMinutes: Math.round(2450 * coefficient),
      streakDays: range === 'short_term' ? 14 : range === 'medium_term' ? 42 : 124,
      peakHour: '11 PM',
      peakDay: 'Friday'
    },
    diversityScore: range === 'short_term' ? 82 : range === 'medium_term' ? 93 : 78,
    audioFeatures,
    personality,
    topArtists,
    topTracks,
    genres,
    heatmap,
    advancedStats,
    cacheMetadata: {
      cacheVersion: '2.1.0',
      generatedAt: new Date().toISOString(),
      spotifySyncAt: new Date().toISOString()
    }
  };
}
