'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sparkles,
  LayoutDashboard,
  Calendar,
  BookOpen,
  ShieldAlert,
  Plus,
  Menu,
  X,
} from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNovaReuniaoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (pathname === '/agendamentos') {
      window.dispatchEvent(new CustomEvent('open-new-meeting-modal'));
    } else {
      router.push('/agendamentos?novo=true');
    }
    setMobileMenuOpen(false);
  };

  if (pathname?.startsWith('/room')) {
    return null;
  }

  const navLinks = [
    {
      name: 'Dashboard',
      href: '/',
      icon: LayoutDashboard,
    },
    {
      name: 'Agendamentos',
      href: '/agendamentos',
      icon: Calendar,
    },
    {
      name: 'Roteiros de Vendas',
      href: '/roteiros',
      icon: BookOpen,
    },
    {
      name: 'Matriz de Objeções',
      href: '/objecoes',
      icon: ShieldAlert,
    },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  if (pathname?.startsWith('/room')) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href="/" className="group flex items-center gap-2.5">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-indigo-600 shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/35 transition-all">
                <Sparkles className="h-5 w-5 text-white animate-pulse" />
                <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-zinc-950" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                  SalesMeet <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-indigo-400 font-extrabold">AI</span>
                </span>
                <span className="text-[10px] font-medium tracking-wide uppercase text-zinc-400 -mt-1">
                  Copiloto para Closers B2B
                </span>
              </div>
            </Link>

            {/* Status indicator */}
            <div className="hidden lg:flex items-center gap-2 ml-6 px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs text-zinc-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-zinc-400 font-mono text-[11px]">IA Assistente:</span>
              <span className="text-emerald-400 font-medium text-[11px]">Pronta</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-zinc-800/90 text-white shadow-inner shadow-zinc-700/30 border border-zinc-700/60'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/70'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      active ? 'text-emerald-400' : 'text-zinc-500 group-hover:text-zinc-300'
                    }`}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action buttons */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              type="button"
              onClick={handleNovaReuniaoClick}
              className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-950/40 hover:shadow-emerald-900/60 active:scale-[0.98] transition-all border border-emerald-500/30 cursor-pointer"
            >
              <Plus className="h-4 w-4 transition-transform group-hover:rotate-90 duration-200" />
              <span>Nova Reunião</span>
            </button>
          </div>

          {/* Mobile hamburger menu */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={handleNovaReuniaoClick}
              className="p-2 rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 cursor-pointer"
              title="Nova Reunião"
            >
              <Plus className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 border border-zinc-800 focus:outline-none"
              aria-label="Abrir Menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-zinc-800 bg-zinc-950 px-4 pt-2 pb-4 space-y-1">
          {navLinks.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-zinc-800 text-white border border-zinc-700/60'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-emerald-400' : 'text-zinc-500'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
          <div className="pt-2">
            <Link
              href="/agendamentos"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-lg text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-500 shadow-md transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>Agendar Nova Reunião</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
