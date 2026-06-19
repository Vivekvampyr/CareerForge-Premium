import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  FileText,
  Video,
  Code2,
  History,
  Settings,
  Sun,
  Moon,
  Menu,
  X,
  Sparkles,
  User,
  LogOut,
} from 'lucide-react';

export default function Layout({ children }) {
  const { settings, setSettings, addToast } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Hide general shell when browser printing (Resume Builder export)
  const isPrintMode = window.matchMedia('print').matches;

  const toggleTheme = () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    setSettings((prev) => ({ ...prev, theme: nextTheme }));
    addToast(`Switched to ${nextTheme === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Resume Builder', path: '/resume-builder', icon: FileText },
    { name: 'Mock Interview', path: '/mock-interview', icon: Video },
    { name: 'Code Arena', path: '/code-editor', icon: Code2 },
    { name: 'History', path: '/history', icon: History },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-950 text-slate-800 dark:text-dark-100 flex flex-col md:flex-row relative">
      {/* Dynamic Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] rounded-full bg-brand-500/10 dark:bg-brand-500/5 glow-orb z-0" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 glow-orb z-0" />

      {/* SIDEBAR FOR DESKTOP (Hidden on print) */}
      <aside className="no-print hidden md:flex flex-col w-64 glass dark:glass-dark border-r border-slate-200/50 dark:border-dark-850/50 h-screen sticky top-0 shrink-0 z-20">
        {/* Brand Header */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-200/40 dark:border-dark-850/40">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-brand-600 to-brand-400 dark:from-brand-400 dark:to-brand-300 bg-clip-text text-transparent">
              CareerForge
            </span>
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-dark-500">
              Premium Plus
            </div>
          </div>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                      : 'text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-850/60 hover:text-slate-900 dark:hover:text-dark-200'
                  }`
                }
              >
                <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                {link.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-slate-200/40 dark:border-dark-850/40 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-brand-100 dark:bg-dark-800 border border-brand-200 dark:border-dark-700 flex items-center justify-center text-brand-600 dark:text-brand-400 font-semibold uppercase">
              {settings.userName ? settings.userName.charAt(0) : 'U'}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate text-slate-800 dark:text-dark-200">
                {settings.userName || 'Guest Developer'}
              </div>
              <div className="text-[10px] text-slate-400 dark:text-dark-500 truncate">
                {settings.targetJob || 'Software Architect'}
              </div>
            </div>
          </div>

          <div className="flex gap-2 w-full pt-1">
            <button
              onClick={toggleTheme}
              className="flex-1 py-2 rounded-xl flex items-center justify-center border border-slate-200 dark:border-dark-800 hover:bg-slate-100 dark:hover:bg-dark-850 text-slate-500 dark:text-dark-400 transition-colors"
              title="Toggle theme"
            >
              {settings.theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/settings"
              className="flex-1 py-2 rounded-xl flex items-center justify-center border border-slate-200 dark:border-dark-800 hover:bg-slate-100 dark:hover:bg-dark-850 text-slate-500 dark:text-dark-400 transition-colors"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER & DRAWER (Hidden on print) */}
      <header className="no-print flex md:hidden items-center justify-between p-4 border-b border-slate-200/50 dark:border-dark-850/50 bg-white dark:bg-dark-950 sticky top-0 z-30 w-full shrink-0">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-bold text-base bg-gradient-to-r from-brand-600 to-brand-400 dark:from-brand-400 dark:to-brand-300 bg-clip-text text-transparent">
            CareerForge
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-slate-200 dark:border-dark-800 text-slate-500 dark:text-dark-400"
          >
            {settings.theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg border border-slate-200 dark:border-dark-800 text-slate-500 dark:text-dark-400"
          >
            {mobileMenuOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
          </button>
        </div>
      </header>

      {/* Mobile menu drop-down overlay */}
      {mobileMenuOpen && (
        <div className="no-print md:hidden fixed inset-0 top-[61px] bg-slate-950/40 backdrop-blur-sm z-30 flex flex-col justify-start">
          <div className="bg-white dark:bg-dark-900 border-b border-slate-200 dark:border-dark-800 p-6 space-y-3">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold ${
                      isActive
                        ? 'bg-brand-600 text-white'
                        : 'text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-850'
                    }`
                  }
                >
                  <Icon className="w-4.5 h-4.5" />
                  {link.name}
                </NavLink>
              );
            })}
          </div>
        </div>
      )}

      {/* MAIN CONTAINER CONTENT */}
      <main className="flex-1 w-full relative z-10 flex flex-col overflow-x-hidden min-h-screen">
        <div className="flex-1 p-4 md:p-8 w-full max-w-7xl mx-auto flex flex-col">
          {children}
        </div>
      </main>
    </div>
  );
}
