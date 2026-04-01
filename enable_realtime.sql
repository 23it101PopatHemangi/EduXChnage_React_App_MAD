-- Run this in your Supabase SQL Editor to enable Realtime notifications

-- 1. Ensure the supabase_realtime publication exists
-- (This part is usually safe to run multiple times)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        CREATE PUBLICATION supabase_realtime;
    END IF;
END $$;

-- 2. Add the tables to the publication
-- We use a DO block to ignore "already is a member" errors
DO $$
BEGIN
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
    EXCEPTION
        WHEN duplicate_object THEN NULL;
    END;
    
    BEGIN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
    EXCEPTION
        WHEN duplicate_object THEN NULL;
    END;
END $$;

-- 3. IMPORTANT: Grant access so Realtime can see the data
-- This fixes the issue where RLS blocks the realtime service
GRANT SELECT ON public.messages TO authenticated;
GRANT SELECT ON public.conversations TO authenticated;

-- 4. Help / Verification / Diagnostics
-- Run these if notifications still don't show:

-- A. Check if replication is enabled for the tables
-- SELECT relname, relreplident FROM pg_class WHERE relname IN ('messages', 'conversations');
-- (Should show 'f' or 'd'. If 'n', replication is OFF)

-- B. Check if tables are in the publication
-- SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime';

-- C. Check publication configuration
-- SELECT * FROM pg_publication WHERE pubname = 'supabase_realtime';
