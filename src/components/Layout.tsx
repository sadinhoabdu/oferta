import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Package, FileText, Users, Home } from 'lucide-react';
import { signOut } from '../lib/supabase';

interface LayoutProps {
  children: React.ReactNode;
  user?: any;
  isAdmin?: boolean;
  bypassAuth?: boolean;
}

export default function Layout({ children, user, isAdmin, bypassAuth }: LayoutProps) {
  const location = useLocation();

  const handleSignOut = async () => {
    if (bypassAuth) {
      window.location.reload();
    } else {
      await signOut();
      window.location.href = '/';
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gray-50">
      {user && (
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-8">
                <Link to="/" className="flex items-center space-x-2">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <span className="text-xl font-bold text-gray-900">OfertaSystem</span>
                </Link>
                
                <nav className="hidden md:flex space-x-6">
                  <Link
                    to="/dashboard"
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive('/dashboard') 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <Home className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                  
                  <Link
                    to="/quotes"
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive('/quotes') 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <FileText className="h-4 w-4" />
                    <span>Ofertat</span>
                  </Link>

                  <Link
                    to="/products"
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive('/products') 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <Package className="h-4 w-4" />
                    <span>Produktet</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive('/admin') 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                    >
                      <Users className="h-4 w-4" />
                      <span>Admin Panel</span>
                    </Link>
                  )}
                </nav>
              </div>

              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-700">Mirë se vini, {user.user_metadata?.full_name || user.email}</span>
                {bypassAuth && (
                  <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                    Demo Mode
                  </span>
                )}
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{bypassAuth ? 'Restart' : 'Dil'}</span>
                </button>
              </div>
            </div>
          </div>
        </header>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}