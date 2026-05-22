'use client';

import React, { useState } from 'react';
import { Copy, Check, Users, Music } from 'lucide-react';
import type { ComputedVibeData } from '../../services/analytics';

interface PublicProfileProps {
  data: ComputedVibeData;
}

export default function PublicProfile({ data }: PublicProfileProps) {
  const [copied, setCopied] = useState<boolean>(false);

  // Check if run in browser, else use default local
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const profileUrl = `${origin}/u/${data.userProfile.displayName.toLowerCase()}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      
      {/* Header and Link Generator Banner */}
      <div className="glass-card flex justify-between items-center flex-wrap gap-6 bg-gradient-to-r from-[var(--accent-purple-glow)] to-cyan-500/5 border border-[var(--accent-purple)]/15">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-3xl font-extrabold text-white">Public Sharing Profile</h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-[600px]">
            Publish your music traits and top artists to a dedicated URL where friends can discover your music chemistry.
          </p>
        </div>

        {/* Share Link Exporter */}
        <div className="flex bg-zinc-950 border border-[var(--border-light)] rounded-full p-1 pl-4 items-center gap-3 max-w-full">
          <span className="text-xs text-[var(--text-secondary)] truncate max-w-[200px]">
            {profileUrl.replace('http://', '').replace('https://', '')}
          </span>
          <button 
            onClick={handleCopyLink}
            style={{
              boxShadow: copied ? '0 0 15px rgba(29, 185, 84, 0.3)' : '',
              background: copied ? 'var(--spotify-green)' : ''
            }}
            className="btn-premium btn-primary px-4 py-2 text-xs rounded-full border-none cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={14} className="text-black" />
                <span className="text-black font-extrabold">Copied!</span>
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
      <div className="glass-card p-0 overflow-hidden border border-white/8 relative">
        {/* Cover backdrop */}
        <div className="h-[140px] w-full relative overflow-hidden bg-zinc-950">
          {/* Glowing auratic canvas in background of cover */}
          <div className="absolute inset-[-50%] w-[140%] h-[200%] blur-[40px] opacity-40">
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

          <span className="absolute top-4 right-5 bg-black/40 border border-white/8 px-2.5 py-1 rounded-full text-xs text-[var(--text-secondary)]">
            Public Preview Sandbox
          </span>
        </div>

        {/* Profile Details Bar */}
        <div className="px-8 pb-8 -mt-[45px] relative flex flex-col gap-6 z-[5]">
          
          <div className="flex items-end gap-5 flex-wrap">
            <img 
              src={data.userProfile.avatar} 
              alt={data.userProfile.displayName} 
              className="w-[90px] h-[90px] rounded-full border-4 border-zinc-950 object-cover bg-zinc-800"
            />
            
            <div className="flex-1 pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-2xl font-extrabold text-white">{data.userProfile.displayName}</h3>
                <span className="bg-[var(--accent-purple-glow)] border border-[var(--accent-purple)]/15 text-[10px] font-bold text-[var(--accent-purple)] px-2 py-0.5 rounded-full">
                  {data.personality.archetype}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                @{data.userProfile.displayName.toLowerCase()} · Music Vibe Sync
              </p>
            </div>

            <div className="flex gap-2 pb-2">
              <div className="glass-card px-4 py-2 rounded-xl text-center">
                <span className="text-[9px] text-[var(--text-muted)] block">Mins Synced</span>
                <span className="text-base font-extrabold text-white">{data.stats.totalMinutes.toLocaleString()}</span>
              </div>
              <div className="glass-card px-4 py-2 rounded-xl text-center">
                <span className="text-[9px] text-[var(--text-muted)] block">Aura Colors</span>
                <span className="text-base font-extrabold text-[var(--accent-cyan)]">{data.personality.auraColors.length}</span>
              </div>
            </div>
          </div>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed border-t border-white/4 pt-5">
            {data.personality.description}
          </p>

          {/* Showcases */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
            {/* Top Artist circle grid */}
            <div className="glass-card bg-white/[0.005] border border-white/4 p-5">
              <h4 className="text-base font-bold text-white mb-5 flex items-center gap-2">
                <Users size={16} className="text-[var(--accent-purple)]" />
                <span>Favorite Artists</span>
              </h4>

              <div className="flex flex-col gap-3">
                {data.topArtists.slice(0, 3).map((artist) => (
                  <div key={artist.id} className="flex items-center gap-3">
                    <img 
                      src={artist.image} 
                      alt={artist.name} 
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <span className="font-semibold text-sm text-white block">{artist.name}</span>
                      <div className="flex gap-1 mt-0.5">
                        {artist.genres.slice(0, 1).map(g => (
                          <span key={g} className="text-[10px] text-[var(--text-muted)]">{g}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top genres pills */}
            <div className="glass-card bg-white/[0.005] border border-white/4 p-5">
              <h4 className="text-base font-bold text-white mb-5 flex items-center gap-2">
                <Music size={16} className="text-[var(--accent-cyan)]" />
                <span>Heavy Genres</span>
              </h4>

              <div className="flex flex-wrap gap-2">
                {data.genres.map(genre => (
                  <span 
                    key={genre.name}
                    className="text-xs font-semibold text-white border border-white/6 bg-white/2 px-3 py-1 rounded-full"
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
