-- Fix get_my_role to be fully robust and granted to authenticated users
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT 
LANGUAGE sql 
SECURITY DEFINER 
SET search_path = public 
STABLE
AS $$
  SELECT role::text FROM public.profiles WHERE id = auth.uid();
$$;

-- Ensure the authenticated role can execute it
GRANT EXECUTE ON FUNCTION public.get_my_role() TO authenticated;

-- Ensure authenticated role has usage on the schema and select on tables
-- (Sometimes migrations miss this compared to dashboard creation)
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clients TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
