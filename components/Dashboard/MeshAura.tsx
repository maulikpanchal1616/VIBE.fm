'use client';

import React from 'react';

interface MeshAuraProps {
  colors: string[]; // e.g., ['#8B5CF6', '#06B6D4']
  names: string[];  // e.g., ['Nocturnal Neon', 'Deep Space Echoes']
}

export default function MeshAura({ colors, names }: MeshAuraProps) {
  const color1 = colors[0] || '#8B5CF6';
  const color2 = colors[1] || '#06B6D4';
  const color3 = colors[2] || 'hsl(330, 95%, 65%)';

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Visual Aura Container */}
      <div className="aura-container relative w-full h-[300px] rounded-2xl overflow-hidden bg-zinc-950">
        
        {/* Animated Mesh Blobs */}
        <div className="aura-liquid-mesh">
          <div 
            className="aura-blob aura-blob-1" 
            style={{ 
              background: `radial-gradient(circle, ${color1} 0%, rgba(255,255,255,0) 70%)`,
              width: '60%',
              height: '60%'
            }} 
          />
          <div 
            className="aura-blob aura-blob-2" 
            style={{ 
              background: `radial-gradient(circle, ${color2} 0%, rgba(255,255,255,0) 70%)`,
              width: '55%',
              height: '55%'
            }} 
          />
          <div 
            className="aura-blob aura-blob-3" 
            style={{ 
              background: `radial-gradient(circle, ${color3} 0%, rgba(255,255,255,0) 70%)`,
              width: '50%',
              height: '50%'
            }} 
          />
        </div>

        {/* Ambient Film Grain / Cyber Noise Overlay */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage: `radial-gradient(rgba(255,255,255,0.08) 1px, transparent 0)`,
            backgroundSize: '16px 16px'
          }} 
        />

        {/* Glassmorphic Aura Text Plate */}
        <div className="absolute bottom-6 left-6 right-6 bg-black/55 backdrop-blur-xl border border-white/8 rounded-xl p-5 flex justify-between items-center z-10">
          <div>
            <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-wider font-bold">
              Your Music Aura
            </span>
            <h3 className="text-xl font-extrabold text-white mt-1 tracking-tight">
              {names.join('  +  ')}
            </h3>
          </div>

          <div className="flex gap-2">
            {colors.slice(0, 2).map((col, idx) => (
              <span 
                key={idx} 
                className="inline-block w-3.5 h-3.5 rounded-full"
                style={{
                  background: col,
                  boxShadow: `0 0 10px ${col}`
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
