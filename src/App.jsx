import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from './lib/supabase';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';

function ProtectedRoute({ children, requiredRole }) {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);

        if (currentSession?.user) {
          const { data: role } = await supabase.rpc('get_my_role');
          setRole(role || 'client');
        }
      } catch (e) {
        // ignore lock abort errors
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (!newSession) {
        setRole(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to={requiredRole === 'admin' ? '/admin/login' : '/login'} replace />;
  }

  if (requiredRole === 'admin' && role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  // Admin trying to access client dashboard without a key → send to admin area
  // With ?key=xxx the admin can preview a client's dashboard
  if (requiredRole === 'client' && role === 'admin') {
    const params = new URLSearchParams(location.search);
    if (!params.get('key')) {
      return <Navigate to="/admin" replace />;
    }
  }

  return children;
}

function AppContent() {
  const navigate = useNavigate();

  // Listen for auth state changes for login/logout redirects
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        // Don't redirect if on admin login page
        if (window.location.pathname.startsWith('/admin')) {
          navigate('/admin/login');
        } else {
          navigate('/login');
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginGuard><Login /></LoginGuard>} />
      <Route path="/admin/login" element={<LoginGuard adminRoute><AdminLogin /></LoginGuard>} />

      {/* Protected Client Route */}
      <Route path="/dashboard" element={
        <ProtectedRoute requiredRole="client">
          <Dashboard />
        </ProtectedRoute>
      } />

      {/* Protected Admin Route */}
      <Route path="/admin" element={
        <ProtectedRoute requiredRole="admin">
          <AdminDashboard />
        </ProtectedRoute>
      } />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function LoginGuard({ children, adminRoute = false }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const check = async () => {
      try {
        const { data: { session: s } } = await supabase.auth.getSession();
        setSession(s);
        if (s?.user) {
          const { data: role } = await supabase.rpc('get_my_role');
          setRole(role || 'client');
        }
      } catch (e) {
        // ignore lock abort errors
      } finally {
        setLoading(false);
      }
    };
    check();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // If already logged in, redirect to appropriate page
  if (session) {
    if (role === 'admin') return <Navigate to="/admin" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[var(--bg-main)]">
        <AppContent />
      </div>
    </BrowserRouter>
  );
}

export default App;
