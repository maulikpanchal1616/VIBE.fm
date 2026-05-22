'use client';

import React from 'react';
import { 
  Radio, 
  Sparkles, 
  ArrowRight, 
  Layers, 
  Calendar, 
  Download 
} from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  const highlights = [
    {
      title: 'Aura Visualizer',
      description: 'Precompute valence vs energy ratios to generate custom dual-colored liquid mesh aura gradients representing your current music state.',
      icon: Sparkles,
      color: 'text-[var(--accent-purple)] bg-[var(--accent-purple-glow)]'
    },
    {
      title: 'Temporal Heatmaps',
      description: 'Track density and hourly habits over a full week matrix equipped with nocturnality filters to isolate late-night acoustic activity.',
      icon: Calendar,
      color: 'text-[var(--accent-cyan)] bg-[var(--accent-cyan-glow)]'
    },
    {
      title: 'HD Card Exporter',
      description: 'Export sharp 2x retina-resolution custom templates styled in Nebula, Sunset, or Cyberpunk skins carrying cryptographic DNA barcode labels.',
      icon: Download,
      color: 'text-amber-500 bg-amber-500/10'
    }
  ];

  return (
    <div className="min-h-screen relative flex flex-col justify-between overflow-hidden bg-[var(--bg-deep)] text-white select-none">
      
      {/* Background Liquid Aura Mesh Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] blur-[120px] opacity-25 rounded-full bg-gradient-to-br from-[var(--accent-purple)] to-pink-500" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] blur-[120px] opacity-25 rounded-full bg-gradient-to-br from-[var(--accent-cyan)] to-emerald-500" />
        <div 
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: `radial-gradient(rgba(255,255,255,0.06) 1px, transparent 0)`,
            backgroundSize: '24px 24px'
          }}
        />
      </div>

      {/* Header bar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-2">
          <Radio className="text-[var(--accent-purple)] drop-shadow-[0_0_8px_var(--accent-purple-glow)]" size={24} />
          <span className="font-extrabold text-lg tracking-tight text-white font-outfit">Vibe.fm</span>
        </div>
        <div className="flex gap-4">
          <Link 
            href="/dashboard"
            className="text-xs font-semibold px-4 py-2 rounded-full border border-white/8 hover:border-[var(--accent-purple)] text-[var(--text-secondary)] hover:text-white transition-all"
          >
            Launch Sandbox
          </Link>
        </div>
      </header>

      {/* Hero section */}
      <section className="w-full max-w-5xl mx-auto px-6 py-12 lg:py-24 text-center flex flex-col items-center gap-6 relative z-10">
        
        {/* Floating pill badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[var(--accent-purple)]/15 bg-[var(--accent-purple-glow)] text-xs font-bold text-[var(--accent-purple)] animate-bounce">
          <Sparkles size={12} />
          <span>PRODUCTION READY FULL-STACK NEXTJS 15</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black font-outfit leading-none tracking-tight max-w-3xl text-white">
          Decipher your listening footprint with <span className="text-gradient-purple">Vibe.fm</span>
        </h1>

        <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-xl leading-relaxed mt-2">
          Connect your Spotify account to analyze musical signatures, plot listening matrices, 
          and export high-definition sharing cards securely running on edge architectures.
        </p>

        {/* Action CTAs */}
        <div className="flex flex-col sm:flex-row items-center gap-4 mt-6">
          <a 
            href="/api/auth/login"
            className="btn-premium btn-spotify px-8 py-3.5 rounded-full cursor-pointer flex items-center gap-2 text-sm font-bold shadow-[0_4px_25px_var(--spotify-green-glow)] hover:scale-[1.03] transition-all"
          >
            <span>Connect Spotify OAuth</span>
            <ArrowRight size={16} />
          </a>
          
          <Link 
            href="/dashboard"
            className="btn-premium btn-outline px-8 py-3.5 rounded-full cursor-pointer text-sm font-semibold hover:border-[var(--accent-purple)] hover:shadow-[0_0_15px_var(--accent-purple-glow)] transition-all"
          >
            Explore Sandbox Demo
          </Link>
        </div>

      </section>

      {/* Feature highlights grid */}
      <section className="w-full max-w-6xl mx-auto px-6 py-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="glass-card flex flex-col gap-4 p-6 hover:scale-[1.02]">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}>
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-white tracking-tight">{item.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer bar */}
      <footer className="w-full border-t border-[var(--border-light)] py-6 text-center text-xs text-[var(--text-muted)] relative z-10">
        <p>&copy; {new Date().getFullYear()} Vibe.fm. Made for Spotify API developers. Server-Side AES token encryption active.</p>
      </footer>

    </div>
  );
}
