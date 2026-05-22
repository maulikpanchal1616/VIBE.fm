import { useMemo } from 'react';

export interface MockTrack {
  id: string;
  name: string;
  artists: string[];
  albumName: string;
  albumImage: string;
  playCount: number;
  durationMs: number;
  previewUrl?: string;
  popularity: number;
}

export interface MockArtist {
  id: string;
  name: string;
  image: string;
  genres: string[];
  playCount: number;
  popularity: number;
}

export interface MockListeningStats {
  totalMinutes: number;
  tracksListened: number;
  streakDays: number;
  peakHour: string;
  peakDay: string;
  lateNightRatio: number;
}

export interface MockAudioFeatures {
  danceability: number;
  energy: number;
  valence: number;
  acousticness: number;
  tempo: number;
}

export interface MockGenre {
  name: string;
  percentage: number;
  color: string;
}

export interface MockPersonality {
  archetype: string;
  tagline: string;
  description: string;
  auraColors: string[];
  auraNames: string[];
  tags: string[];
}

export interface VibeData {
  userProfile: {
    displayName: string;
    avatar: string;
    product: string;
  };
  stats: MockListeningStats;
  topTracks: MockTrack[];
  topArtists: MockArtist[];
  recentPlayed: { track: MockTrack; playedAt: string }[];
  heatmap: number[][]; // 7 rows (Sunday to Saturday) x 24 columns (hours)
  genres: MockGenre[];
  diversityScore: number;
  audioFeatures: MockAudioFeatures;
  personality: MockPersonality;
}

export function useMockData(range: 'short_term' | 'medium_term' | 'long_term'): VibeData {
  return useMemo(() => {
    // Generate data based on range
    const coefficient = range === 'short_term' ? 1 : range === 'medium_term' ? 5.2 : 12.8;

    const topTracks: MockTrack[] = [
      {
        id: '1',
        name: 'Starboy',
        artists: ['The Weeknd', 'Daft Punk'],
        albumName: 'Starboy',
        albumImage: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=150&auto=format&fit=crop&q=80',
        playCount: Math.round(74 * coefficient),
        durationMs: 230000,
        popularity: 92
      },
      {
        id: '2',
        name: 'Borderline',
        artists: ['Tame Impala'],
        albumName: 'The Slow Rush',
        albumImage: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=150&auto=format&fit=crop&q=80',
        playCount: Math.round(62 * coefficient),
        durationMs: 237000,
        popularity: 88
      },
      {
        id: '3',
        name: 'Time',
        artists: ['Hans Zimmer'],
        albumName: 'Inception OST',
        albumImage: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=150&auto=format&fit=crop&q=80',
        playCount: Math.round(58 * coefficient),
        durationMs: 275000,
        popularity: 85
      },
      {
        id: '4',
        name: 'Sweater Weather',
        artists: ['The Neighbourhood'],
        albumName: 'I Love You.',
        albumImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150&auto=format&fit=crop&q=80',
        playCount: Math.round(55 * coefficient),
        durationMs: 240000,
        popularity: 90
      },
      {
        id: '5',
        name: 'Get Lucky',
        artists: ['Daft Punk', 'Pharrell Williams'],
        albumName: 'Random Access Memories',
        albumImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&auto=format&fit=crop&q=80',
        playCount: Math.round(49 * coefficient),
        durationMs: 249000,
        popularity: 86
      },
      {
        id: '6',
        name: 'Midnight City',
        artists: ['M83'],
        albumName: 'Hurry Up, We\'re Dreaming',
        albumImage: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=150&auto=format&fit=crop&q=80',
        playCount: Math.round(44 * coefficient),
        durationMs: 243000,
        popularity: 82
      },
      {
        id: '7',
        name: 'Intro',
        artists: ['The xx'],
        albumName: 'xx',
        albumImage: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=150&auto=format&fit=crop&q=80',
        playCount: Math.round(41 * coefficient),
        durationMs: 128000,
        popularity: 79
      }
    ];

    const topArtists: MockArtist[] = [
      {
        id: 'a1',
        name: 'Tame Impala',
        image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=200&auto=format&fit=crop&q=80',
        genres: ['Psychedelic Pop', 'Indie Rock'],
        playCount: Math.round(230 * coefficient),
        popularity: 91
      },
      {
        id: 'a2',
        name: 'The Weeknd',
        image: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=200&auto=format&fit=crop&q=80',
        genres: ['Synthwave', 'R&B', 'Pop'],
        playCount: Math.round(210 * coefficient),
        popularity: 96
      },
      {
        id: 'a3',
        name: 'Daft Punk',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&auto=format&fit=crop&q=80',
        genres: ['Electro', 'French House'],
        playCount: Math.round(185 * coefficient),
        popularity: 88
      },
      {
        id: 'a4',
        name: 'Hans Zimmer',
        image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=200&auto=format&fit=crop&q=80',
        genres: ['Cinematic', 'Soundtrack'],
        playCount: Math.round(140 * coefficient),
        popularity: 85
      },
      {
        id: 'a5',
        name: 'M83',
        image: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=200&auto=format&fit=crop&q=80',
        genres: ['Dream Pop', 'Synthpop', 'Shoegaze'],
        playCount: Math.round(112 * coefficient),
        popularity: 80
      }
    ];

    const recentPlayed = [
      { track: topTracks[0], playedAt: new Date(Date.now() - 4 * 60000).toISOString() },
      { track: topTracks[1], playedAt: new Date(Date.now() - 25 * 60000).toISOString() },
      { track: topTracks[5], playedAt: new Date(Date.now() - 42 * 60000).toISOString() },
      { track: topTracks[2], playedAt: new Date(Date.now() - 90 * 60000).toISOString() },
      { track: topTracks[3], playedAt: new Date(Date.now() - 130 * 60000).toISOString() },
      { track: topTracks[6], playedAt: new Date(Date.now() - 210 * 60000).toISOString() },
      { track: topTracks[4], playedAt: new Date(Date.now() - 320 * 60000).toISOString() }
    ];

    // Heatmap grid (7 rows x 24 columns)
    // High activity late nights (11pm-2am) and evenings (6pm-9pm)
    const heatmap: number[][] = [];
    for (let d = 0; d < 7; d++) {
      const row: number[] = [];
      for (let h = 0; h < 24; h++) {
        let val = 0;
        // Late night listening intensity (Friday & Saturday high)
        if (h >= 22 || h <= 2) {
          val = d >= 5 ? Math.round(Math.random() * 5 + 5) : Math.round(Math.random() * 4 + 3);
        }
        // Workday background music (9am - 12pm & 2pm - 5pm)
        else if (d >= 1 && d <= 5 && ((h >= 9 && h <= 12) || (h >= 14 && h <= 17))) {
          val = Math.round(Math.random() * 5 + 3);
        }
        // Evening wind-down (6pm - 9pm)
        else if (h >= 18 && h <= 21) {
          val = Math.round(Math.random() * 6 + 4);
        }
        // Early morning sleeping
        else if (h >= 4 && h <= 7) {
          val = Math.round(Math.random() * 2);
        } else {
          val = Math.round(Math.random() * 3);
        }
        row.push(val);
      }
      heatmap.push(row);
    }

    const genres: MockGenre[] = [
      { name: 'Synthwave', percentage: 32, color: 'var(--accent-purple)' },
      { name: 'Psychedelic Pop', percentage: 24, color: 'var(--accent-cyan)' },
      { name: 'Cinematic', percentage: 18, color: 'var(--accent-orange)' },
      { name: 'French House', percentage: 15, color: 'var(--spotify-green)' },
      { name: 'Dream Pop', percentage: 11, color: 'hsl(330, 95%, 65%)' }
    ];

    // High fidelity music archetype
    let personality: MockPersonality;
    let audioFeatures: MockAudioFeatures;
    let diversityScore = 84;

    if (range === 'short_term') {
      audioFeatures = {
        danceability: 0.68,
        energy: 0.59,
        valence: 0.44,
        acousticness: 0.32,
        tempo: 118
      };
      personality = {
        archetype: 'The Nocturnal Voyager',
        tagline: 'Sensing the cosmos through deep synthwave and moody acoustic space.',
        description: 'You tend to listen to music late in the evening. Your library holds a beautiful balance of cinematic ambient soundscapes and retro-futuristic synthesizers. For you, music is an atmospheric bubble.',
        auraColors: ['#8B5CF6', '#06B6D4'], // Purple and Cyan
        auraNames: ['Nocturnal Neon', 'Deep Space Echoes'],
        tags: ['Space Cadet', 'Sub-Bass Junkie', 'Late-Night Wanderer', 'Synth Romancer']
      };
      diversityScore = 82;
    } else if (range === 'medium_term') {
      audioFeatures = {
        danceability: 0.72,
        energy: 0.64,
        valence: 0.52,
        acousticness: 0.25,
        tempo: 122
      };
      personality = {
        archetype: 'The Eclectic Alchemist',
        tagline: 'Mixing sound textures, high rhythms, and cinematic narratives.',
        description: 'You refuse to be pinned down to a single style. Your tracks bounce dynamically from high-intensity electro-house beats to soulful retro melodies and symphonic masterpieces.',
        auraColors: ['#EC4899', '#3B82F6'], // Pink and Indigo
        auraNames: ['Neon Glitch', 'Harmonic Bliss'],
        tags: ['Genre Defier', 'Beat Collector', 'Curator', 'Tempo Bender']
      };
      diversityScore = 93;
    } else {
      audioFeatures = {
        danceability: 0.62,
        energy: 0.52,
        valence: 0.38,
        acousticness: 0.45,
        tempo: 114
      };
      personality = {
        archetype: 'The Melancholic Resonance',
        tagline: 'Seeking emotional authenticity, echoes, and gorgeous dark soundscapes.',
        description: 'You find solace in the rich, deep harmonics of cinematic arrangements, introspective lyrics, and moody retro chords. Ambient pads and deep-cutting melodies speak directly to your core.',
        auraColors: ['#4F46E5', '#F59E0B'], // Indigo and Amber
        auraNames: ['Velvet Shadow', 'Solar Amber'],
        tags: ['Deep Thinker', 'Soundscape Seeker', 'Acoustic Purist', 'Introspective']
      };
      diversityScore = 78;
    }

    const stats: MockListeningStats = {
      totalMinutes: Math.round(2450 * coefficient),
      tracksListened: Math.round(180 * coefficient),
      streakDays: range === 'short_term' ? 14 : range === 'medium_term' ? 42 : 124,
      peakHour: '23:00',
      peakDay: 'Friday',
      lateNightRatio: range === 'short_term' ? 48 : range === 'medium_term' ? 36 : 41
    };

    return {
      userProfile: {
        displayName: 'SoundVoyager',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        product: 'premium'
      },
      stats,
      topTracks,
      topArtists,
      recentPlayed,
      heatmap,
      genres,
      diversityScore,
      audioFeatures,
      personality
    };
  }, [range]);
}
