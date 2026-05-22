import { useState } from 'react';
import { 
  Radio, 
  Calendar, 
  Sparkles, 
  PieChart, 
  User, 
  Disc, 
  Settings, 
  HelpCircle
} from 'lucide-react';
import type { SpotifyHookType } from '../../hooks/useSpotify';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  spotify: SpotifyHookType;
}

export function Sidebar({ activeTab, setActiveTab, spotify }: SidebarProps) {
  const [showSettings, setShowSettings] = useState(false);
  const { 
    isDemoMode, 
    clientIdInput, 
    setClientIdInput, 
    loginSpotify, 
    logout, 
    data 
  } = spotify;

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: Disc },
    { id: 'heatmap', name: 'Listening Heatmap', icon: Calendar },
    { id: 'genres', name: 'Genre & Mood', icon: PieChart },
    { id: 'personality', name: 'Music Personality', icon: Sparkles },
    { id: 'profile', name: 'Public Profile', icon: User }
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="sidebar desktop-only">
        <a href="/" className="sidebar-logo" onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }}>
          <Radio className="sidebar-logo-icon" size={28} />
          <h1>Vibe.fm</h1>
        </a>

        <ul className="sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button 
                  className={`sidebar-item-btn ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab(item.id);
                    setShowSettings(false);
                  }}
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="sidebar-footer">
          {/* Credentials / Mode Config */}
          <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button 
              className={`sidebar-item-btn ${showSettings ? 'active' : ''}`}
              onClick={() => setShowSettings(!showSettings)}
              style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem', gap: '0.5rem' }}
            >
              <Settings size={16} />
              <span>Integration Settings</span>
            </button>

            {showSettings && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-light)',
                borderRadius: '8px',
                padding: '0.75rem',
                fontSize: '0.8rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                animation: 'fadeIn 0.25s ease'
              }}>
                <div style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Spotify Integration</div>
                <input 
                  type="text"
                  placeholder="Spotify Client ID"
                  value={clientIdInput}
                  onChange={(e) => setClientIdInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    background: '#09090b',
                    border: '1px solid var(--border-light)',
                    borderRadius: '4px',
                    color: 'white',
                    fontSize: '0.75rem'
                  }}
                />
                
                {isDemoMode ? (
                  <button 
                    className="btn-premium btn-spotify"
                    style={{ fontSize: '0.75rem', padding: '6px', borderRadius: '4px', width: '100%' }}
                    onClick={() => loginSpotify(clientIdInput)}
                  >
                    Connect Spotify
                  </button>
                ) : (
                  <button 
                    className="btn-premium btn-outline"
                    style={{ fontSize: '0.75rem', padding: '6px', borderRadius: '4px', width: '100%', borderColor: 'red', color: 'red' }}
                    onClick={logout}
                  >
                    Disconnect
                  </button>
                )}
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                  <HelpCircle size={10} />
                  <span>Requires whitelist in dev</span>
                </div>
              </div>
            )}
          </div>

          {/* User Badge */}
          {data && (
            <div className="user-badge">
              <img 
                src={data.userProfile.avatar} 
                alt={data.userProfile.displayName} 
                className="user-avatar" 
              />
              <div className="user-info">
                <span className="user-name">{data.userProfile.displayName}</span>
                <span className="user-status">
                  {isDemoMode ? (
                    <span style={{ color: 'var(--accent-orange)' }}>Demo Mode</span>
                  ) : (
                    <span style={{ color: 'var(--spotify-green)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--spotify-green)', display: 'inline-block' }} />
                      Synced
                    </span>
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav mobile-only">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`mobile-nav-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={20} />
              <span>{item.name.replace('Listening ', '')}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
export default Sidebar;
