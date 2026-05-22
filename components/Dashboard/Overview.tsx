'use client';

import React, { useState } from 'react';
import { 
  Sparkles, 
  Hourglass, 
  Flame, 
  Layers,
  Compass
} from 'lucide-react';
import type { ComputedVibeData } from '../../services/analytics';
import MeshAura from './MeshAura';

interface OverviewProps {
  data: ComputedVibeData;
}

export default function Overview({ data }: OverviewProps) {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleTrackClick = (trackId: string, name: string) => {
    if (trackId.startsWith('mock-')) {
      triggerToast(`🎵 Sandbox Demo Mode: Playing mock track "${name}"!`);
    } else {
      triggerToast(`🚀 Opening "${name}" on Spotify...`);
      window.open(`https://open.spotify.com/track/${trackId}`, '_blank');
    }
  };

  const handleArtistClick = (artistId: string, name: string) => {
    if (artistId.startsWith('mock-')) {
      triggerToast(`👩‍🎤 Sandbox Demo Mode: Opening mock artist profile "${name}"!`);
    } else {
      triggerToast(`🚀 Opening "${name}" on Spotify...`);
      window.open(`https://open.spotify.com/artist/${artistId}`, '_blank');
    }
  };

  // Stats definitions
  const statMetrics = [
    { 
      label: 'Listening Streak', 
      value: `${data.stats.streakDays} Days`, 
      icon: Flame, 
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' 
    },
    { 
      label: 'Total Listens', 
      value: `${data.stats.totalMinutes.toLocaleString()} Mins`, 
      icon: Hourglass, 
      color: 'text-[var(--accent-purple)] bg-[var(--accent-purple-glow)] border-[var(--accent-purple)]/20' 
    },
    { 
      label: 'Peak Hour', 
      value: data.stats.peakHour, 
      icon: Compass, 
      color: 'text-[var(--accent-cyan)] bg-[var(--accent-cyan-glow)] border-[var(--accent-cyan)]/20' 
    },
    { 
      label: 'Style Diversity', 
      value: `${data.diversityScore}%`, 
      icon: Layers, 
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' 
    }
  ];

  const gradient = data.personality.gradientStyle || 'from-[var(--bg-card)] to-[var(--accent-purple-glow)]';
  const glow = data.personality.glowPalette || 'var(--accent-purple-glow)';

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      
      {/* Welcome Banner */}
      <div 
        className={`glass-card flex justify-between items-center flex-wrap gap-6 bg-gradient-to-r ${gradient} border border-white/8 p-6`}
        style={{
          boxShadow: `0 0 25px rgba(255, 255, 255, 0.01), 0 0 15px ${glow.replace('glow', 'glow-opaque') || 'rgba(139, 92, 246, 0.1)'}`
        }}
      >
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <span>Welcome back, {data.userProfile.displayName}</span>
            <Sparkles size={24} className="text-white animate-pulse" />
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Here is your dynamic listening vibe report and customized music profile.
          </p>
        </div>
      </div>

      {/* Numerical Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="glass-card flex items-center gap-4 p-5 hover:scale-[1.02]">
              <div className={`p-3.5 rounded-xl border ${metric.color}`}>
                <Icon size={22} />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">
                  {metric.label}
                </span>
                <span className="text-xl font-extrabold text-white mt-0.5">
                  {metric.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main split: Aura Map & Archetype Detail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Liquid Mesh Aura Representation */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <MeshAura 
            colors={data.personality.auraColors} 
            names={data.personality.auraNames} 
          />
        </div>

        {/* Right Column: Archetype details & Explanation Engine */}
        <div className="lg:col-span-5 glass-card h-full flex flex-col justify-between p-6">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold block mb-1" style={{ color: data.personality.auraColors[0] }}>
              Your Archetype
            </span>
            <h3 className="text-2xl font-black text-white tracking-tight mb-2 uppercase">
              {data.personality.archetype}
            </h3>
            <p className="text-sm font-semibold italic mb-4 leading-snug" style={{ color: data.personality.auraColors[0] }}>
              &ldquo;{data.personality.tagline}&rdquo;
            </p>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
              {data.personality.description}
            </p>

            {/* Explanation Engine Sections */}
            <div className="flex flex-col gap-3.5 mt-4 pt-4 border-t border-white/5 text-[11px]">
              <div className="flex flex-col gap-0.5">
                <span className="font-bold text-white uppercase tracking-wider text-[9px] opacity-50">Musical Reasoning</span>
                <p className="text-[var(--text-secondary)] leading-relaxed">{data.personality.reasoning}</p>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-bold text-white uppercase tracking-wider text-[9px] opacity-50">Listening Habits</span>
                <p className="text-[var(--text-secondary)] leading-relaxed">{data.personality.listeningBehavior}</p>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-bold text-white uppercase tracking-wider text-[9px] opacity-50">Emotional Profile</span>
                <p className="text-[var(--text-secondary)] leading-relaxed">{data.personality.emotionalInterpretation}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-4 border-t border-white/5 mt-5">
            {data.personality.tags.map((tag) => (
              <span 
                key={tag}
                className="text-[11px] font-semibold text-[var(--text-secondary)] bg-zinc-900 border border-white/5 px-2.5 py-1 rounded-full uppercase"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

      </div>

      {/* Double Column lists: Tracks vs Artists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Tracks card */}
        <div className="glass-card flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-[var(--border-light)] pb-3">
            <h3 className="text-lg font-bold text-white">Top Tracks</h3>
            <span className="text-xs text-[var(--text-muted)]">Short term</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {data.topTracks.slice(0, 5).map((track, idx) => (
              <a 
                key={track.id} 
                href={track.id.startsWith('mock-') ? undefined : `https://open.spotify.com/track/${track.id}`}
                target={track.id.startsWith('mock-') ? undefined : '_blank'}
                rel="noopener noreferrer"
                className="track-row p-2 flex items-center gap-3 no-underline select-none cursor-pointer block"
                onClick={(e) => {
                  if (track.id.startsWith('mock-')) {
                    e.preventDefault();
                    handleTrackClick(track.id, track.name);
                  }
                }}
                title={`Open "${track.name}" on Spotify`}
              >
                <span className="text-xs text-[var(--text-muted)] w-4 text-center font-bold">
                  {idx + 1}
                </span>
                <img 
                  src={track.albumImage} 
                  alt={track.name} 
                  className="w-10 h-10 rounded-md object-cover border border-white/10" 
                />
                <div className="track-meta">
                  <span className="track-name text-sm font-bold text-white block">{track.name}</span>
                  <span className="track-artists text-xs text-[var(--text-secondary)] block">
                    {track.artists.join(', ')}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[var(--accent-purple)] bg-[var(--accent-purple-glow)] border border-[var(--accent-purple)]/10 px-2 py-0.5 rounded">
                    {track.playCount} plays
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Top Artists card */}
        <div className="glass-card flex flex-col gap-4">
          <div className="flex justify-between items-center border-b border-[var(--border-light)] pb-3">
            <h3 className="text-lg font-bold text-white">Favorite Artists</h3>
            <span className="text-xs text-[var(--text-muted)]">High affinity</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {data.topArtists.slice(0, 5).map((artist, idx) => (
              <a 
                key={artist.id} 
                href={artist.id.startsWith('mock-') ? undefined : `https://open.spotify.com/artist/${artist.id}`}
                target={artist.id.startsWith('mock-') ? undefined : '_blank'}
                rel="noopener noreferrer"
                className="track-row p-2 flex items-center gap-3 no-underline select-none cursor-pointer block"
                onClick={(e) => {
                  if (artist.id.startsWith('mock-')) {
                    e.preventDefault();
                    handleArtistClick(artist.id, artist.name);
                  }
                }}
                title={`Open "${artist.name}" on Spotify`}
              >
                <span className="text-xs text-[var(--text-muted)] w-4 text-center font-bold">
                  {idx + 1}
                </span>
                <img 
                  src={artist.image} 
                  alt={artist.name} 
                  className="w-10 h-10 rounded-full object-cover border border-white/10" 
                />
                <div className="track-meta">
                  <span className="track-name text-sm font-bold text-white block">{artist.name}</span>
                  <span className="track-artists text-xs text-[var(--text-secondary)] block">
                    {artist.genres.slice(0, 2).join(', ')}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[var(--accent-cyan)] bg-[var(--accent-cyan-glow)] border border-[var(--accent-cyan)]/10 px-2 py-0.5 rounded">
                    {artist.playCount} plays
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

      </div>

      {/* Premium Toast Overlay */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[9999] glass-card bg-zinc-950/90 border border-[var(--accent-purple)]/60 shadow-[0_0_20px_var(--accent-purple-glow)] p-4 rounded-xl flex items-center gap-3 animate-fade-in max-w-[320px]">
          <Sparkles className="text-[var(--accent-purple)] animate-pulse flex-shrink-0" size={16} />
          <span className="text-xs font-bold text-white leading-tight">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
