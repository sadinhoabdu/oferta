import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './lib/supabase';
import Layout from './components/Layout';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './components/Dashboard';
import QuoteCreator from './components/QuoteCreator';
import QuotesList from './components/QuotesList';
import AdminPanel from './components/AdminPanel';
import ProductManager from './components/ProductManager';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [bypassAuth, setBypassAuth] = useState(true);

  useEffect(() => {
    if (bypassAuth) {
      const mockUser = {
        id: 'demo-user-123',
        email: 'demo@ofertasystem.com',
        user_metadata: {
          full_name: 'Demo User',
          username: 'demo',
          is_admin: true,
          user_type: 'installer'
        }
      };
      setUser(mockUser);
      setIsAdmin(true);
      setLoading(false);
      return;
    }
    
    // Only try Supabase if not in bypass mode
    try {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null);
        setIsAdmin(session?.user?.user_metadata?.is_admin ?? false);
        setLoading(false);
      }).catch(() => {
        // If Supabase fails, fall back to demo mode
        setBypassAuth(true);
        const mockUser = {
          id: 'demo-user-123',
          email: 'demo@ofertasystem.com',
          user_metadata: {
            full_name: 'Demo User',
            username: 'demo',
            is_admin: true,
            user_type: 'installer'
          }
        };
        setUser(mockUser);
        setIsAdmin(true);
        setLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        setUser(session?.user ?? null);
        setIsAdmin(session?.user?.user_metadata?.is_admin ?? false);
        setLoading(false);
      });

      return () => subscription.unsubscribe();
    } catch (error) {
      // If Supabase connection fails, use demo mode
      setBypassAuth(true);
      const mockUser = {
        id: 'demo-user-123',
        email: 'demo@ofertasystem.com',
        user_metadata: {
          full_name: 'Demo User',
          username: 'demo',
          is_admin: true,
          user_type: 'installer'
        }
      };
      setUser(mockUser);
      setIsAdmin(true);
      setLoading(false);
    }
  }, [bypassAuth]);

  const handleLogin = () => {
    // Login handled by auth state change
  };

  const handleRegister = () => {
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Po ngarkohet...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        {!user && !bypassAuth ? (
          <>
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="/register" element={<Register onRegister={handleRegister} />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </>
        ) : (
          <>
            <Route path="/login" element={<Navigate to="/dashboard" />} />
            <Route path="/register" element={<Navigate to="/dashboard" />} />
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/dashboard" element={
              <Layout user={user} isAdmin={isAdmin} bypassAuth={bypassAuth}>
                <Dashboard />
              </Layout>
            } />
            <Route path="/quotes/new" element={
              <Layout user={user} isAdmin={isAdmin} bypassAuth={bypassAuth}>
                <QuoteCreator currentUser={user} />
              </Layout>
            } />
            <Route path="/quotes" element={
              <Layout user={user} isAdmin={isAdmin} bypassAuth={bypassAuth}>
                <QuotesList />
              </Layout>
            } />
            <Route path="/products" element={
              <Layout user={user} isAdmin={isAdmin} bypassAuth={bypassAuth}>
                <ProductManager />
              </Layout>
            } />
            <Route path="/admin" element={
              <Layout user={user} isAdmin={isAdmin} bypassAuth={bypassAuth}>
                <>
                  <AdminPanel />
                  <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h3 className="text-lg font-medium text-yellow-800 mb-2">Demo Mode</h3>
                    <p className="text-yellow-700 mb-4">
                      Aktualisht jeni në modalitetin demo. Për të aktivizuar autentifikimin e vërtetë dhe bazën e të dhënave:
                    </p>
                    <button 
                      onClick={() => setBypassAuth(false)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Aktivizo Autentifikimin
                    </button>
                  </div>
                </>
              </Layout>
            } />
          </>
        )}
      </Routes>
    </Router>
  );
}

export default App;