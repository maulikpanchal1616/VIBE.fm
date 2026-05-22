import { useState } from 'react';
import { 
  Moon, 
  Info, 
  Activity
} from 'lucide-react';
import type { VibeData } from '../../hooks/useMockData';

interface HeatmapProps {
  data: VibeData;
}

export function Heatmap({ data }: HeatmapProps) {
  const [hoveredCell, setHoveredCell] = useState<{ day: number; hour: number; val: number } | null>(null);
  const [lateNightOnly, setLateNightOnly] = useState<boolean>(false);

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayNamesFull = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const hours = Array.from({ length: 24 }, (_, i) => i);

  // Format hour label
  const formatHour = (h: number) => {
    if (h === 0) return '12 AM';
    if (h === 12) return '12 PM';
    return h > 12 ? `${h - 12} PM` : `${h} AM`;
  };

  // Get color intensity depending on value and late night toggle state
  const getCellColor = (val: number, h: number) => {
    if (val === 0) return 'rgba(255, 255, 255, 0.015)';

    // If late night filter is active, dim down daytime hours
    const isLateNight = h >= 23 || h <= 4;
    let opacity = val / 10;
    if (opacity > 1) opacity = 1;
    if (opacity < 0.15) opacity = 0.15;

    if (lateNightOnly) {
      if (!isLateNight) {
        return `rgba(255, 255, 255, 0.03)`; // dim non-late-night
      }
      // Glowing Cyan/Blue for late night
      return `rgba(6, 182, 212, ${opacity * 0.95})`;
    }

    // Default: Glow Purple to Cyan scale
    return `rgba(139, 92, 246, ${opacity})`;
  };

  // Calculate late night listening stats
  const totalCells = data.heatmap.reduce((acc, row) => acc + row.reduce((a, b) => a + b, 0), 0);
  let lateNightCount = 0;
  data.heatmap.forEach((row) => {
    row.forEach((val, h) => {
      if (h >= 23 || h <= 4) {
        lateNightCount += val;
      }
    });
  });

  const lateNightPercentage = Math.round((lateNightCount / totalCells) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'fadeIn 0.4s ease' }}>
      
      {/* Heatmap Header */}
      <div className="glass-card" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem',
        background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.05) 0%, rgba(139, 92, 246, 0.02) 100%)',
        border: '1px solid hsla(190, 95%, 50%, 0.15)'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Listening Heatmap</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '600px' }}>
            A detailed visual matrix showing how your listening intensity distributes across hours of the day and days of the week.
          </p>
        </div>

        <button 
          className={`btn-premium ${lateNightOnly ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setLateNightOnly(!lateNightOnly)}
          style={{ 
            borderColor: lateNightOnly ? 'none' : 'rgba(6, 182, 212, 0.4)',
            background: lateNightOnly ? 'linear-gradient(90deg, var(--accent-cyan) 0%, #0891b2 100%)' : '',
            boxShadow: lateNightOnly ? '0 4px 20px rgba(6, 182, 212, 0.3)' : ''
          }}
        >
          <Moon size={16} />
          <span>Late Night Filter: {lateNightOnly ? 'ON' : 'OFF'}</span>
        </button>
      </div>

      {/* Analytical Insights Cards */}
      <div className="grid-2">
        <div className="glass-card" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{
            background: 'rgba(6, 182, 212, 0.1)',
            border: '1px solid rgba(6, 182, 212, 0.2)',
            padding: '10px',
            borderRadius: '10px',
            color: 'var(--accent-cyan)'
          }}>
            <Moon size={24} />
          </div>
          <div>
            <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Nocturnal Listening Ratio</h4>
            <p style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>
              {lateNightPercentage}% of all music plays
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Occurs during late hours (11 PM - 4 AM) where chill synthwave dominates.
            </p>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{
            background: 'rgba(139, 92, 246, 0.1)',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            padding: '10px',
            borderRadius: '10px',
            color: 'var(--accent-purple)'
          }}>
            <Activity size={24} />
          </div>
          <div>
            <h4 style={{ fontWeight: 600, fontSize: '0.95rem' }}>Peak Rhythm Distribution</h4>
            <p style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent-purple)' }}>
              {data.stats.peakDay} Evenings
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Your energy valence peaks at {data.stats.peakHour} during this weekday block.
            </p>
          </div>
        </div>
      </div>

      {/* Heatmap Grid Panel */}
      <div className="glass-card" style={{ overflowX: 'auto', padding: '2rem 1.5rem' }}>
        <div style={{ minWidth: '850px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          
          {/* Hours Header Row */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
            {/* Empty block for weekday label align */}
            <div style={{ width: '45px', marginRight: '12px' }} />
            
            <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
              {hours.map((h) => (
                <span 
                  key={h} 
                  style={{ 
                    fontSize: '0.65rem', 
                    color: 'var(--text-muted)', 
                    textAlign: 'center',
                    flex: 1,
                    fontWeight: 600
                  }}
                >
                  {h % 3 === 0 ? formatHour(h) : ''}
                </span>
              ))}
            </div>
          </div>

          {/* Grid Rows */}
          {data.heatmap.map((row, dIdx) => (
            <div key={dIdx} style={{ display: 'flex', alignItems: 'center' }}>
              
              {/* Day label */}
              <span style={{ 
                width: '45px', 
                fontSize: '0.75rem', 
                fontWeight: 700, 
                color: 'var(--text-secondary)',
                marginRight: '12px',
                textAlign: 'right'
              }}>
                {days[dIdx]}
              </span>

              {/* Grid cells */}
              <div style={{ flex: 1, display: 'flex', gap: '6px' }}>
                {row.map((val, hIdx) => {
                  const color = getCellColor(val, hIdx);
                  const isLateNight = hIdx >= 23 || hIdx <= 4;
                  const isHovered = hoveredCell?.day === dIdx && hoveredCell?.hour === hIdx;

                  return (
                    <div
                      key={hIdx}
                      onMouseEnter={() => setHoveredCell({ day: dIdx, hour: hIdx, val })}
                      onMouseLeave={() => setHoveredCell(null)}
                      style={{
                        flex: 1,
                        aspectRatio: '1',
                        borderRadius: '4px',
                        background: color,
                        border: isHovered ? '2px solid white' : '1px solid rgba(255, 255, 255, 0.02)',
                        boxShadow: isHovered 
                          ? (lateNightOnly && isLateNight ? '0 0 10px var(--accent-cyan)' : '0 0 10px var(--accent-purple)') 
                          : 'none',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                    />
                  );
                })}
              </div>

            </div>
          ))}

          {/* Scale Legend Row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingLeft: '57px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Quiet</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {[0, 2, 4, 6, 8, 10].map((v) => (
                  <div
                    key={v}
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '2px',
                      background: getCellColor(v, lateNightOnly ? 23 : 12)
                    }}
                  />
                ))}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Heavy Activity</span>
            </div>

            {/* Hover Tooltip display */}
            <div style={{ minHeight: '24px' }}>
              {hoveredCell ? (
                <span style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: lateNightOnly && (hoveredCell.hour >= 23 || hoveredCell.hour <= 4) ? 'var(--accent-cyan)' : 'var(--accent-purple)',
                  animation: 'fadeIn 0.15s ease',
                  background: 'rgba(255, 255, 255, 0.03)',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.06)'
                }}>
                  {dayNamesFull[hoveredCell.day]} at {formatHour(hoveredCell.hour)}: {hoveredCell.val === 0 ? 'No activity logged' : `${hoveredCell.val * 3} plays / High Intensity`}
                </span>
              ) : (
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Info size={12} />
                  <span>Hover over any tile to view listening counts</span>
                </span>
              )}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
export default Heatmap;
