-- ============================================================================
-- VIBE.FM - SUPABASE POSTGRESQL SCHEMA DEFINITION
-- ============================================================================
-- Import this SQL script directly into your Supabase SQL Editor to establish
-- the full-stack database tables, indexing keys, and RLS security policies.

-- Enable UUID extension if not already active
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. USERS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    spotify_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    display_name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    refresh_token TEXT NOT NULL, -- Encrypted AES-256-GCM string (encryptedText:authTag)
    refresh_token_iv VARCHAR(255), -- Cryptographic initialization vector
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 2. ARTISTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.artists (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    spotify_artist_id VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    genres TEXT[] DEFAULT '{}'::TEXT[], -- PostgreSQL text array mapping genres
    popularity INTEGER DEFAULT 0,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 3. TRACKS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.tracks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    spotify_track_id VARCHAR(255) UNIQUE NOT NULL,
    artist_id UUID REFERENCES public.artists(id) ON DELETE CASCADE,
    album_name VARCHAR(255) NOT NULL,
    track_name VARCHAR(255) NOT NULL,
    duration_ms INTEGER NOT NULL,
    popularity INTEGER DEFAULT 0,
    preview_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- 4. LISTENING_HISTORY TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.listening_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    track_id UUID REFERENCES public.tracks(id) ON DELETE CASCADE NOT NULL,
    played_at TIMESTAMP WITH TIME ZONE NOT NULL,
    duration_played INTEGER DEFAULT 0,
    listening_context VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (user_id, played_at) -- Prevent duplicate entries on background sync
);

-- ============================================================================
-- 5. ANALYTICS_CACHE TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.analytics_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    cached_data JSONB NOT NULL, -- JSONB optimized storage for fast index queries
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    cache_type VARCHAR(50) DEFAULT 'stats_dashboard' NOT NULL,
    UNIQUE (user_id, cache_type) -- Keep one active cache row per category type
);

-- ============================================================================
-- 6. PERSONALITY_RESULTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.personality_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    personality_type VARCHAR(255) NOT NULL, -- Vibe archetype string
    mood_score NUMERIC(5,2) DEFAULT 0.00,
    aura_color VARCHAR(100)[] DEFAULT '{}'::VARCHAR[], -- Aura palette list
    genre_diversity_score INTEGER DEFAULT 0,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ============================================================================
-- DATABASE RELATIONSHIPS & INDEXES (PERFORMANCE REQUIREMENTS)
-- ============================================================================
-- Generate high-performance B-tree indexes to optimize joins and nested joins
CREATE INDEX IF NOT EXISTS idx_listening_history_user ON public.listening_history(user_id);
CREATE INDEX IF NOT EXISTS idx_listening_history_track ON public.listening_history(track_id);
CREATE INDEX IF NOT EXISTS idx_listening_history_played ON public.listening_history(played_at DESC);
CREATE INDEX IF NOT EXISTS idx_tracks_artist ON public.tracks(artist_id);
CREATE INDEX IF NOT EXISTS idx_analytics_cache_user ON public.analytics_cache(user_id);
CREATE INDEX IF NOT EXISTS idx_personality_results_user ON public.personality_results(user_id);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) & AUDIT POLICIES
-- ============================================================================

-- 1. Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listening_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personality_results ENABLE ROW LEVEL SECURITY;

-- 2. Define Row-Level SELECT/UPDATE Policies
-- Users policy: A user can only view/update their own credential ledger
CREATE POLICY users_self_access ON public.users
    FOR ALL
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Listening History policy: A user can only view their own listening tracks
CREATE POLICY history_self_access ON public.listening_history
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Analytics Cache policy: A user can only view/update their own analytical summaries
CREATE POLICY cache_self_access ON public.analytics_cache
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Personality Results policy: A user can only view their own vibe results
CREATE POLICY personality_self_access ON public.personality_results
    FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Public metadata tables (Artists & Tracks) are viewable by authenticated app users
CREATE POLICY artists_auth_access ON public.artists
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY tracks_auth_access ON public.tracks
    FOR SELECT
    TO authenticated
    USING (true);
