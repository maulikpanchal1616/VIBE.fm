export interface TrackWithFeatures {
  id: string;
  name: string;
  artists: string[];
  albumImage: string;
  durationMs: number;
  playedAt: string;
  popularity?: number; // Spotify track popularity
  features: {
    energy: number;
    danceability: number;
    valence: number;
    acousticness: number;
    instrumentalness: number;
    tempo: number;
    speechiness: number;
  };
}

export interface ComputedVibeData {
  userProfile: {
    displayName: string;
    avatar: string;
  };
  stats: {
    totalMinutes: number;
    streakDays: number;
    peakHour: string;
    peakDay: string;
  };
  diversityScore: number;
  audioFeatures: {
    energy: number;
    danceability: number;
    valence: number;
    acousticness: number;
    instrumentalness: number;
    tempo: number;
    speechiness: number;
  };
  personality: {
    archetype: string;
    tagline: string;
    description: string;
    reasoning: string;
    listeningBehavior: string;
    emotionalInterpretation: string;
    auraColors: string[];
    auraNames: string[];
    glowPalette: string;
    gradientStyle: string;
    cardTheme: string;
    tags: string[];
  };
  topArtists: Array<{
    id: string;
    name: string;
    image: string;
    genres: string[];
    playCount: number;
  }>;
  topTracks: Array<{
    id: string;
    name: string;
    artists: string[];
    albumImage: string;
    durationMs: number;
    playCount: number;
  }>;
  genres: Array<{
    name: string;
    percentage: number;
    color: string;
  }>;
  heatmap: number[][]; // 7x24 matrix of normalized density values (0-10)
  advancedStats: {
    explorerScore: number;
    mainstreamScore: number;
    energyScore: number;
    emotionalScore: number;
    nightOwlScore: number;
    danceabilityProfile: number;
    weekendPct: number;
    weekdayPct: number;
    lateNightPct: number;
  };
  cacheMetadata?: {
    cacheVersion: string;
    generatedAt: string;
    spotifySyncAt: string;
  };
}

/**
 * Perform server-side mathematical aggregation over Spotify lists and audio traits.
 * Completely deterministic and robust against sparse values.
 */
export function computeAdvancedAnalytics(
  displayName: string,
  avatar: string,
  history: TrackWithFeatures[],
  artistMeta: { [artistName: string]: { image: string; genres: string[] } } = {}
): ComputedVibeData {
  const totalTracks = history.length || 1;
  
  // 1. Calculate listening minutes
  const totalMs = history.reduce((acc, curr) => acc + curr.durationMs, 0);
  const totalMinutes = Math.round(totalMs / 60000);

  // 2. Temporal Analysis & Real Heatmap Compiler
  const hourCounts: { [hour: number]: number } = {};
  const dayCounts: { [day: string]: number } = {};
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  for (let h = 0; h < 24; h++) hourCounts[h] = 0;
  daysOfWeek.forEach(d => { dayCounts[d] = 0; });

  // Initialize a 7x24 heatmap matrix
  const heatmap: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));

  let lateNightCount = 0;
  let weekendCount = 0;
  let weekdayCount = 0;

  history.forEach(t => {
    const d = new Date(t.playedAt);
    const hour = d.getHours();
    const dayIndex = d.getDay();
    const day = daysOfWeek[dayIndex];

    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    dayCounts[day] = (dayCounts[day] || 0) + 1;

    // Heatmap cell count
    heatmap[dayIndex][hour] += 1;

    // Night Owl categorization (9 PM to 5 AM)
    if (hour >= 21 || hour < 5) {
      lateNightCount++;
    }

    // Weekend vs Weekday counts
    if (dayIndex === 0 || dayIndex === 6) {
      weekendCount++;
    } else {
      weekdayCount++;
    }
  });

  // Normalize Heatmap cells strictly between 0 and 10
  let maxCellVal = 0;
  for (let d = 0; d < 7; d++) {
    for (let h = 0; h < 24; h++) {
      if (heatmap[d][h] > maxCellVal) {
        maxCellVal = heatmap[d][h];
      }
    }
  }

  const normalizedHeatmap = heatmap.map(row => 
    row.map(val => (maxCellVal > 0 ? Math.round((val / maxCellVal) * 10) : 0))
  );

  let peakHourNum = 21; // default 9 PM
  let maxHourCount = -1;
  for (let h = 0; h < 24; h++) {
    if (hourCounts[h] > maxHourCount) {
      maxHourCount = hourCounts[h];
      peakHourNum = h;
    }
  }
  const peakHourText = `${peakHourNum % 12 || 12} ${peakHourNum >= 12 ? 'PM' : 'AM'}`;

  let peakDay = 'Friday';
  let maxDayCount = -1;
  daysOfWeek.forEach(d => {
    if (dayCounts[d] > maxDayCount) {
      maxDayCount = dayCounts[d];
      peakDay = d;
    }
  });

  const nightOwlScore = Math.round((lateNightCount / totalTracks) * 100) || 15;
  const weekendPct = Math.round((weekendCount / totalTracks) * 100) || 30;
  const weekdayPct = 100 - weekendPct;

  // 3. Aggregate Top Tracks
  const trackAgg: { [id: string]: { track: TrackWithFeatures; count: number } } = {};
  history.forEach(t => {
    if (!trackAgg[t.id]) {
      trackAgg[t.id] = { track: t, count: 0 };
    }
    trackAgg[t.id].count++;
  });

  const topTracks = Object.values(trackAgg)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
    .map(x => ({
      id: x.track.id,
      name: x.track.name,
      artists: x.track.artists,
      albumImage: x.track.albumImage,
      durationMs: x.track.durationMs,
      playCount: x.count
    }));

  // 4. Aggregate Top Artists
  const artistCount: { [name: string]: number } = {};
  history.forEach(t => {
    t.artists.forEach(a => {
      artistCount[a] = (artistCount[a] || 0) + 1;
    });
  });

  const sortedArtists = Object.entries(artistCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const topArtists = sortedArtists.map(([name, count], index) => {
    const meta = artistMeta[name] || { image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150', genres: ['Pop'] };
    return {
      id: `artist-${index}`,
      name,
      image: meta.image,
      genres: meta.genres.slice(0, 2),
      playCount: count
    };
  });

  // 5. Aggregate Top Genres
  const genreCount: { [genre: string]: number } = {};
  history.forEach(t => {
    t.artists.forEach(art => {
      const genres = artistMeta[art]?.genres || ['Pop'];
      genres.forEach(g => {
        genreCount[g] = (genreCount[g] || 0) + 1;
      });
    });
  });

  const sortedGenres = Object.entries(genreCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const totalGenreWeight = sortedGenres.reduce((acc, curr) => acc + curr[1], 0) || 1;
  const colors = ['var(--accent-purple)', 'var(--accent-cyan)', 'var(--accent-orange)', 'hsl(330, 95%, 65%)', 'var(--accent-purple)'];
  const genres = sortedGenres.map(([name, count], i) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    percentage: Math.round((count / totalGenreWeight) * 100),
    color: colors[i] || 'var(--accent-purple)'
  }));

  // 6. Calculate Average Audio Features
  let sumEnergy = 0, sumDance = 0, sumValence = 0, sumAcoustic = 0, sumTempo = 0, sumInstrumental = 0, sumSpeech = 0;
  let countFeatures = 0;

  history.forEach(t => {
    if (t.features) {
      sumEnergy += t.features.energy;
      sumDance += t.features.danceability;
      sumValence += t.features.valence;
      sumAcoustic += t.features.acousticness;
      sumTempo += t.features.tempo;
      sumInstrumental += t.features.instrumentalness;
      sumSpeech += t.features.speechiness;
      countFeatures++;
    }
  });

  const audioFeatures = countFeatures > 0 ? {
    energy: sumEnergy / countFeatures,
    danceability: sumDance / countFeatures,
    valence: sumValence / countFeatures,
    acousticness: sumAcoustic / countFeatures,
    instrumentalness: sumInstrumental / countFeatures,
    tempo: sumTempo / countFeatures,
    speechiness: sumSpeech / countFeatures
  } : {
    energy: 0.60,
    danceability: 0.65,
    valence: 0.50,
    acousticness: 0.25,
    instrumentalness: 0.15,
    tempo: 120,
    speechiness: 0.05
  };

  // Mainstream & Explorer calculations
  let sumPopularity = 0;
  let popularityCount = 0;
  history.forEach(t => {
    if (typeof t.popularity === 'number') {
      sumPopularity += t.popularity;
      popularityCount++;
    }
  });
  const mainstreamScore = popularityCount > 0 ? Math.round(sumPopularity / popularityCount) : 62;
  const explorerScore = 100 - mainstreamScore;

  // 7. Advanced Personality Engine (5 distinct premium Archetypes)
  let archetype = 'Sonic Explorer';
  let tagline = 'Roaming beyond mainstream channels to explore diverse textures.';
  let description = 'You refuse to conform to single styles. Your listening footprint is characterized by incredible genre diversity, underground artists, and a thirst for musical discovery.';
  let reasoning = 'Your high diversity score and low mainstream popularity rating indicate an active, adventurous curator pattern.';
  let listeningBehavior = 'You search out deep-cut indie rock, obscure synthesizers, and electronic compositions rather than relying on curated radios.';
  let emotionalInterpretation = 'You experience music as an evolving journey, viewing songs as art objects and seeking intellectual stimulation from unfamiliar tempos.';
  
  let auraColors = ['#06B6D4', '#10B981']; // Cyan + Emerald
  let auraNames = ['Infinite Horizon', 'Fresh Resonance'];
  let glowPalette = 'var(--accent-cyan-glow)';
  let gradientStyle = 'from-[var(--accent-cyan)] to-emerald-400';
  let cardTheme = 'Cyberpunk';
  let tags = ['genre-bender', 'crate-digger', 'pioneer'];

  const { valence, energy, acousticness, instrumentalness, speechiness, danceability } = audioFeatures;

  // Midnight Drifter Trigger
  if (nightOwlScore >= 40 || instrumentalness >= 0.35) {
    archetype = 'Midnight Drifter';
    tagline = 'Lost in late-night echoes, dark low-fidelity, and atmospheric space.';
    description = 'You are a night voyager. Your listening peak resides in late night hours, focusing on down-tempo electronics, moody ambient pads, and slow-cutting melodies.';
    reasoning = 'Driven by an extreme concentration of playback sessions between 9 PM and 5 AM, coupled with intense acoustic and instrumental traits.';
    listeningBehavior = 'Your late-night tracks are often played in continuous loops, prioritizing background atmospheres and moody lo-fi synth tracks.';
    emotionalInterpretation = 'Music is a soothing shield of solace. It guides introspective thoughts, offering calm velvet shadows for midnight relaxation.';
    auraColors = ['#8B5CF6', '#312E81']; // Purple + Deep Indigo
    auraNames = ['Velvet Echoes', 'Midnight Shadow'];
    glowPalette = 'var(--accent-purple-glow)';
    gradientStyle = 'from-[var(--accent-purple)] to-indigo-900';
    cardTheme = 'Nebula';
    tags = ['late-night', 'lofi-voyager', 'ambient'];
  }
  // Emotional Curator Trigger
  else if (valence <= 0.44 && energy < 0.50 && acousticness >= 0.30) {
    archetype = 'Emotional Curator';
    tagline = 'Chasing honest melancholia, warm strings, and poetic intimacy.';
    description = 'You experience music as a deep reflecting mirror. You value warm organic instruments, intimate vocal tracking, and deep, introspective ballads.';
    reasoning = 'Formulated from low valence (musical positivity) combined with low energy levels and high organic acoustic parameters.';
    listeningBehavior = 'You gravitate toward acoustic guitars, slow tempos, and storytelling singer-songwriters who lay their feelings bare.';
    emotionalInterpretation = 'You treat melodies as therapeutic anchors, finding genuine beauty and warm security in clean, melancholy arrangements.';
    auraColors = ['#EC4899', '#4F46E5']; // Pink + Indigo
    auraNames = ['Introspective Aura', 'Solar Eclipse'];
    glowPalette = 'var(--accent-purple-glow)';
    gradientStyle = 'from-pink-500 to-indigo-600';
    cardTheme = 'Sunset';
    tags = ['acoustic-purist', 'melancholy', 'vocal-seeker'];
  }
  // Hyperpop Reactor Trigger
  else if (energy >= 0.65 && danceability >= 0.65 && valence >= 0.55) {
    archetype = 'Hyperpop Reactor';
    tagline = 'Fueling the synapse with energetic velocities and glowing synth drops.';
    description = 'You listen to music at maximum velocity. Bright synthesizers, regular high dance tempos, and sparkling pop vocals keep your energy topped off.';
    reasoning = 'Computed from extreme valence ratings coupled with top-tier danceability and high active tempo frequencies.';
    listeningBehavior = 'You love listening to high-tempo dance playlists, energetic pop tracks, and pulsing electronic drops during morning rushes and social events.';
    emotionalInterpretation = 'For you, music is a direct injection of kinetic energy, driving physical movement, positive excitement, and vibrant focus.';
    auraColors = ['#F43F5E', '#F59E0B']; // Rose + Amber
    auraNames = ['Solar Glitch', 'Hyper Kinetic'];
    glowPalette = 'var(--accent-orange-glow)';
    gradientStyle = 'from-rose-500 to-amber-500';
    cardTheme = 'Cyberpunk';
    tags = ['high-velocity', 'kinetic-beat', 'neon-party'];
  }
  // Indie Archivist Trigger
  else if (speechiness >= 0.08 || mainstreamScore >= 70) {
    archetype = 'Indie Archivist';
    tagline = 'Appreciating garage chords, smart poetry, and narrative lyricism.';
    description = 'You value the narrative behind the sound. You favor indie guitar ensembles, smart retro garage pop, and vocal storytelling that combines clever wordplay with retro themes.';
    reasoning = 'Triggered by a high track popularity index combined with increased speech and vocal cadence levels.';
    listeningBehavior = 'You actively track album narratives, focusing on band releases, guitar riffs, and clever lyrical poetry.';
    emotionalInterpretation = 'You seek deep narrative resonance, finding joy in shared human stories and nostalgic analog aesthetics.';
    auraColors = ['#10B981', '#F59E0B']; // Emerald + Amber
    auraNames = ['Vintage Pine', 'Analog Amber'];
    glowPalette = 'var(--accent-orange-glow)';
    gradientStyle = 'from-emerald-400 to-amber-400';
    cardTheme = 'Minimalist';
    tags = ['word-collector', 'analog-soul', 'retro-lover'];
  }

  // Calculate Diversity Score (Unique Genres relative to total genres found, max 100)
  const uniqueGenresCount = Object.keys(genreCount).length;
  const diversityScore = Math.min(100, Math.round((uniqueGenresCount / 20) * 100)) || 65;

  return {
    userProfile: {
      displayName,
      avatar
    },
    stats: {
      totalMinutes,
      streakDays: Math.min(30, Math.round(totalTracks / 12)) || 5,
      peakHour: peakHourText,
      peakDay
    },
    diversityScore,
    audioFeatures,
    personality: {
      archetype,
      tagline,
      description,
      reasoning,
      listeningBehavior,
      emotionalInterpretation,
      auraColors,
      auraNames,
      glowPalette,
      gradientStyle,
      cardTheme,
      tags
    },
    topArtists,
    topTracks,
    genres,
    heatmap: normalizedHeatmap,
    advancedStats: {
      explorerScore,
      mainstreamScore,
      energyScore: Math.round(audioFeatures.energy * 100),
      emotionalScore: Math.round((1 - audioFeatures.valence) * 100),
      nightOwlScore,
      danceabilityProfile: Math.round(audioFeatures.danceability * 100),
      weekendPct,
      weekdayPct,
      lateNightPct: nightOwlScore
    }
  };
}
