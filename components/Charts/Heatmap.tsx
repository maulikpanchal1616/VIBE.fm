'use client';

import React, { useState } from 'react';

interface HeatmapProps {
  // 7 rows x 24 columns matrix
  data?: number[][];
}

const xLabels = new Array(24).fill(0).map((_, i) => `${i}h`);
const yLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Generate default mock heatmap if none supplied
const defaultHeatmap = Array.from({ length: 7 }, () =>
  Array.from({ length: 24 }, () => Math.floor(Math.random() * 8))
);

export default function Heatmap({ data = defaultHeatmap }: HeatmapProps) {
  const [nocturnalFilter, setNocturnalFilter] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<{ day: string; hour: number; count: number } | null>(null);

  // Apply Late Night filter (dimming daytime slots, glowing 10 PM - 3 AM slots)
  const isNocturnalFocus = (hour: number) => {
    return hour >= 22 || hour <= 3;
  };

  return (
    <div className="glass-card flex flex-col h-full justify-between">
      <div className="w-full mb-6 flex justify-between items-start">
        <div>
          <h3 className="text-xl font-bold text-gradient-cyan">Listening Density</h3>
          <p className="text-sm text-[var(--text-secondary)]">Your temporal listening frequencies</p>
        </div>
        <button
          onClick={() => setNocturnalFilter(!nocturnalFilter)}
          className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all duration-300 cursor-pointer ${
            nocturnalFilter
              ? 'bg-[var(--accent-cyan)] text-black border-transparent shadow-[0_0_12px_var(--accent-cyan-glow)]'
              : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-light)] hover:border-[var(--accent-cyan)]'
          }`}
        >
          Nocturnal Filter
        </button>
      </div>

      <div className="w-full overflow-x-auto select-none py-2 scrollbar-thin">
        <div className="min-w-[640px] text-[10px] text-white flex flex-col gap-1.5">
          {/* Days Grid Rows */}
          {yLabels.map((day, yIdx) => (
            <div key={day} className="flex items-center gap-2">
              {/* Day Label */}
              <span className="w-10 text-[10px] font-bold text-[var(--text-secondary)] text-right pr-2">
                {day}
              </span>
              {/* 24 Hour blocks */}
              <div className="flex-1 flex gap-1">
                {new Array(24).fill(0).map((_, xIdx) => {
                  const value = data[yIdx]?.[xIdx] || 0;
                  const maxVal = 10;
                  const ratio = Math.min(1, value / maxVal);
                  let opacity = 0.12 + ratio * 0.88;

                  // Nocturnal filter logic
                  if (nocturnalFilter && !isNocturnalFocus(xIdx)) {
                    opacity *= 0.15;
                  }

                  const isHovered = hoveredCell?.day === day && hoveredCell?.hour === xIdx;

                  return (
                    <button
                      key={xIdx}
                      onClick={() => {
                        setHoveredCell({
                          day,
                          hour: xIdx,
                          count: value
                        });
                      }}
                      className="flex-1 aspect-square rounded-sm border border-white/2 cursor-pointer transition-all duration-200 text-center flex items-center justify-center font-bold text-[8px]"
                      style={{
                        backgroundColor: `hsla(190, 95%, 50%, ${opacity})`,
                        color: ratio > 0.6 ? '#000' : '#fff',
                        borderColor: isHovered ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.03)',
                        boxShadow: isHovered ? '0 0 10px var(--accent-cyan-glow)' : 'none',
                        transform: isHovered ? 'scale(1.08)' : 'none'
                      }}
                      title={`${day} at ${xIdx}h: ${value} plays`}
                    >
                      {value > 0 ? value : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Hour labels at bottom */}
          <div className="flex items-center gap-2 mt-1">
            <span className="w-10" /> {/* spacing */}
            <div className="flex-1 flex gap-1">
              {xLabels.map((label, idx) => (
                <span key={label} className="flex-1 text-[8px] text-[var(--text-muted)] text-center">
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="w-full mt-4 pt-4 border-t border-[var(--border-light)] flex justify-between items-center text-xs">
        <div className="flex gap-2 items-center">
          <span className="text-[var(--text-muted)]">Scale:</span>
          <div className="flex gap-1">
            <span className="w-3 h-3 bg-cyan-950 rounded-[2px]" />
            <span className="w-3 h-3 bg-cyan-700 rounded-[2px]" />
            <span className="w-3 h-3 bg-cyan-500 rounded-[2px]" />
            <span className="w-3 h-3 bg-cyan-300 rounded-[2px]" />
          </div>
        </div>
        <div className="text-right">
          {hoveredCell ? (
            <span className="text-white font-medium">
              {hoveredCell.day} at {hoveredCell.hour}h: <strong className="text-[var(--accent-cyan)]">{hoveredCell.count} tracks</strong>
            </span>
          ) : (
            <span className="text-[var(--text-muted)]">Click cell for details</span>
          )}
        </div>
      </div>
    </div>
  );
}
