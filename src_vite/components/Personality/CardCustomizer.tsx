import { useState } from 'react';
import { 
  Download, 
  Check,
  Disc,
  Info
} from 'lucide-react';
import type { VibeData } from '../../hooks/useMockData';
import { exportCardAsPNG } from '../../utils/canvasExport';
import type { CardExportData } from '../../utils/canvasExport';

interface CardCustomizerProps {
  data: VibeData;
}

export function CardCustomizer({ data }: CardCustomizerProps) {
  const [selectedTheme, setSelectedTheme] = useState<'nebula' | 'sunset' | 'cyberpunk' | 'minimal'>('nebula');
  const [exporting, setExporting] = useState<boolean>(false);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  const themes = [
    { id: 'nebula' as const, name: 'Nebula Dark', color: 'var(--accent-purple)' },
    { id: 'sunset' as const, name: 'Sunset Glow', color: 'var(--accent-orange)' },
    { id: 'cyberpunk' as const, name: 'Cyberpunk Neon', color: 'var(--accent-cyan)' },
    { id: 'minimal' as const, name: 'Liquid Minimal', color: 'rgba(255,255,255,0.4)' }
  ];

  const handleExport = async () => {
    setExporting(true);
    setExportSuccess(false);
    try {
      const exportData: CardExportData = {
        displayName: data.userProfile.displayName,
        avatarUrl: data.userProfile.avatar,
        archetype: data.personality.archetype,
        tagline: data.personality.tagline,
        auraColors: data.personality.auraColors,
        auraNames: data.personality.auraNames,
        tags: data.personality.tags,
        topArtists: data.topArtists.map(a => a.name),
        topGenres: data.genres.map(g => g.name),
        totalMinutes: data.stats.totalMinutes.toLocaleString(),
        theme: selectedTheme
      };

      await exportCardAsPNG(exportData);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (err) {
      console.error('Export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  const getThemeClass = () => {
    return `card-theme-${selectedTheme}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'fadeIn 0.4s ease' }}>
      
      {/* Header */}
      <div className="glass-card" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(236, 72, 153, 0.02) 100%)',
        border: '1px solid hsla(263, 90%, 65%, 0.15)'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Personality Exporter</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '600px' }}>
            Generate and export custom-designed sharing cards optimized for Instagram, Twitter, and TikTok.
          </p>
        </div>
      </div>

      {/* Main split: Preview (Left) and Controls (Right) */}
      <div style={{
        display: 'flex',
        gap: '2.5rem',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'flex-start'
      }}>
        
        {/* Left Column: Live Card Preview */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className={`personality-card-preview ${getThemeClass()}`}>
            
            {/* Ambient inner card aura glow */}
            <div className="card-glow-bg" />
            <div className="card-watermark">VIBE</div>

            {/* Card Header logo */}
            <div className="card-head">
              <div>
                <span className="card-logo">Vibe.fm</span>
                <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '2px' }}>
                  Music Identity
                </div>
              </div>
              <div className="card-accent-text" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                DNA SYNCD
              </div>
            </div>

            {/* Live interactive Morphing Canvas representation */}
            <div className="card-aura-canvas-wrap">
              {/* Dynamic Aura background */}
              <div style={{
                position: 'absolute',
                top: '-40%', left: '-40%', width: '180%', height: '180%',
                filter: 'blur(30px)', opacity: selectedTheme === 'minimal' ? 0.05 : 0.8
              }}>
                <div className="aura-blob aura-blob-1" style={{ background: `radial-gradient(circle, ${data.personality.auraColors[0] || 'var(--accent-purple)'} 0%, transparent 70%)` }} />
                <div className="aura-blob aura-blob-2" style={{ background: `radial-gradient(circle, ${data.personality.auraColors[1] || 'var(--accent-cyan)'} 0%, transparent 70%)`, animationDelay: '-4s' }} />
              </div>

              {/* Aura labels overlay */}
              <div style={{
                position: 'absolute',
                bottom: '12px',
                left: '12px',
                right: '12px',
                background: 'rgba(10, 10, 12, 0.6)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '8px',
                padding: '8px 12px',
                zIndex: 5
              }}>
                <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block' }}>Aura Blend</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'white' }}>{data.personality.auraNames.join(' + ')}</span>
              </div>
            </div>

            {/* Archetype display */}
            <div className="card-body">
              <h3 className="card-archetype">{data.personality.archetype.toUpperCase()}</h3>
              <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: '4px', lineHeight: '1.3' }}>
                {data.personality.tagline}
              </p>
            </div>

            {/* Visual Metadata list */}
            <div className="card-stats">
              <div className="card-stat-row">
                <span className="card-stat-label">Listening Minutes</span>
                <span className="card-stat-value">{data.stats.totalMinutes.toLocaleString()}</span>
              </div>
              <div className="card-stat-row">
                <span className="card-stat-label">Top Artists</span>
                <span className="card-stat-value" style={{ textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: '140px' }}>
                  {data.topArtists.slice(0, 2).map(a => a.name).join(', ')}
                </span>
              </div>
              <div className="card-stat-row">
                <span className="card-stat-label">Core Genre</span>
                <span className="card-stat-value" style={{ color: 'var(--accent-cyan)' }}>
                  {data.genres[0]?.name}
                </span>
              </div>
            </div>

            {/* Footer Branding & Barcode */}
            <div className="card-foot">
              <span className="card-footer-branding">VIBE.FM CERTIFIED</span>
              
              {/* Sci fi Barcode */}
              <div style={{ display: 'flex', gap: '2px', height: '16px', alignItems: 'center' }}>
                {[1, 2, 4, 1, 2, 3, 1, 2, 1, 3].map((w, idx) => (
                  <div 
                    key={idx} 
                    style={{ 
                      width: `${w}px`, 
                      height: '100%', 
                      background: idx % 2 === 0 ? (data.personality.auraColors[0] || 'white') : 'rgba(255,255,255,0.08)' 
                    }} 
                  />
                ))}
              </div>
            </div>

          </div>

          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Live theme card preview
          </span>
        </div>

        {/* Right Column: Configurations & Exporters */}
        <div style={{ flex: 1, minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Customizer Card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Card Themes</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme.id)}
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    border: selectedTheme === theme.id ? `2px solid ${theme.color}` : '1px solid var(--border-light)',
                    background: selectedTheme === theme.id ? 'rgba(255, 255, 255, 0.03)' : 'transparent',
                    cursor: 'pointer',
                    color: selectedTheme === theme.id ? 'white' : 'var(--text-secondary)',
                    fontFamily: 'var(--font-outfit)',
                    fontWeight: 600,
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'var(--transition-fast)'
                  }}
                >
                  <span style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: theme.color,
                    boxShadow: `0 0 6px ${theme.color}`
                  }} />
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          {/* Action Exporters Card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Actions</h3>
            
            <button 
              className="btn-premium btn-primary" 
              onClick={handleExport}
              disabled={exporting}
              style={{ width: '100%', padding: '1rem', borderRadius: '12px' }}
            >
              {exporting ? (
                <>
                  <Disc className="spin" size={18} style={{ animation: 'spinSlow 1.5s linear infinite' }} />
                  <span>Compiling DNA Assets...</span>
                </>
              ) : exportSuccess ? (
                <>
                  <Check size={18} style={{ color: 'var(--spotify-green)' }} />
                  <span>Card Saved! check downloads</span>
                </>
              ) : (
                <>
                  <Download size={18} />
                  <span>Download High-Res Card</span>
                </>
              )}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: 'var(--text-muted)', justifyContent: 'center' }}>
              <Info size={12} />
              <span>Saves as ultra-sharp high-definition 640x960 PNG.</span>
            </div>
          </div>

          {/* Personality Tags Card */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Vibe Archetype Details</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              {data.personality.description}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              {data.personality.tags.map((tag) => (
                <span 
                  key={tag}
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: 'var(--accent-purple)',
                    background: 'var(--accent-purple-glow)',
                    border: '1px solid hsla(263, 90%, 65%, 0.15)',
                    padding: '4px 10px',
                    borderRadius: '999px'
                  }}
                >
                  #{tag.toUpperCase()}
                </span>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
export default CardCustomizer;
