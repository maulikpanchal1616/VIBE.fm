import { useState } from 'react';
import { 
  HelpCircle, 
  Compass
} from 'lucide-react';
import type { VibeData } from '../../hooks/useMockData';

interface GenreRadarProps {
  data: VibeData;
}

export function GenreRadar({ data }: GenreRadarProps) {
  const [hoveredFeature, setHoveredFeature] = useState<string | null>(null);

  // Features mapped to descriptions
  const featureDescriptions: { [key: string]: string } = {
    energy: 'Measures intensity and activity. High energy tracks feel fast, loud, and noisy.',
    danceability: 'Describes how suitable a track is for dancing based on tempo, rhythm, and beat strength.',
    valence: 'Measures musical positivity. High valence sounds cheerful/happy, low valence sounds sad/moody.',
    acousticness: 'Represents whether the music uses acoustic instruments (piano, acoustic guitar) vs. synthesized leads.',
    tempo: 'The overall speed or pace of the music, measured in beats per minute (BPM).'
  };

  // SVG Radar Coordinates Calculator
  // Center is (150, 150). Max radius is 100.
  const center = 150;
  const maxRadius = 100;
  
  // 5 axes: Energy, Danceability, Valence, Acousticness, Tempo (normalized 0-1)
  const axes = [
    { label: 'Energy', key: 'energy', val: data.audioFeatures.energy },
    { label: 'Danceability', key: 'danceability', val: data.audioFeatures.danceability },
    { label: 'Valence', key: 'valence', val: data.audioFeatures.valence },
    { label: 'Acousticness', key: 'acousticness', val: data.audioFeatures.acousticness },
    { label: 'Tempo', key: 'tempo', val: (data.audioFeatures.tempo - 60) / 120 } // normalize 60-180 BPM
  ];

  // Calculate coordinates for the polygon
  const getCoordinates = () => {
    return axes.map((axis, i) => {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2; // Offset by 90deg to start at top
      const r = axis.val * maxRadius;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  };

  // Coordinate helper for background grids
  const getGridPoints = (scale: number) => {
    return axes.map((_, i) => {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const r = scale * maxRadius;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  };

  const polyPoints = getCoordinates();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'fadeIn 0.4s ease' }}>
      
      {/* Header Banner */}
      <div className="glass-card" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem',
        background: 'linear-gradient(135deg, rgba(263, 90, 65, 0.05) 0%, rgba(190, 95, 50, 0.02) 100%)',
        border: '1px solid hsla(263, 90%, 65%, 0.15)'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Genre & Mood Intelligence</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '600px' }}>
            We extract acoustic intelligence and emotional markers from your catalog to map your core musical fingerprint.
          </p>
        </div>
      </div>

      {/* Grid Layout splits Radar Chart and Genre Bars */}
      <div className="grid-2">
        {/* Left Card: Custom SVGRadar Chart */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ alignSelf: 'flex-start' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Acoustic Fingerprint</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Mapped across 5 core audio characteristics</p>
          </div>

          {/* SVG Radar Visualizer */}
          <div style={{ position: 'relative', width: '300px', height: '300px' }}>
            <svg viewBox="0 0 300 300" width="100%" height="100%">
              {/* Outer Glow filter */}
              <defs>
                <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Background circular glow */}
              <circle cx="150" cy="150" r="100" fill="url(#radarGlow)" />

              {/* Grid concentric polygons (Background outlines) */}
              <polygon points={getGridPoints(0.2)} fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <polygon points={getGridPoints(0.4)} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              <polygon points={getGridPoints(0.6)} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              <polygon points={getGridPoints(0.8)} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
              <polygon points={getGridPoints(1.0)} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />

              {/* Grid spokes */}
              {axes.map((_, i) => {
                const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                const x = center + maxRadius * Math.cos(angle);
                const y = center + maxRadius * Math.sin(angle);
                return (
                  <line 
                    key={i} 
                    x1="150" y1="150" x2={x} y2={y} 
                    stroke="rgba(255,255,255,0.08)" 
                    strokeWidth="1" 
                  />
                );
              })}

              {/* Filled Value Polygon */}
              <polygon 
                points={polyPoints} 
                fill="hsla(263, 90%, 65%, 0.18)" 
                stroke="var(--accent-purple)" 
                strokeWidth="2.5" 
                style={{ filter: 'drop-shadow(0 0 6px hsla(263, 90%, 65%, 0.4))' }}
              />

              {/* Data points nodes */}
              {axes.map((axis, i) => {
                const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                const r = axis.val * maxRadius;
                const x = center + r * Math.cos(angle);
                const y = center + r * Math.sin(angle);
                return (
                  <circle
                    key={i}
                    cx={x}
                    cy={y}
                    r="5"
                    fill="var(--accent-cyan)"
                    stroke="white"
                    strokeWidth="1.5"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredFeature(axis.key)}
                    onMouseLeave={() => setHoveredFeature(null)}
                  />
                );
              })}

              {/* Text labels */}
              {axes.map((axis, i) => {
                const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                const offset = 18; // offset label from edge
                const x = center + (maxRadius + offset) * Math.cos(angle);
                const y = center + (maxRadius + offset) * Math.sin(angle);
                
                // Adjust text alignment based on coordinates
                let textAnchor = 'middle';
                if (Math.cos(angle) > 0.1) textAnchor = 'start';
                if (Math.cos(angle) < -0.1) textAnchor = 'end';

                return (
                  <text
                    key={i}
                    x={x}
                    y={y + 4}
                    fill="rgba(255, 255, 255, 0.75)"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="var(--font-outfit)"
                    textAnchor={textAnchor as 'start' | 'middle' | 'end'}
                  >
                    {axis.label}
                  </text>
                );
              })}
            </svg>
          </div>

          {/* Interactive Feature explanation box */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '0.85rem 1.25rem',
            width: '100%',
            minHeight: '75px',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px'
          }}>
            <HelpCircle size={16} style={{ color: 'var(--accent-cyan)', marginTop: '2px', flexShrink: 0 }} />
            <div>
              {hoveredFeature ? (
                <>
                  <strong style={{ color: 'white', textTransform: 'capitalize' }}>{hoveredFeature}: </strong>
                  <span style={{ color: 'var(--text-secondary)' }}>{featureDescriptions[hoveredFeature]}</span>
                </>
              ) : (
                <span style={{ color: 'var(--text-muted)' }}>
                  Hover over the cyan nodes on the radar chart to understand each acoustic metric in detail.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Card: Genres List & diversity index */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Genre Distribution</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Your top 5 heavy genres and percentage allocation</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {data.genres.map((genre) => (
              <div key={genre.name} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 600 }}>
                  <span style={{ color: 'white' }}>{genre.name}</span>
                  <span style={{ color: genre.color }}>{genre.percentage}%</span>
                </div>
                
                {/* Custom glowing progress bar */}
                <div style={{
                  width: '100%',
                  height: '8px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                  position: 'relative'
                }}>
                  <div style={{
                    width: `${genre.percentage}%`,
                    height: '100%',
                    background: genre.color,
                    borderRadius: '999px',
                    boxShadow: `0 0 10px ${genre.color}aa`
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Vibe Classification card */}
          <div className="glass-card" style={{
            marginTop: '1rem',
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%)',
            border: '1px solid rgba(255,255,255,0.06)',
            padding: '1rem 1.25rem',
            display: 'flex',
            gap: '12px',
            alignItems: 'center'
          }}>
            <Compass size={28} style={{ color: 'var(--accent-purple)' }} />
            <div>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'white' }}>Acoustic Archetype Vibe</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Based on high valence ({data.audioFeatures.valence}) and mid energy ({data.audioFeatures.energy}), you seek 
                atmospheric bubbles, soundscapes, and melodic beats.
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
export default GenreRadar;
