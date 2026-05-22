'use client';

import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  RefreshCw, 
  Sliders, 
  ShieldCheck, 
  LogOut,
  SlidersHorizontal
} from 'lucide-react';
import { useVibeStore } from '../../hooks/useStore';

export default function Settings() {
  const { 
    isDemoMode, 
    setDemoMode, 
    vibeData, 
    loading, 
    fetchStats 
  } = useVibeStore();

  const [exportQuality, setExportQuality] = useState<'standard' | 'high-dpi'>('high-dpi');
  const [auraIntensity, setAuraIntensity] = useState<'calm' | 'fluid' | 'hyper'>('fluid');
  const [syncStatus, setSyncStatus] = useState<string>('Idle (Cached)');

  const handleManualSync = async () => {
    setSyncStatus('Synchronizing Ledger...');
    try {
      await fetchStats(true); // force cache eviction and refetch
      setSyncStatus('Sync Succeeded just now!');
      setTimeout(() => setSyncStatus('Idle (Cached)'), 3000);
    } catch (err) {
      setSyncStatus('Sync Failed. Retry.');
    }
  };

  const handleSpotifyConnect = () => {
    window.location.href = '/api/auth/login';
  };

  const handleDisconnect = () => {
    document.cookie = 'vibe_session_user_id=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    setDemoMode(true);
    window.location.reload();
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      
      {/* Header Banner */}
      <div className="glass-card flex justify-between items-center flex-wrap gap-6 bg-gradient-to-r from-[var(--bg-card)] to-zinc-800/10 border border-white/8 p-6">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <span>Settings Panel</span>
            <SettingsIcon size={24} className="text-[var(--accent-purple)]" />
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Manage your secure Spotify credentials, sync schedules, and UI preferences.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Account Details */}
        <div className="md:col-span-6 flex flex-col gap-6">
          
          {/* Account Controls Card */}
          <div className="glass-card flex flex-col gap-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-3">
              <User size={18} className="text-[var(--accent-purple)]" />
              <span>Account Controls</span>
            </h3>

            {vibeData ? (
              <div className="flex items-center gap-4 p-3 rounded-xl bg-white/2 border border-white/4">
                <img 
                  src={vibeData.userProfile.avatar} 
                  alt={vibeData.userProfile.displayName} 
                  className="w-12 h-12 rounded-full object-cover border border-white/10" 
                />
                <div className="flex-1 flex flex-col overflow-hidden">
                  <span className="text-sm font-bold text-white truncate">{vibeData.userProfile.displayName}</span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {isDemoMode ? 'Sandbox Profile User' : 'Spotify OAuth User (Active)'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-[var(--text-muted)] italic">
                No active session profile linked yet.
              </div>
            )}

            <div className="flex flex-col gap-3 mt-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[var(--text-secondary)]">Operation mode</span>
                <span className="font-semibold text-[var(--accent-cyan)]">
                  {isDemoMode ? 'Sandbox Simulation' : 'Live Sync Connection'}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[var(--text-secondary)]">Credentials status</span>
                <span className="font-semibold text-emerald-400 flex items-center gap-1">
                  <ShieldCheck size={14} />
                  <span>Encrypted AES</span>
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-4">
              {isDemoMode ? (
                <button 
                  onClick={handleSpotifyConnect}
                  className="btn-premium btn-spotify flex-1 py-3 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Connect Real Spotify
                </button>
              ) : (
                <button 
                  onClick={handleDisconnect}
                  className="flex-1 py-3 rounded-xl text-xs font-bold cursor-pointer border border-red-500/25 bg-red-950/20 text-red-500 hover:bg-red-950/40 transition-all flex gap-2 justify-center items-center"
                >
                  <LogOut size={14} />
                  <span>Disconnect Account</span>
                </button>
              )}
            </div>
          </div>

          {/* Sync Management Card */}
          <div className="glass-card flex flex-col gap-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-3">
              <RefreshCw size={16} className="text-[var(--accent-cyan)]" />
              <span>Sync Management</span>
            </h3>

            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              We sync listening history into a secure cache layer under 100ms response times. 
              The background cron scheduler synchronizes new plays every 60 minutes automatically.
            </p>

            <div className="bg-white/2 border border-white/4 rounded-xl p-3 flex flex-col gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Background Scheduler</span>
                <span className="font-semibold text-emerald-400">Active (Edge Cron)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Current State</span>
                <span className="font-semibold text-white">{syncStatus}</span>
              </div>
            </div>

            <button 
              onClick={handleManualSync}
              disabled={loading}
              className="btn-premium btn-primary py-3 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Running Cache Eviction...' : 'Force Sync Fresh Ledgers'}
            </button>
          </div>

        </div>

        {/* Right Column: Preferences */}
        <div className="md:col-span-6 flex flex-col gap-6">
          
          {/* UI Preferences Card */}
          <div className="glass-card flex flex-col gap-5">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-3">
              <Sliders size={18} className="text-amber-500" />
              <span>UI Preferences</span>
            </h3>

            {/* Aura intensity slider */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)] flex justify-between">
                <span>Mesh Aura Animation Flow</span>
                <span className="text-[var(--accent-purple)] capitalize">{auraIntensity}</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['calm', 'fluid', 'hyper'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setAuraIntensity(opt as any)}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      auraIntensity === opt 
                        ? 'border-[var(--accent-purple)] bg-[var(--accent-purple-glow)] text-white' 
                        : 'border-white/5 bg-transparent text-[var(--text-secondary)] hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Export quality parameters */}
            <div className="flex flex-col gap-2 mt-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)] flex justify-between">
                <span>Share Card Quality</span>
                <span className="text-[var(--accent-cyan)] capitalize">{exportQuality}</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['standard', 'high-dpi'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setExportQuality(opt as any)}
                    className={`py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      exportQuality === opt 
                        ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-glow)] text-white' 
                        : 'border-white/5 bg-transparent text-[var(--text-secondary)] hover:text-white'
                    }`}
                  >
                    {opt === 'high-dpi' ? 'High-DPI 2x Retina' : 'Standard 1x'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Integration variables overview */}
          <div className="glass-card flex flex-col gap-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-2">
              <SlidersHorizontal size={18} className="text-emerald-500" />
              <span>Architectural Ledger</span>
            </h3>
            
            <div className="flex flex-col gap-2.5 text-xs text-[var(--text-secondary)]">
              <div className="flex justify-between">
                <span>Encryption standard</span>
                <span className="font-semibold text-white">AES-256-GCM</span>
              </div>
              <div className="flex justify-between">
                <span>Server pipeline</span>
                <span className="font-semibold text-white">Next.js 15 App Router</span>
              </div>
              <div className="flex justify-between">
                <span>Caching window</span>
                <span className="font-semibold text-white">1 Hour Eviction</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
