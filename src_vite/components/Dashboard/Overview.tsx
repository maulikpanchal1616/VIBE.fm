import { useState } from 'react';
import { 
  Flame, 
  Clock, 
  Music, 
  ChevronRight, 
  Volume2
} from 'lucide-react';
import type { VibeData } from '../../hooks/useMockData';

interface OverviewProps {
  data: VibeData;
  range: 'short_term' | 'medium_term' | 'long_term';
  setRange: (range: 'short_term' | 'medium_term' | 'long_term') => void;
  isDemoMode: boolean;
  onNavigateToCard: () => void;
}

export function Overview({ data, range, setRange, onNavigateToCard }: OverviewProps) {
  const [hoveredTrack, setHoveredTrack] = useState<string | null>(null);

  // Format track duration
  const formatDuration = (ms: number) => {
    const min = Math.floor(ms / 60000);
    const sec = Math.floor((ms % 60000) / 1000);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  // Get range display text
  const getRangeLabel = () => {
    if (range === 'short_term') return 'Last 4 Weeks';
    if (range === 'medium_term') return 'Last 6 Months';
    return 'All-Time';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'fadeIn 0.4s ease' }}>
      
      {/* Cinematic Banner Header */}
      <div className="glass-card" style={{
        padding: '2.5rem 2rem',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.05) 100%)',
        border: '1px solid hsla(263, 90%, 65%, 0.15)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800 }} className="text-gradient-purple">
            Understand Your Vibe
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '550px' }}>
            Currently analyzing listening traits across <strong style={{ color: 'white' }}>{getRangeLabel()}</strong>. 
            You are categorized as <span className="card-accent-text" style={{ fontWeight: 700, color: 'var(--accent-purple)' }}>{data.personality.archetype}</span>.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="tabs-container">
            {(['short_term', 'medium_term', 'long_term'] as const).map((r) => (
              <button
                key={r}
                className={`tab-btn ${range === r ? 'active' : ''}`}
                onClick={() => setRange(r)}
              >
                {r === 'short_term' ? '4 Weeks' : r === 'medium_term' ? '6 Months' : 'All Time'}
              </button>
            ))}
          </div>

          <button className="btn-premium btn-primary" onClick={onNavigateToCard}>
            <span>View Aura Card</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid-3">
        {/* Metric 1: Listening Time */}
        <div className="glass-card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <div style={{
            background: 'var(--accent-purple-glow)',
            border: '1px solid hsla(263, 90%, 65%, 0.2)',
            padding: '12px',
            borderRadius: '12px',
            color: 'var(--accent-purple)'
          }}>
            <Clock size={28} />
          </div>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
              Listening Time
            </span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {data.stats.totalMinutes.toLocaleString()} mins
            </h3>
            
            {/* Ambient sparkline */}
            <div style={{ height: '18px', marginTop: '8px' }}>
              <svg viewBox="0 0 100 20" width="100%" height="100%">
                <path 
                  d="M0,18 Q15,4 30,14 T60,6 T90,12 T100,4" 
                  fill="none" 
                  stroke="var(--accent-purple)" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Metric 2: Streak Days */}
        <div className="glass-card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <div style={{
            background: 'var(--accent-orange-glow)',
            border: '1px solid hsla(24, 95%, 58%, 0.2)',
            padding: '12px',
            borderRadius: '12px',
            color: 'var(--accent-orange)'
          }}>
            <Flame size={28} />
          </div>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
              Listening Streak
            </span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {data.stats.streakDays} Days
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Peak hours: {data.stats.peakHour} on {data.stats.peakDay}
            </p>
          </div>
        </div>

        {/* Metric 3: Diversity Index */}
        <div className="glass-card" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <div style={{
            background: 'var(--accent-cyan-glow)',
            border: '1px solid hsla(190, 95%, 50%, 0.2)',
            padding: '12px',
            borderRadius: '12px',
            color: 'var(--accent-cyan)'
          }}>
            <Music size={28} />
          </div>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
              Genre Diversity
            </span>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {data.diversityScore}% Score
            </h3>
            
            <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', marginTop: '10px', overflow: 'hidden' }}>
              <div style={{ width: `${data.diversityScore}%`, height: '100%', background: 'var(--accent-cyan)', borderRadius: '99px' }} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Stats Split Grid */}
      <div className="grid-2">
        {/* Left Column: Top Artists */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Top Artists</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Based on plays</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.topArtists.slice(0, 5).map((artist, idx) => (
              <div 
                key={artist.id} 
                className="track-row" 
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', overflow: 'hidden' }}>
                  <span style={{ 
                    fontFamily: 'var(--font-outfit)', 
                    fontSize: '1rem', 
                    fontWeight: 700, 
                    color: idx === 0 ? 'var(--accent-purple)' : 'var(--text-muted)',
                    minWidth: '20px'
                  }}>
                    {idx + 1}
                  </span>
                  
                  <img 
                    src={artist.image} 
                    alt={artist.name} 
                    style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  
                  <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <span style={{ fontWeight: 600, color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {artist.name}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {artist.genres.join(', ')}
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'white' }}>
                    {artist.playCount} plays
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Top Tracks */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Top Tracks</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Audio-Feature sync active</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {data.topTracks.slice(0, 5).map((track, idx) => (
              <div 
                key={track.id} 
                className="track-row"
                onMouseEnter={() => setHoveredTrack(track.id)}
                onMouseLeave={() => setHoveredTrack(null)}
              >
                <span style={{ 
                  fontFamily: 'var(--font-outfit)', 
                  fontSize: '1rem', 
                  fontWeight: 700, 
                  color: idx === 0 ? 'var(--accent-purple)' : 'var(--text-muted)',
                  minWidth: '20px'
                }}>
                  {idx + 1}
                </span>

                <div style={{ position: 'relative', width: '40px', height: '40px', borderRadius: '6px', overflow: 'hidden' }}>
                  <img 
                    src={track.albumImage} 
                    alt={track.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {hoveredTrack === track.id && (
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      background: 'rgba(0,0,0,0.6)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--spotify-green)',
                      cursor: 'pointer'
                    }}>
                      <Volume2 size={16} />
                    </div>
                  )}
                </div>

                <div className="track-meta">
                  <span className="track-name">{track.name}</span>
                  <span className="track-artists">{track.artists.join(', ')}</span>
                </div>

                {hoveredTrack === track.id ? (
                  <div className="soundwave-playing">
                    <div className="soundwave-bar" />
                    <div className="soundwave-bar" />
                    <div className="soundwave-bar" />
                    <div className="soundwave-bar" />
                  </div>
                ) : (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {formatDuration(track.durationMs)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recently Played */}
      <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Recently Synced Playback</h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--spotify-green)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--spotify-green)', display: 'inline-block' }} />
            Listening History Active
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem' }}>
          {data.recentPlayed.map((item, idx) => {
            const playedTime = new Date(item.playedAt);
            const relativeTime = Math.round((Date.now() - playedTime.getTime()) / 60000);
            const relativeText = relativeTime < 1 ? 'Just now' : relativeTime < 60 ? `${relativeTime}m ago` : `${Math.round(relativeTime / 60)}h ago`;

            return (
              <div 
                key={idx} 
                className="track-row"
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  background: 'rgba(255, 255, 255, 0.005)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', overflow: 'hidden' }}>
                  <img 
                    src={item.track.albumImage} 
                    alt={item.track.name} 
                    style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <span style={{ fontWeight: 600, color: 'white', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.track.name}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.track.artists.join(', ')}
                    </span>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {relativeText}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
export default Overview;
