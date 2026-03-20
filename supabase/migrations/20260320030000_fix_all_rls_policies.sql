-- Fix RLS policies for clients table
DROP POLICY IF EXISTS "Admins can manage all clients" ON public.clients;

CREATE POLICY "Admins can manage all clients" 
ON public.clients FOR ALL 
USING (public.get_my_role() = 'admin');

-- Fix RLS policies for access_logs table
DROP POLICY IF EXISTS "Admins can view all access logs" ON public.access_logs;

CREATE POLICY "Admins can view all access logs" 
ON public.access_logs FOR SELECT 
USING (public.get_my_role() = 'admin');
