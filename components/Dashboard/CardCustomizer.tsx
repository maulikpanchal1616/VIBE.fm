'use client';

import React, { useState } from 'react';
import { Download, Check, Disc, Info, Layers } from 'lucide-react';
import type { ComputedVibeData } from '../../services/analytics';
import { exportCardAsPNG } from '../../utils/canvasExport';
import type { CardExportData } from '../../utils/canvasExport';

interface CardCustomizerProps {
  data: ComputedVibeData;
}

export default function CardCustomizer({ data }: CardCustomizerProps) {
  const [selectedTheme, setSelectedTheme] = useState<'nebula' | 'sunset' | 'cyberpunk' | 'minimal'>('nebula');
  const [selectedCardType, setSelectedCardType] = useState<'personality' | 'artists' | 'tracks' | 'summary'>('personality');
  const [exporting, setExporting] = useState<boolean>(false);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  const themes = [
    { id: 'nebula' as const, name: 'Nebula Dark', color: 'var(--accent-purple)' },
    { id: 'sunset' as const, name: 'Sunset Glow', color: 'var(--accent-orange)' },
    { id: 'cyberpunk' as const, name: 'Cyberpunk Neon', color: 'var(--accent-cyan)' },
    { id: 'minimal' as const, name: 'Liquid Minimal', color: 'rgba(255,255,255,0.4)' }
  ];

  const cardTypes = [
    { id: 'personality' as const, name: 'Personality Aura', label: 'Identity Card' },
    { id: 'artists' as const, name: 'Top Artists', label: 'Top Artists Card' },
    { id: 'tracks' as const, name: 'Top Tracks', label: 'Top Tracks Card' },
    { id: 'summary' as const, name: 'Footprint Summary', label: 'Listening Summary' }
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
        topTracks: data.topTracks.slice(0, 5).map(t => ({ name: t.name, artists: t.artists })),
        totalMinutes: data.stats.totalMinutes.toLocaleString(),
        streakDays: data.stats.streakDays.toString(),
        peakHour: data.stats.peakHour,
        peakDay: data.stats.peakDay,
        diversityScore: data.diversityScore.toString(),
        theme: selectedTheme,
        cardType: selectedCardType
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

  // Render Inner Card Preview content depending on cardType selection
  const renderInnerPreview = () => {
    switch (selectedCardType) {
      case 'personality':
        return (
          <>
            {/* Live interactive Morphing Canvas representation */}
            <div className="card-aura-canvas-wrap">
              <div 
                className="absolute inset-[-40%] w-[180%] h-[180%] blur-[30px]"
                style={{ opacity: selectedTheme === 'minimal' ? 0.05 : 0.8 }}
              >
                <div 
                  className="aura-blob aura-blob-1" 
                  style={{ background: `radial-gradient(circle, ${data.personality.auraColors[0] || 'var(--accent-purple)'} 0%, transparent 70%)` }} 
                />
                <div 
                  className="aura-blob aura-blob-2" 
                  style={{ 
                    background: `radial-gradient(circle, ${data.personality.auraColors[1] || 'var(--accent-cyan)'} 0%, transparent 70%)`,
                    animationDelay: '-4s'
                  }} 
                />
              </div>

              <div className="absolute bottom-3 left-3 right-3 bg-black/60 border border-white/6 rounded-lg p-2 z-5">
                <span className="text-[9px] text-[var(--text-secondary)] uppercase block">Aura Blend</span>
                <span className="text-sm font-bold text-white">{data.personality.auraNames.join(' + ')}</span>
              </div>
            </div>

            <div className="card-body">
              <h3 className="card-archetype">{data.personality.archetype.toUpperCase()}</h3>
              <p className="text-xs text-white/60 mt-1.5 leading-relaxed">
                {data.personality.tagline}
              </p>
            </div>
          </>
        );

      case 'artists':
        return (
          <div className="flex-1 flex flex-col justify-between p-4 my-2 border border-white/5 bg-black/40 rounded-xl">
            <span className="text-xs font-extrabold text-[var(--text-muted)] tracking-wider">HEAVY AFFINITY ARTISTS</span>
            <div className="flex flex-col gap-3 mt-2">
              {data.topArtists.slice(0, 5).map((artist, idx) => (
                <div key={artist.name} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[var(--accent-purple)]">#{idx + 1}</span>
                    <span className="font-bold text-white truncate max-w-[150px]">{artist.name}</span>
                  </div>
                  <span className="text-[10px] text-white/40">{data.genres[idx]?.name || 'Artist'}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'tracks':
        return (
          <div className="flex-1 flex flex-col justify-between p-4 my-2 border border-white/5 bg-black/40 rounded-xl">
            <span className="text-xs font-extrabold text-[var(--text-muted)] tracking-wider">MOST REPEATED TRACKS</span>
            <div className="flex flex-col gap-3 mt-2">
              {data.topTracks.slice(0, 5).map((track, idx) => (
                <div key={track.name} className="flex flex-col text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[var(--accent-cyan)]">#{idx + 1}</span>
                    <span className="font-bold text-white truncate max-w-[180px]">{track.name}</span>
                  </div>
                  <span className="text-[10px] text-white/40 pl-5 truncate max-w-[180px]">{track.artists.join(', ')}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'summary':
        const summaryMetrics = [
          { label: 'MINUTES SYNCED', val: `${data.stats.totalMinutes.toLocaleString()} MINS`, color: 'text-[var(--accent-purple)]' },
          { label: 'PEAK ACTIVE HOUR', val: data.stats.peakHour, color: 'text-[var(--accent-cyan)]' },
          { label: 'PEAK ACTIVE DAY', val: data.stats.peakDay, color: 'text-amber-400' },
          { label: 'GENRE DIVERSITY', val: `${data.diversityScore}%`, color: 'text-emerald-400' }
        ];

        return (
          <div className="flex-1 flex flex-col justify-between p-4 my-2 border border-white/5 bg-black/40 rounded-xl">
            <span className="text-xs font-extrabold text-[var(--text-muted)] tracking-wider">LISTENING FOOTPRINT</span>
            <div className="grid grid-cols-2 gap-3 mt-2 text-xs">
              {summaryMetrics.map((metric) => (
                <div key={metric.label} className="flex flex-col gap-0.5">
                  <span className="text-[9px] text-white/30 font-semibold">{metric.label}</span>
                  <span className={`font-bold ${metric.color}`}>{metric.val}</span>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      
      {/* Header Banner */}
      <div className="glass-card flex justify-between items-center flex-wrap gap-6 bg-gradient-to-r from-[var(--accent-purple-glow)] to-pink-500/5 border border-[var(--accent-purple)]/15 p-6">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <span>Wrapped Share Cards</span>
            <Layers size={22} className="text-[var(--accent-purple)]" />
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-[600px]">
            Generate and export custom-designed sharing cards optimized in vertical ratios for Instagram, Twitter, and TikTok.
          </p>
        </div>
      </div>

      {/* Main split: Preview (Left) and Controls (Right) */}
      <div className="flex gap-10 flex-wrap justify-center items-start">
        
        {/* Left Column: Live Card Preview */}
        <div className="flex flex-col items-center gap-4 select-none">
          <div className={`personality-card-preview ${getThemeClass()}`}>
            
            {/* Ambient inner card aura glow */}
            <div className="card-glow-bg" />
            <div className="card-watermark">VIBE</div>

            {/* Card Header logo */}
            <div className="card-head">
              <div>
                <span className="card-logo">Vibe.fm</span>
                <div className="text-[10px] text-white/40 uppercase tracking-widest mt-0.5">
                  {selectedCardType.toUpperCase()} CARD
                </div>
              </div>
              <div className="card-accent-text text-sm font-bold">
                DNA SYNCD
              </div>
            </div>

            {/* User Profile Area */}
            <div className="flex items-center gap-3 mb-2">
              <div 
                className="w-9 h-9 rounded-full flex items-center justify-center border text-xs font-black uppercase"
                style={{ borderColor: `var(--accent-purple)`, color: `var(--accent-purple)` }}
              >
                {data.userProfile.displayName[0]}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold text-white truncate max-w-[130px]">{data.userProfile.displayName}</span>
                <span className="text-[10px] text-white/40">Spotify Listener</span>
              </div>
            </div>

            {/* Render Dynamic Inner Preview Component */}
            {renderInnerPreview()}

            {/* Visual Metadata list (Universal bottom summary) */}
            <div className="card-stats">
              <div className="card-stat-row">
                <span className="card-stat-label">Sync Period</span>
                <span className="card-stat-value">Short Range</span>
              </div>
              <div className="card-stat-row">
                <span className="card-stat-label">Core Style</span>
                <span className="card-stat-value text-[var(--accent-cyan)] uppercase">
                  {data.genres[0]?.name || 'Synthwave'}
                </span>
              </div>
            </div>

            {/* Footer Branding & Barcode */}
            <div className="card-foot">
              <span className="card-footer-branding">VIBE.FM CERTIFIED</span>
              
              {/* Sci-Fi Barcode */}
              <div className="flex gap-[2px] h-4 items-center">
                {[1, 2, 4, 1, 2, 3, 1, 2, 1, 3].map((w, idx) => (
                  <div 
                    key={idx} 
                    style={{ 
                      width: `${w}px`, 
                      height: '100%', 
                      background: idx % 2 === 0 ? 'var(--accent-purple)' : 'rgba(255,255,255,0.08)' 
                    }} 
                  />
                ))}
              </div>
            </div>

          </div>

          <span className="text-xs text-[var(--text-muted)]">
            Live preview of selected card
          </span>
        </div>

        {/* Right Column: Configurations & Exporters */}
        <div className="flex-1 min-w-[320px] flex flex-col gap-6">
          
          {/* Card Types Selection */}
          <div className="glass-card flex flex-col gap-5">
            <h3 className="text-lg font-bold text-white">Select Card Type</h3>
            
            <div className="grid grid-cols-2 gap-3">
              {cardTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedCardType(type.id)}
                  className={`p-3 rounded-xl border text-left flex flex-col gap-0.5 cursor-pointer transition-all ${
                    selectedCardType === type.id 
                      ? 'border-[var(--accent-purple)] bg-[var(--accent-purple-glow)] text-white font-bold' 
                      : 'border-white/5 bg-transparent text-[var(--text-secondary)] hover:text-white hover:border-white/10'
                  }`}
                >
                  <span className="text-xs font-bold">{type.name}</span>
                  <span className="text-[10px] text-white/40">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Theme Selection */}
          <div className="glass-card flex flex-col gap-5">
            <h3 className="text-lg font-bold text-white">Select Visual Theme</h3>
            
            <div className="grid grid-cols-2 gap-3">
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme.id)}
                  style={{
                    border: selectedTheme === theme.id ? `2px solid ${theme.color}` : '1px solid var(--border-light)',
                    background: selectedTheme === theme.id ? 'rgba(255, 255, 255, 0.03)' : 'transparent',
                  }}
                  className={`p-3 rounded-xl cursor-pointer text-left flex items-center gap-2 transition-all font-semibold ${
                    selectedTheme === theme.id ? 'text-white' : 'text-[var(--text-secondary)] hover:text-white'
                  }`}
                >
                  <span 
                    className="w-2 h-2 rounded-full" 
                    style={{
                      background: theme.color,
                      boxShadow: `0 0 6px ${theme.color}`
                    }} 
                  />
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          {/* Action Exporters */}
          <div className="glass-card flex flex-col gap-5">
            <h3 className="text-lg font-bold text-white">Export Options</h3>
            
            <button 
              className="btn-premium btn-primary w-full py-4 rounded-xl cursor-pointer" 
              onClick={handleExport}
              disabled={exporting}
            >
              {exporting ? (
                <>
                  <Disc className="animate-spin" size={18} />
                  <span>Drawing Vector Elements...</span>
                </>
              ) : exportSuccess ? (
                <>
                  <Check size={18} className="text-[var(--spotify-green)]" />
                  <span>Card Saved! Check downloads</span>
                </>
              ) : (
                <>
                  <Download size={18} />
                  <span>Download High-Res Card</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] justify-center">
              <Info size={12} />
              <span>Saves as ultra-sharp high-definition 640x960 PNG.</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
