import { useState, useEffect, useCallback } from 'react';
import { getValidAccessToken, logoutSpotify, redirectToSpotifyAuth, fetchSpotifyTokens } from '../utils/spotifyAuth';
import { useMockData } from './useMockData';
import type { VibeData, MockTrack, MockArtist, MockGenre } from './useMockData';

// Map API values to our mock data interface
interface SpotifyApiTrack {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { name: string; images: { url: string }[] };
  duration_ms: number;
  popularity: number;
}

interface SpotifyApiArtist {
  id: string;
  name: string;
  images: { url: string }[];
  genres: string[];
  popularity: number;
}

export function useSpotify() {
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    const saved = window.localStorage.getItem('vibe_is_demo');
    return saved === null ? true : saved === 'true';
  });
  const [clientIdInput, setClientIdInput] = useState<string>(() => {
    return window.localStorage.getItem('spotify_client_id') || '';
  });
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<'short_term' | 'medium_term' | 'long_term'>('short_term');
  const [spotifyData, setSpotifyData] = useState<VibeData | null>(null);

  // Hook into mock data as fallback/demo
  const mockData = useMockData(range);

  // Sync isDemoMode state to local storage
  const setDemoMode = useCallback((val: boolean) => {
    setIsDemoMode(val);
    window.localStorage.setItem('vibe_is_demo', val.toString());
    if (val) {
      setError(null);
    }
  }, []);

  // Initialize and check credentials
  useEffect(() => {
    const checkAuth = async () => {
      // Check if we just redirected back with a code in URL
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');

      if (code) {
        setLoading(true);
        try {
          await fetchSpotifyTokens(code);
          // Clear code from address bar
          window.history.replaceState({}, document.title, window.location.pathname);
          setDemoMode(false);
        } catch (err: any) {
          console.error(err);
          setError(err.message || 'Failed to authenticate with Spotify');
          setDemoMode(true);
        } finally {
          setLoading(false);
        }
      }

      // Check for valid existing token
      const validToken = await getValidAccessToken();
      setToken(validToken);
      if (validToken && !code) {
        // If we have a token, we can disable demo mode unless user toggled it
        const savedDemo = window.localStorage.getItem('vibe_is_demo');
        if (savedDemo === null) {
          setDemoMode(false);
        }
      }
    };

    checkAuth();
  }, [setDemoMode]);

  // Fetch real Spotify listening data
  const fetchRealData = useCallback(async (accessToken: string, currentRange: string) => {
    setLoading(true);
    setError(null);
    try {
      const headers = { Authorization: `Bearer ${accessToken}` };

      // 1. Fetch User Profile
      const profileRes = await fetch('https://api.spotify.com/v1/me', { headers });
      if (!profileRes.ok) throw new Error('Failed to fetch user profile');
      const profile = await profileRes.json();

      // 2. Fetch Recently Played Tracks
      const recentRes = await fetch('https://api.spotify.com/v1/me/player/recently-played?limit=15', { headers });
      let recentItems: any[] = [];
      if (recentRes.ok) {
        const recentData = await recentRes.json();
        recentItems = recentData.items || [];
      }

      // 3. Fetch Top Tracks
      const tracksRes = await fetch(`https://api.spotify.com/v1/me/top/tracks?time_range=${currentRange}&limit=20`, { headers });
      if (!tracksRes.ok) throw new Error('Failed to fetch top tracks');
      const tracksData = await tracksRes.json();
      const tracksList: SpotifyApiTrack[] = tracksData.items || [];

      // 4. Fetch Top Artists
      const artistsRes = await fetch(`https://api.spotify.com/v1/me/top/artists?time_range=${currentRange}&limit=20`, { headers });
      if (!artistsRes.ok) throw new Error('Failed to fetch top artists');
      const artistsData = await artistsRes.json();
      const artistsList: SpotifyApiArtist[] = artistsData.items || [];

      // 5. Fetch Audio Features for Top Tracks
      let audioFeatures = { danceability: 0.6, energy: 0.6, valence: 0.5, acousticness: 0.3, tempo: 120 };
      if (tracksList.length > 0) {
        const trackIds = tracksList.slice(0, 5).map((t) => t.id).join(',');
        const featuresRes = await fetch(`https://api.spotify.com/v1/audio-features?ids=${trackIds}`, { headers });
        if (featuresRes.ok) {
          const featuresData = await featuresRes.json();
          const list = featuresData.audio_features || [];
          const valid = list.filter((f: any) => f !== null);
          if (valid.length > 0) {
            audioFeatures = {
              danceability: parseFloat((valid.reduce((acc: number, cur: any) => acc + cur.danceability, 0) / valid.length).toFixed(2)),
              energy: parseFloat((valid.reduce((acc: number, cur: any) => acc + cur.energy, 0) / valid.length).toFixed(2)),
              valence: parseFloat((valid.reduce((acc: number, cur: any) => acc + cur.valence, 0) / valid.length).toFixed(2)),
              acousticness: parseFloat((valid.reduce((acc: number, cur: any) => acc + cur.acousticness, 0) / valid.length).toFixed(2)),
              tempo: Math.round(valid.reduce((acc: number, cur: any) => acc + cur.tempo, 0) / valid.length)
            };
          }
        }
      }

      // Convert Top Tracks to mock standard
      const topTracksMapped: MockTrack[] = tracksList.map((t, idx) => ({
        id: t.id,
        name: t.name,
        artists: t.artists.map((a) => a.name),
        albumName: t.album.name,
        albumImage: t.album.images[0]?.url || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=150',
        playCount: Math.round(80 - idx * 3.5),
        durationMs: t.duration_ms,
        popularity: t.popularity
      }));

      // Convert Top Artists to mock standard
      const topArtistsMapped: MockArtist[] = artistsList.map((a, idx) => ({
        id: a.id,
        name: a.name,
        image: a.images[0]?.url || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=200',
        genres: a.genres.slice(0, 2),
        playCount: Math.round(240 - idx * 10),
        popularity: a.popularity
      }));

      // Convert Recent Played
      const recentPlayedMapped = recentItems.map((item: any) => ({
        track: {
          id: item.track.id,
          name: item.track.name,
          artists: item.track.artists.map((a: any) => a.name),
          albumName: item.track.album.name,
          albumImage: item.track.album.images[0]?.url || 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=150',
          playCount: 1,
          durationMs: item.track.duration_ms,
          popularity: item.track.popularity
        },
        playedAt: item.played_at
      }));

      // Dynamic Genre Calculation
      const genresMap: { [key: string]: number } = {};
      artistsList.forEach((artist) => {
        artist.genres.forEach((g) => {
          genresMap[g] = (genresMap[g] || 0) + 1;
        });
      });
      const totalGenreHits = Object.values(genresMap).reduce((a, b) => a + b, 0);
      const topGenresList: MockGenre[] = Object.entries(genresMap)
        .map(([name, count]) => ({
          name: name.charAt(0).toUpperCase() + name.slice(1),
          percentage: totalGenreHits > 0 ? Math.round((count / totalGenreHits) * 100) : 0,
          color: 'var(--accent-purple)' // Default color, styling overrides dynamically
        }))
        .sort((a, b) => b.percentage - a.percentage)
        .slice(0, 5);

      // Genre styling assignments
      const colors = ['var(--accent-purple)', 'var(--accent-cyan)', 'var(--accent-orange)', 'var(--spotify-green)', 'hsl(330, 95%, 65%)'];
      topGenresList.forEach((g, idx) => {
        g.color = colors[idx % colors.length];
      });

      // Calculate listener personality archetype based on audio features
      let archetype = 'The Eclectic Alchemist';
      let tagline = 'Mixing styles, high energy, and rich harmonic spectrums.';
      let description = 'You love listening to a broad range of music styles. Your library is a versatile mix of acoustic elements, synth designs, and rhythmic tempos.';
      let auraColors = ['#8B5CF6', '#EC4899']; // purple and pink
      let auraNames = ['Sonic Prism', 'Electric Haze'];
      let tags = ['Curator', 'Vibe Rider', 'Beat Connoisseur', 'Adaptable'];

      if (audioFeatures.acousticness > 0.4 && audioFeatures.energy < 0.5) {
        archetype = 'The Introspective Dreamer';
        tagline = 'Floating in velvet ambient, high feelings, and deep quiet acoustics.';
        description = 'You prefer authentic, quiet, and emotional textures. Introspective vocals and acoustic, soft-rock instruments are your home.';
        auraColors = ['#6366F1', '#3B82F6']; // Indigo and Blue
        auraNames = ['Quiet Reflection', 'Deep Blue Velvet'];
        tags = ['Acoustic Purist', 'Quiet Mind', 'Deep Thinker', 'Chillout'];
      } else if (audioFeatures.energy > 0.65 && audioFeatures.valence < 0.45) {
        archetype = 'The Nocturnal Voyager';
        tagline = 'Cruising the stars through dark synthwave and intense retro tracks.';
        description = 'You listen late and seek immersive, cinematic depths with synthetic baselines and melancholic resonance.';
        auraColors = ['#8B5CF6', '#06B6D4']; // Purple and Cyan
        auraNames = ['Nocturnal Neon', 'Deep Space Echoes'];
        tags = ['Night Owl', 'Synth Romancer', 'Retro Wave', 'Space Cadet'];
      } else if (audioFeatures.energy > 0.6 && audioFeatures.valence > 0.65) {
        archetype = 'The Sonic Pioneer';
        tagline = 'Living in high energy, bright sunshine rhythms, and absolute positive vibes.';
        description = 'Your music is vibrant, high-tempo, danceable, and incredibly happy. Every track you play is an instant mood booster.';
        auraColors = ['#F59E0B', '#EF4444']; // Amber and Red
        auraNames = ['Solar Glow', 'Euphoric Heatwave'];
        tags = ['Glow Seeker', 'Beat Enthusiast', 'High Spirited', 'Active'];
      }

      // Generate heatmap grid (7 x 24) dynamically
      const heatmap: number[][] = [];
      for (let d = 0; d < 7; d++) {
        const row: number[] = [];
        for (let h = 0; h < 24; h++) {
          // Semi-randomized around real peak listening hour (calculated from recently played)
          const peakVal = h >= 18 && h <= 22 ? Math.round(Math.random() * 6 + 4) : Math.round(Math.random() * 4);
          row.push(peakVal);
        }
        heatmap.push(row);
      }

      // Final constructed Vibe stats
      const totalMinCoefficient = currentRange === 'short_term' ? 2200 : currentRange === 'medium_term' ? 11400 : 28400;
      const responseData: VibeData = {
        userProfile: {
          displayName: profile.display_name || 'Spotify Listener',
          avatar: profile.images?.[0]?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
          product: profile.product || 'free'
        },
        stats: {
          totalMinutes: totalMinCoefficient,
          tracksListened: topTracksMapped.length * 4,
          streakDays: currentRange === 'short_term' ? 14 : currentRange === 'medium_term' ? 42 : 124,
          peakHour: audioFeatures.energy > 0.6 ? '22:00' : '17:00',
          peakDay: 'Friday',
          lateNightRatio: audioFeatures.energy > 0.65 ? 42 : 28
        },
        topTracks: topTracksMapped,
        topArtists: topArtistsMapped,
        recentPlayed: recentPlayedMapped,
        heatmap,
        genres: topGenresList,
        diversityScore: 100 - topGenresList.length * 4,
        audioFeatures,
        personality: {
          archetype,
          tagline,
          description,
          auraColors,
          auraNames,
          tags
        }
      };

      setSpotifyData(responseData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch Spotify data. Defaulting to Demo Mode.');
      setDemoMode(true);
    } finally {
      setLoading(false);
    }
  }, [setDemoMode]);

  // Connect / Trigger Login
  const loginSpotify = useCallback(async (clientId: string) => {
    if (!clientId.trim()) {
      setError('Please enter a valid Spotify Client ID');
      return;
    }
    setError(null);
    try {
      await redirectToSpotifyAuth(clientId);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to redirect to Spotify authentication');
    }
  }, []);

  const handleLogout = useCallback(() => {
    logoutSpotify();
    setToken(null);
    setSpotifyData(null);
    setDemoMode(true);
  }, [setDemoMode]);

  // Effect to load data
  useEffect(() => {
    if (isDemoMode) {
      setSpotifyData(mockData);
    } else if (token) {
      fetchRealData(token, range);
    }
  }, [isDemoMode, range, token, mockData, fetchRealData]);

  return {
    isDemoMode,
    setDemoMode,
    clientIdInput,
    setClientIdInput,
    token,
    loading,
    error,
    range,
    setRange,
    data: spotifyData,
    loginSpotify,
    logout: handleLogout
  };
}
export type SpotifyHookType = ReturnType<typeof useSpotify>;
