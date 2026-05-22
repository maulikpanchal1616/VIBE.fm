

interface MeshAuraProps {
  colors: string[]; // e.g., ['#8B5CF6', '#06B6D4']
  names: string[];  // e.g., ['Nocturnal Neon', 'Deep Space Echoes']
}

export function MeshAura({ colors, names }: MeshAuraProps) {
  const color1 = colors[0] || '#8B5CF6';
  const color2 = colors[1] || '#06B6D4';
  const color3 = colors[2] || 'hsl(330, 95%, 65%)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
      
      {/* Visual Aura Container */}
      <div className="aura-container" style={{ position: 'relative', width: '100%', height: '300px', borderRadius: '16px', overflow: 'hidden' }}>
        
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
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: `radial-gradient(rgba(255,255,255,0.08) 1px, transparent 0)`,
          backgroundSize: '16px 16px',
          opacity: 0.25,
          pointerEvents: 'none'
        }} />

        {/* Glassmorphic Aura Text Plate */}
        <div style={{
          position: 'absolute',
          bottom: '24px',
          left: '24px',
          right: '24px',
          background: 'rgba(10, 10, 12, 0.55)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          padding: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 10
        }}>
          <div>
            <span style={{ 
              fontSize: '0.7rem', 
              color: 'var(--text-secondary)', 
              textTransform: 'uppercase', 
              letterSpacing: '0.08em',
              fontWeight: 700 
            }}>
              Your Music Aura
            </span>
            <h3 style={{ 
              fontSize: '1.4rem', 
              fontWeight: 800, 
              color: 'white', 
              marginTop: '4px',
              letterSpacing: '-0.01em'
            }}>
              {names.join('  +  ')}
            </h3>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {colors.slice(0, 2).map((col, idx) => (
              <span 
                key={idx} 
                style={{
                  display: 'inline-block',
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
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
export default MeshAura;
