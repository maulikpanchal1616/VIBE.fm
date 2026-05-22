import { useState } from 'react';
import { useSpotify } from './hooks/useSpotify';
import { Sidebar } from './components/Shared/Sidebar';
import { Loader, SkeletonDashboard } from './components/Shared/Loader';
import { Overview } from './components/Dashboard/Overview';
import { Heatmap } from './components/Analytics/Heatmap';
import { GenreRadar } from './components/GenreMood/GenreRadar';
import { CardCustomizer } from './components/Personality/CardCustomizer';
import { PublicProfile } from './components/Profile/PublicProfile';
import { HelpCircle } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const spotify = useSpotify();
  const { isDemoMode, loading, error, data } = spotify;

  // Render the core active tab component
  const renderTabContent = () => {
    if (!data) return <SkeletonDashboard />;

    switch (activeTab) {
      case 'dashboard':
        return (
          <Overview 
            data={data} 
            range={spotify.range} 
            setRange={spotify.setRange}
            isDemoMode={isDemoMode}
            onNavigateToCard={() => setActiveTab('personality')}
          />
        );
      case 'heatmap':
        return <Heatmap data={data} />;
      case 'genres':
        return <GenreRadar data={data} />;
      case 'personality':
        return <CardCustomizer data={data} />;
      case 'profile':
        return <PublicProfile data={data} />;
      default:
        return <Overview data={data} range={spotify.range} setRange={spotify.setRange} isDemoMode={isDemoMode} onNavigateToCard={() => setActiveTab('personality')} />;
    }
  };

  return (
    <div className="app-container">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        spotify={spotify} 
      />

      {/* Main Content Area */}
      <main className="main-content">
        
        {/* Sandbox Indicator Banner */}
        {isDemoMode && (
          <div 
            className="glass-card" 
            style={{ 
              padding: '0.65rem 1.25rem', 
              marginBottom: '1.5rem',
              display: 'flex', 
              justifyContent: 'space-between',
              alignItems: 'center',
              borderRadius: '10px',
              background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.08) 0%, rgba(245, 158, 11, 0.02) 100%)',
              borderColor: 'rgba(245, 158, 11, 0.25)',
              fontSize: '0.85rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-orange)' }}>
              <HelpCircle size={15} />
              <span>
                <strong>Demo Sandbox Sandbox Mode:</strong> You are currently viewing highly realistic mock music analytics. Connect your Spotify inside settings!
              </span>
            </div>
            
            <button 
              onClick={() => {
                // Focus/Open sidebar integration settings
                const sidebarSettingsBtn = document.querySelector('.sidebar-footer button') as HTMLButtonElement;
                if (sidebarSettingsBtn) sidebarSettingsBtn.click();
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'white',
                textDecoration: 'underline',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.8rem'
              }}
            >
              Configure API
            </button>
          </div>
        )}

        {/* Global Error Banner */}
        {error && (
          <div 
            className="glass-card" 
            style={{ 
              padding: '0.75rem 1.25rem', 
              marginBottom: '1.5rem',
              borderRadius: '10px',
              background: 'rgba(239, 68, 68, 0.1)',
              borderColor: 'rgba(239, 68, 68, 0.25)',
              color: '#fca5a5',
              fontSize: '0.85rem'
            }}
          >
            <strong>Connection Notice:</strong> {error}
          </div>
        )}

        {/* Dynamic Display */}
        {loading ? (
          <Loader />
        ) : (
          renderTabContent()
        )}

      </main>

    </div>
  );
}

export default App;
