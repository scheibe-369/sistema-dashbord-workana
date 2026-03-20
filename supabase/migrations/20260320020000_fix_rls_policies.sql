-- Fix: Create a SECURITY DEFINER function to get the current user's role
-- This bypasses RLS, which is needed because the RLS policies on profiles
-- have circular references that can block reads.

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
  SELECT role::text FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Also fix the RLS policies to avoid recursive issues
-- Drop the problematic admin policy and recreate it properly
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- Recreate using the SECURITY DEFINER function instead of a sub-query
CREATE POLICY "Admins can view all profiles" 
ON public.profiles FOR SELECT 
USING (
  public.get_my_role() = 'admin'
);
