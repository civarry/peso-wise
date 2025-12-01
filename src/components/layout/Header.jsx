import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DollarSign, RefreshCw, User, LogOut, Settings as SettingsIcon, MessageSquare, History, Home, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRates } from '../../context/RatesContext';

export default function Header() {
  const { user, signOut } = useAuth();
  const { loading, refresh } = useRates();
  const location = useLocation();
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const navLinks = [
    { to: '/', label: 'Dashboard', icon: Home },
    { to: '/chat', label: 'Chat', icon: MessageSquare },
    { to: '/history', label: 'History', icon: History },
    { to: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <div className="glass border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold">PesoWise</h1>
                <p className="text-xs text-gray-400 mono hidden sm:block">TWD → PHP Optimizer</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      isActive(link.to)
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                onClick={refresh}
                disabled={loading}
                className="p-2 rounded-lg glass hover:bg-white/10 transition-colors hidden sm:flex"
                title="Refresh rates"
              >
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="md:hidden p-2 rounded-lg glass hover:bg-white/10 transition-colors"
              >
                {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>

              {user ? (
                <div className="relative group hidden md:block">
                  <button className="p-2 rounded-lg glass hover:bg-white/10 transition-colors">
                    <User className="w-5 h-5" />
                  </button>

                  <div className="absolute right-0 mt-2 w-48 glass rounded-lg border border-white/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                    <div className="p-3 border-b border-white/10">
                      <p className="text-sm font-semibold truncate">{user.email}</p>
                    </div>
                    <div className="p-2">
                      <Link
                        to="/settings"
                        className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-white/10 rounded transition-colors"
                      >
                        <SettingsIcon className="w-4 h-4" />
                        Settings
                      </Link>
                      <button
                        onClick={signOut}
                        className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-white/10 rounded transition-colors w-full text-left text-red-400"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <Link to="/login" className="hidden md:block">
                  <button className="bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition-opacity">
                    Login
                  </button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {showMobileMenu && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={() => setShowMobileMenu(false)}>
          <div
            className="absolute right-0 top-0 h-full w-64 glass border-l border-white/10 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-lg">Menu</h2>
              <button onClick={() => setShowMobileMenu(false)} className="p-2 hover:bg-white/10 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="space-y-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setShowMobileMenu(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive(link.to)
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'text-gray-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {user ? (
              <div className="mt-6 pt-6 border-t border-white/10">
                <div className="px-4 py-2 text-sm text-gray-400 mb-2">
                  {user.email}
                </div>
                <button
                  onClick={() => {
                    signOut();
                    setShowMobileMenu(false);
                  }}
                  className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-white/10 rounded-lg transition-colors w-full text-left text-red-400"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="mt-6 pt-6 border-t border-white/10">
                <Link
                  to="/login"
                  onClick={() => setShowMobileMenu(false)}
                  className="block"
                >
                  <button className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 font-semibold px-4 py-3 rounded-lg hover:opacity-90 transition-opacity">
                    Login
                  </button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
