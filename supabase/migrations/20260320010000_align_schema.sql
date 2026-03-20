-- Migration: Align clients table with Edge Function expectations
-- Adds access_key, google_sheet_id, workspace_filter columns

-- Add access_key column (unique per client, used for URL-based access)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'clients' AND column_name = 'access_key'
  ) THEN
    ALTER TABLE public.clients ADD COLUMN access_key TEXT UNIQUE;
  END IF;
END $$;

-- Add google_sheet_id column
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'clients' AND column_name = 'google_sheet_id'
  ) THEN
    ALTER TABLE public.clients ADD COLUMN google_sheet_id TEXT;
  END IF;
END $$;

-- Add workspace_filter column
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'clients' AND column_name = 'workspace_filter'
  ) THEN
    ALTER TABLE public.clients ADD COLUMN workspace_filter TEXT;
  END IF;
END $$;

-- If spreadsheet_id exists and google_sheet_id was just added, copy data over
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' AND table_name = 'clients' AND column_name = 'spreadsheet_id'
  ) THEN
    UPDATE public.clients SET google_sheet_id = spreadsheet_id WHERE google_sheet_id IS NULL AND spreadsheet_id IS NOT NULL;
  END IF;
END $$;
