import { useState } from 'react';
import { 
  Copy, 
  Check, 
  Users, 
  Music 
} from 'lucide-react';
import type { VibeData } from '../../hooks/useMockData';

interface PublicProfileProps {
  data: VibeData;
}

export function PublicProfile({ data }: PublicProfileProps) {
  const [copied, setCopied] = useState<boolean>(false);

  const profileUrl = `${window.location.origin}/u/${data.userProfile.displayName.toLowerCase()}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', animation: 'fadeIn 0.4s ease' }}>
      
      {/* Header and Link Generator Banner */}
      <div className="glass-card" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem',
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(6, 182, 212, 0.05) 100%)',
        border: '1px solid hsla(263, 90%, 65%, 0.15)'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Public Sharing Profile</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '600px' }}>
            Publish your music traits and top artists to a dedicated URL where friends can discover your music chemistry.
          </p>
        </div>

        {/* Share Link Exporter */}
        <div style={{
          display: 'flex',
          background: '#09090b',
          border: '1px solid var(--border-light)',
          borderRadius: '99px',
          padding: '4px 4px 4px 16px',
          alignItems: 'center',
          gap: '12px',
          maxWidth: '100%'
        }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '200px' }}>
            {profileUrl.replace('http://', '').replace('https://', '')}
          </span>
          <button 
            onClick={handleCopyLink}
            className="btn-premium btn-primary"
            style={{
              padding: '8px 16px',
              fontSize: '0.8rem',
              borderRadius: '99px',
              border: 'none',
              boxShadow: copied ? '0 0 15px rgba(29, 185, 84, 0.3)' : '',
              background: copied ? 'var(--spotify-green)' : ''
            }}
          >
            {copied ? (
              <>
                <Check size={14} style={{ color: 'black' }} />
                <span style={{ color: 'black', fontWeight: 700 }}>Copied!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Profile Page Preview Sandbox */}
      <div className="glass-card" style={{
        padding: 0,
        overflow: 'hidden',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        position: 'relative'
      }}>
        {/* Cover backdrop */}
        <div style={{
          height: '140px',
          width: '100%',
          position: 'relative',
          overflow: 'hidden',
          background: '#09090b'
        }}>
          {/* Glowing auratic canvas in background of cover */}
          <div style={{
            position: 'absolute',
            top: '-50%', left: '-20%', width: '140%', height: '200%',
            filter: 'blur(40px)', opacity: 0.4
          }}>
            <div className="aura-blob aura-blob-1" style={{ background: `radial-gradient(circle, ${data.personality.auraColors[0] || 'var(--accent-purple)'} 0%, transparent 70%)` }} />
            <div className="aura-blob aura-blob-2" style={{ background: `radial-gradient(circle, ${data.personality.auraColors[1] || 'var(--accent-cyan)'} 0%, transparent 70%)`, animationDelay: '-4s' }} />
          </div>

          <span style={{
            position: 'absolute',
            top: '16px',
            right: '20px',
            background: 'rgba(0,0,0,0.4)',
            border: '1px solid rgba(255,255,255,0.08)',
            padding: '4px 10px',
            borderRadius: '99px',
            fontSize: '0.75rem',
            color: 'var(--text-secondary)'
          }}>
            Public Preview Sandbox
          </span>
        </div>

        {/* Profile Details Bar */}
        <div style={{
          padding: '0 2rem 2rem 2rem',
          marginTop: '-45px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.5rem',
          zIndex: 5
        }}>
          
          <div style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: '1.25rem',
            flexWrap: 'wrap'
          }}>
            <img 
              src={data.userProfile.avatar} 
              alt={data.userProfile.displayName} 
              style={{
                width: '90px',
                height: '90px',
                borderRadius: '50%',
                border: '4px solid hsl(240, 15%, 4%)',
                objectFit: 'cover',
                background: '#18181b'
              }}
            />
            
            <div style={{ flex: 1, paddingBottom: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{data.userProfile.displayName}</h3>
                <span style={{
                  background: 'var(--accent-purple-glow)',
                  border: '1px solid hsla(263, 90%, 65%, 0.15)',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  color: 'var(--accent-purple)',
                  padding: '2px 8px',
                  borderRadius: '99px'
                }}>
                  {data.personality.archetype}
                </span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '2px' }}>
                @{data.userProfile.displayName.toLowerCase()} · Music Vibe Sync
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', paddingBottom: '8px' }}>
              <div className="glass-card" style={{ padding: '8px 16px', borderRadius: '10px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>Mins Synced</span>
                <span style={{ fontSize: '1rem', fontWeight: 800, color: 'white' }}>{data.stats.totalMinutes.toLocaleString()}</span>
              </div>
              <div className="glass-card" style={{ padding: '8px 16px', borderRadius: '10px', textAlign: 'center' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block' }}>Aura Colors</span>
                <span style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{data.personality.auraColors.length}</span>
              </div>
            </div>
          </div>

          <p style={{
            fontSize: '0.9rem',
            color: 'var(--text-secondary)',
            lineHeight: '1.5',
            borderTop: '1px solid rgba(255,255,255,0.04)',
            paddingTop: '1.25rem'
          }}>
            {data.personality.description}
          </p>

          {/* Showcases */}
          <div className="grid-2" style={{ marginTop: '0.5rem' }}>
            {/* Top Artist circle grid */}
            <div className="glass-card" style={{ background: 'rgba(255, 255, 255, 0.005)', border: '1px solid rgba(255,255,255,0.04)' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Users size={16} style={{ color: 'var(--accent-purple)' }} />
                <span>Favorite Artists</span>
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {data.topArtists.slice(0, 3).map((artist) => (
                  <div key={artist.id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img 
                      src={artist.image} 
                      alt={artist.name} 
                      style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1 }}>
                      <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'white' }}>{artist.name}</span>
                      <div style={{ display: 'flex', gap: '4px', marginTop: '1px' }}>
                        {artist.genres.slice(0, 1).map(g => (
                          <span key={g} style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{g}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top genres pills & audio features details */}
            <div className="glass-card" style={{ background: 'rgba(255, 255, 255, 0.005)', border: '1px solid rgba(255,255,255,0.04)' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Music size={16} style={{ color: 'var(--accent-cyan)' }} />
                <span>Heavy Genres</span>
              </h4>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {data.genres.map(genre => (
                  <span 
                    key={genre.name}
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      color: 'white',
                      border: '1px solid rgba(255,255,255,0.06)',
                      background: 'rgba(255,255,255,0.02)',
                      padding: '4px 12px',
                      borderRadius: '99px'
                    }}
                  >
                    {genre.name} · {genre.percentage}%
                  </span>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
export default PublicProfile;
