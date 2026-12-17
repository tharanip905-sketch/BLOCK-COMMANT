import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Menu, X, PenSquare, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/explore', label: 'Explore' },
    { to: '/categories', label: 'Categories' },
    { to: '/trending', label: 'Trending' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' }
  ];

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of BlogSphere', 'info');
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080F20]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#FF805F] to-[#FF513F] shadow-[0_0_24px_rgba(255,81,63,0.5)]">
            <span className="h-3.5 w-3.5 rounded-full border-2 border-white/90" />
          </span>
          <span>
            Blog<span className="text-[#FF805F]">Sphere</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-[#AAB2C0] hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/search"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-[#AAB2C0] transition hover:border-[#FF513F]/50 hover:text-white"
            aria-label="Search stories"
          >
            <Search className="h-4 w-4" />
          </Link>

          {!user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-[#AAB2C0] transition hover:text-white"
              >
                Login
              </Link>
              <Link to="/register" className="btn-coral px-5 py-2 text-sm">
                Get Started
              </Link>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/create-blog" className="btn-glass px-4 py-2 text-xs">
                <PenSquare className="h-3.5 w-3.5 text-[#FF805F]" /> Write
              </Link>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FF513F]/45 bg-[#FF513F]/15 px-3.5 py-2 text-xs font-semibold text-[#ffb09c] transition hover:bg-[#FF513F]/25"
                >
                  <Shield className="h-3.5 w-3.5" /> Admin
                </Link>
              )}
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 py-1 pl-1.5 pr-3 text-sm font-semibold hover:border-[#FF805F]/50"
              >
                <img
                  src={user.profileImage || '/covers/avatar-marcus.svg'}
                  alt={user.username}
                  className="h-7 w-7 rounded-full object-cover"
                />
                <span>{user.username}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-[#AAB2C0] transition hover:border-[#FF513F]/50 hover:text-white"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-white/10 lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#080F20]/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#F5F5F5] hover:bg-white/10"
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              {!user ? (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-glass flex-1 py-2 text-sm">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-coral flex-1 py-2 text-sm">
                    Get Started
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="btn-glass flex-1 py-2 text-sm">
                    Dashboard
                  </Link>
                  <Link to="/create-blog" onClick={() => setMobileOpen(false)} className="btn-coral flex-1 py-2 text-sm">
                    Write
                  </Link>
                  <button type="button" onClick={handleLogout} className="btn-glass w-full py-2 text-sm">
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
