'use client';

import React, { useEffect } from 'react';
import { useVibeStore } from '../../hooks/useStore';
import Sidebar from '../../components/Dashboard/Sidebar';
import Overview from '../../components/Dashboard/Overview';
import CardCustomizer from '../../components/Dashboard/CardCustomizer';
import PublicProfile from '../../components/Profile/PublicProfile';
import Settings from '../../components/Dashboard/Settings';
import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';

const Heatmap = dynamic(() => import('../../components/Charts/Heatmap'), {
  ssr: false,
  loading: () => <div className="h-[340px] animate-pulse bg-white/5 rounded-2xl" />
});

const GenreRadar = dynamic(() => import('../../components/Charts/GenreRadar'), {
  ssr: false,
  loading: () => <div className="h-[340px] animate-pulse bg-white/5 rounded-2xl" />
});

export default function DashboardPage() {
  const { 
    activeTab, 
    range, 
    setRange, 
    vibeData, 
    loading, 
    error, 
    fetchStats 
  } = useVibeStore();

  // Load stats on mount
  useEffect(() => {
    fetchStats();
  }, []);

  const handleManualRefresh = () => {
    fetchStats(true); // force cache eviction
  };

  // Render tab screens
  const renderActiveScreen = () => {
    if (!vibeData) return null;

    switch (activeTab) {
      case 'overview':
        return <Overview data={vibeData} />;
      case 'heatmap':
        return <Heatmap data={vibeData.heatmap} />;
      case 'radar':
        return (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-6">
              <GenreRadar features={vibeData.audioFeatures} />
            </div>
            <div className="md:col-span-6 glass-card p-6 flex flex-col gap-4">
              <h3 className="text-xl font-bold text-white">Understanding Your DNA</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Your music elements are calculated from your Top 50 most frequently played tracks. 
                We balance Valence (musical positivity), Energy (loudness, tempo, active frequencies), 
                Acousticness (organic vs synthesizer instruments), and Danceability (tempo regularity).
              </p>
              <div className="flex flex-col gap-2 mt-2 text-xs">
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-[var(--text-muted)]">Average Tempo</span>
                  <span className="font-semibold text-white">{Math.round(vibeData.audioFeatures.tempo)} BPM</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-[var(--text-muted)]">Valence Level</span>
                  <span className="font-semibold text-white">{Math.round(vibeData.audioFeatures.valence * 100)}%</span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-1">
                  <span className="text-[var(--text-muted)]">Rhythm Regularity</span>
                  <span className="font-semibold text-white">{Math.round(vibeData.audioFeatures.danceability * 100)}%</span>
                </div>
              </div>
            </div>
          </div>
        );
      case 'customizer':
        return <CardCustomizer data={vibeData} />;
      case 'profile':
        return <PublicProfile data={vibeData} />;
      case 'settings':
        return <Settings />;
      default:
        return <Overview data={vibeData} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--bg-deep)] text-white">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Panel Area */}
      <main className="flex-1 flex flex-col lg:pl-[260px] pb-24 lg:pb-8 p-6 lg:p-10 transition-all">
        
        {/* Sub-Header controls panel */}
        <header className="w-full mb-8 flex flex-wrap justify-between items-center gap-4">
          <div className="flex flex-col">
            <h1 className="text-xl font-extrabold uppercase tracking-tight text-white">
              Vibe Analytics Panel
            </h1>
            <span className="text-xs text-[var(--text-secondary)]">
              Synced using secure edge API requests
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Short / Medium / Long Range selectors */}
            <div className="tabs-container">
              <button 
                onClick={() => setRange('short_term')}
                className={`tab-btn ${range === 'short_term' ? 'active' : ''}`}
              >
                4 Weeks
              </button>
              <button 
                onClick={() => setRange('medium_term')}
                className={`tab-btn ${range === 'medium_term' ? 'active' : ''}`}
              >
                6 Months
              </button>
              <button 
                onClick={() => setRange('long_term')}
                className={`tab-btn ${range === 'long_term' ? 'active' : ''}`}
              >
                All-Time
              </button>
            </div>

            {/* Force cache refresh action */}
            <button
              onClick={handleManualRefresh}
              disabled={loading}
              className="p-2.5 rounded-full bg-white/2 border border-white/8 hover:border-[var(--accent-purple)] text-white hover:text-[var(--accent-purple)] cursor-pointer transition-all duration-300 disabled:opacity-50"
              title="Force Sync Fresh Stats"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </header>

        {/* Loading Spinner Skeleton */}
        {loading && !vibeData && (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 py-20 animate-pulse">
            <Loader2 className="animate-spin text-[var(--accent-purple)]" size={32} />
            <span className="text-xs text-[var(--text-secondary)] uppercase tracking-wider font-bold">
              Aggregating Sound Metrics...
            </span>
          </div>
        )}

        {/* Dynamic Error Banners */}
        {error && !loading && (
          <div className="glass-card flex flex-col md:flex-row items-center gap-4 border border-red-500/20 bg-red-950/5 p-6 my-10">
            <div className="p-3 bg-red-500/10 text-red-500 rounded-xl">
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h4 className="text-base font-bold text-white">Integration Warning</h4>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{error}</p>
            </div>
            <button
              onClick={() => useVibeStore.getState().setDemoMode(true)}
              className="btn-premium btn-primary px-4 py-2 text-xs rounded-lg cursor-pointer"
            >
              Activate Sandbox Demo
            </button>
          </div>
        )}

        {/* Main interactive tabs renderer */}
        {vibeData && !loading && (
          <div className="w-full flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full"
              >
                {renderActiveScreen()}
              </motion.div>
            </AnimatePresence>
          </div>
        )}

      </main>
    </div>
  );
}
