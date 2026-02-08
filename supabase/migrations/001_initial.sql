-- ============================================
-- Learn with Jiji - Database Schema
-- Supabase Migration: 001_initial.sql
-- ============================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLE: profiles
-- Links user profiles to Supabase Auth
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Trigger to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger if it doesn't exist
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- TABLE: resources
-- Learning content (PPT, videos)
-- ============================================
CREATE TABLE IF NOT EXISTS public.resources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('ppt', 'video')),
  storage_path TEXT NOT NULL,
  keywords TEXT[] DEFAULT '{}',
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on resources
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Authenticated users can read resources
CREATE POLICY "Authenticated users can view resources"
  ON public.resources FOR SELECT
  TO authenticated
  USING (true);

-- Create index for keyword searches
CREATE INDEX IF NOT EXISTS idx_resources_keywords ON public.resources USING GIN (keywords);
CREATE INDEX IF NOT EXISTS idx_resources_title ON public.resources USING GIN (to_tsvector('english', title));

-- ============================================
-- TABLE: queries
-- Log of user search queries
-- ============================================
CREATE TABLE IF NOT EXISTS public.queries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  query_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on queries
ALTER TABLE public.queries ENABLE ROW LEVEL SECURITY;

-- RLS Policies for queries
CREATE POLICY "Users can insert their own queries"
  ON public.queries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own queries"
  ON public.queries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Create index for user lookups
CREATE INDEX IF NOT EXISTS idx_queries_user_id ON public.queries(user_id);

-- ============================================
-- STORAGE: learning-resources bucket
-- ============================================
-- Note: Run this in the Supabase Dashboard SQL Editor
-- or via Supabase CLI. Storage buckets can also be
-- created in the Dashboard under Storage.

INSERT INTO storage.buckets (id, name, public)
VALUES ('learning-resources', 'learning-resources', false)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS Policy: Authenticated users can read
CREATE POLICY "Authenticated users can download resources"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'learning-resources');

-- ============================================
-- SEED DATA: Sample resources
-- ============================================
INSERT INTO public.resources (title, type, storage_path, keywords, description)
VALUES
  (
    'Introduction to RAG',
    'ppt',
    'sample/intro-rag.pptx',
    ARRAY['rag', 'retrieval', 'augmented', 'generation', 'llm', 'ai'],
    'A comprehensive introduction to Retrieval-Augmented Generation'
  ),
  (
    'RAG Explained - Video Tutorial',
    'video',
    'sample/rag-explained.mp4',
    ARRAY['rag', 'retrieval', 'tutorial', 'video', 'ai'],
    'Step-by-step video explanation of RAG concepts'
  ),
  (
    'Understanding Large Language Models',
    'ppt',
    'sample/llm-intro.pptx',
    ARRAY['llm', 'large', 'language', 'models', 'gpt', 'ai', 'transformer'],
    'Introduction to LLMs and how they work'
  ),
  (
    'Prompt Engineering Best Practices',
    'video',
    'sample/prompt-engineering.mp4',
    ARRAY['prompt', 'engineering', 'ai', 'tips', 'best practices'],
    'Learn how to write effective prompts for AI models'
  )
ON CONFLICT DO NOTHING;

-- ============================================
-- SUMMARY
-- ============================================
-- Tables created:
--   - profiles (linked to auth.users)
--   - resources (PPT/video content)
--   - queries (user search logs)
--
-- RLS enabled on all tables:
--   - profiles: users can only access their own profile
--   - resources: authenticated users can read
--   - queries: users can only insert/read their own
--
-- Storage bucket:
--   - learning-resources (private, authenticated read)
-- ============================================
