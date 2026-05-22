'use client';

import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer
} from 'recharts';

interface GenreRadarProps {
  features: {
    energy: number;
    danceability: number;
    valence: number;
    acousticness: number;
    tempo: number;
  };
}

export default function GenreRadar({ features }: GenreRadarProps) {
  // Normalize tempo to 0-1 range for uniform visualization (average tempo ranges 60 - 180)
  const normalizedTempo = Math.min(1, Math.max(0, (features.tempo - 60) / 120));

  const data = [
    { name: 'Energy', value: Math.round(features.energy * 100) },
    { name: 'Rhythm (Dance)', value: Math.round(features.danceability * 100) },
    { name: 'Positivity (Valence)', value: Math.round(features.valence * 100) },
    { name: 'Organic (Acoustic)', value: Math.round(features.acousticness * 100) },
    { name: 'Tempo (Normalized)', value: Math.round(normalizedTempo * 100) }
  ];

  return (
    <div className="glass-card flex flex-col h-full items-center justify-between">
      <div className="w-full mb-4">
        <h3 className="text-xl font-bold text-gradient-purple">Audio Signature</h3>
        <p className="text-sm text-[var(--text-secondary)]">Your underlying musical elements</p>
      </div>

      <div className="w-full h-[240px] flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="rgba(255, 255, 255, 0.08)" />
            <PolarAngleAxis
              dataKey="name"
              stroke="var(--text-secondary)"
              fontSize={11}
              tickLine={false}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              stroke="rgba(255, 255, 255, 0.2)"
              fontSize={8}
              tickLine={false}
              axisLine={false}
            />
            <Radar
              name="Signature"
              dataKey="value"
              stroke="var(--accent-purple)"
              fill="var(--accent-purple)"
              fillOpacity={0.25}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="w-full mt-4 pt-4 border-t border-[var(--border-light)] grid grid-cols-2 gap-2 text-xs">
        <div className="flex flex-col">
          <span className="text-[var(--text-muted)]">Acoustic Ratio</span>
          <span className="font-semibold text-white">{Math.round(features.acousticness * 100)}%</span>
        </div>
        <div className="flex flex-col">
          <span className="text-[var(--text-muted)]">Active energy</span>
          <span className="font-semibold text-white">{Math.round(features.energy * 100)}%</span>
        </div>
      </div>
    </div>
  );
}
