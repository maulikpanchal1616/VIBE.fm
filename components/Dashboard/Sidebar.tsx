'use client';

import React from 'react';
import { 
  Radio, 
  Calendar, 
  Sparkles, 
  PieChart, 
  User, 
  Disc, 
  Settings
} from 'lucide-react';
import { useVibeStore } from '../../hooks/useStore';

export default function Sidebar() {
  const { 
    activeTab, 
    setTab, 
    isDemoMode, 
    vibeData 
  } = useVibeStore();

  const menuItems = [
    { id: 'overview' as const, name: 'Dashboard', icon: Disc },
    { id: 'heatmap' as const, name: 'Listening Heatmap', icon: Calendar },
    { id: 'radar' as const, name: 'Genre & Mood', icon: PieChart },
    { id: 'customizer' as const, name: 'Music Card Exporter', icon: Sparkles },
    { id: 'profile' as const, name: 'Public Profile', icon: User }
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="sidebar hidden lg:flex">
        <a 
          href="#" 
          className="sidebar-logo" 
          onClick={(e) => { 
            e.preventDefault(); 
            setTab('overview'); 
          }}
        >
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
                  onClick={() => setTab(item.id)}
                >
                  <Icon size={20} />
                  <span>{item.name}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="sidebar-footer flex flex-col gap-4">
          {/* Settings Trigger */}
          <div className="flex flex-col gap-2">
            <button 
              className={`sidebar-item-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setTab('settings')}
              style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem', gap: '0.5rem' }}
            >
              <Settings size={16} />
              <span>Integration Settings</span>
            </button>
          </div>

          {/* User Badge */}
          {vibeData && (
            <div className="user-badge flex items-center gap-3 p-2 rounded-xl bg-white/2 border border-white/4">
              <img 
                src={vibeData.userProfile.avatar} 
                alt={vibeData.userProfile.displayName} 
                className="user-avatar w-9 h-9 rounded-full object-cover border border-white/10" 
              />
              <div className="user-info flex flex-col overflow-hidden">
                <span className="user-name text-sm font-semibold text-white truncate">{vibeData.userProfile.displayName}</span>
                <span className="user-status text-[10px] text-[var(--text-secondary)]">
                  {isDemoMode ? (
                    <span className="text-[var(--accent-orange)] font-bold">Sandbox</span>
                  ) : (
                    <span className="text-[var(--spotify-green)] flex items-center gap-1 font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--spotify-green)] inline-block" />
                      Live Sync
                    </span>
                  )}
                </span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav lg:hidden flex justify-around py-3 bg-zinc-950/90 backdrop-blur-xl border-t border-white/8 fixed bottom-0 left-0 w-full z-50">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`mobile-nav-btn flex flex-col items-center text-[10px] gap-1 cursor-pointer transition-all ${
                activeTab === item.id ? 'text-[var(--accent-purple)]' : 'text-[var(--text-secondary)] hover:text-white'
              }`}
              onClick={() => setTab(item.id)}
            >
              <Icon size={20} />
              <span>{item.name.replace('Listening ', '').replace('Genre & ', '').replace('Music ', '')}</span>
            </button>
          );
        })}
        {/* Mobile Settings Icon */}
        <button
          className={`mobile-nav-btn flex flex-col items-center text-[10px] gap-1 cursor-pointer transition-all ${
            activeTab === 'settings' ? 'text-[var(--accent-purple)]' : 'text-[var(--text-secondary)] hover:text-white'
          }`}
          onClick={() => setTab('settings')}
        >
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </nav>
    </>
  );
}
