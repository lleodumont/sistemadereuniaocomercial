'use client';

import React, { useState, useRef, useEffect } from 'react';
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
  Zap,
  Link as LinkIcon,
  ChevronDown,
  Copy,
  Check,
  Video,
} from 'lucide-react';
import { saveRoom } from '@/lib/storage';
import { ScheduledRoom } from '@/types/sales';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [quickLinkModal, setQuickLinkModal] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (pathname?.startsWith('/room')) {
    return null;
  }

  const handleStartInstantMeeting = () => {
    setDropdownOpen(false);
    const newRoomId = 'sala-' + Math.random().toString(36).substring(2, 8);
    const now = new Date();
    const newRoom: ScheduledRoom = {
      id: newRoomId,
      title: 'Reunião Comercial Instantânea',
      clientName: 'Lead Convidado',
      companyName: 'Negociação em Aberto',
      scheduledAt: now.toISOString(),
      durationMinutes: 45,
      status: 'live',
      frameworkId: 'spin-selling',
      closerName: 'Leonardo Dumont',
      createdAt: now.toISOString(),
    };
    saveRoom(newRoom);

    // Auto-copy lead link to clipboard
    if (typeof window !== 'undefined') {
      const leadUrl = `${window.location.origin}/room/${newRoomId}?role=lead`;
      navigator.clipboard?.writeText(leadUrl);
    }

    // Direct transition to the room
    router.push(`/room/${newRoomId}?role=closer`);
  };

  const handleCreateQuickLink = () => {
    setDropdownOpen(false);
    const newRoomId = 'sala-' + Math.random().toString(36).substring(2, 8);
    const now = new Date();
    const newRoom: ScheduledRoom = {
      id: newRoomId,
      title: 'Reunião Agendada com Lead',
      clientName: 'Lead Convidado',
      companyName: 'Negociação Comercial',
      scheduledAt: now.toISOString(),
      durationMinutes: 45,
      status: 'scheduled',
      frameworkId: 'spin-selling',
      closerName: 'Leonardo Dumont',
      createdAt: now.toISOString(),
    };
    saveRoom(newRoom);
    setQuickLinkModal(newRoomId);
  };

  const handleOpenScheduleModal = () => {
    setDropdownOpen(false);
    if (pathname === '/agendamentos') {
      window.dispatchEvent(new CustomEvent('open-new-meeting-modal'));
    } else {
      router.push('/agendamentos?novo=true');
    }
  };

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

  const getLeadUrl = (roomId: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/room/${roomId}?role=lead`;
  };

  const copyQuickLeadLink = () => {
    if (!quickLinkModal) return;
    navigator.clipboard.writeText(getLeadUrl(quickLinkModal));
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2500);
  };

  return (
    <>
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

            {/* Right Action: Google Meet style Dropdown */}
            <div className="hidden sm:flex items-center gap-3 relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="group inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 shadow-md shadow-emerald-950/40 hover:shadow-emerald-900/60 active:scale-[0.98] transition-all border border-emerald-500/30 cursor-pointer"
              >
                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90 duration-200" />
                <span>Nova Reunião</span>
                <ChevronDown className={`h-3.5 w-3.5 text-emerald-200 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 top-12 w-72 rounded-2xl bg-zinc-900/95 border border-zinc-700/80 shadow-2xl p-2 z-50 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
                  <button
                    type="button"
                    onClick={handleStartInstantMeeting}
                    className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-zinc-800/90 text-left transition-colors group cursor-pointer"
                  >
                    <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0 mt-0.5">
                      <Zap className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block group-hover:text-emerald-300">
                        Iniciar Reunião Agora
                      </span>
                      <span className="text-[11px] text-zinc-400 leading-tight block mt-0.5">
                        Cria a sala e entra imediatamente com a IA ativa (link do lead copiado).
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={handleCreateQuickLink}
                    className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-zinc-800/90 text-left transition-colors group cursor-pointer"
                  >
                    <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shrink-0 mt-0.5">
                      <LinkIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block group-hover:text-indigo-300">
                        Criar Link para Enviar
                      </span>
                      <span className="text-[11px] text-zinc-400 leading-tight block mt-0.5">
                        Gera um link rápido para você enviar no WhatsApp agora.
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenScheduleModal}
                    className="w-full flex items-start gap-3 p-2.5 rounded-xl hover:bg-zinc-800/90 text-left transition-colors group cursor-pointer border-t border-zinc-800 mt-1 pt-2"
                  >
                    <div className="p-2 rounded-lg bg-teal-500/20 text-teal-400 border border-teal-500/30 shrink-0 mt-0.5">
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block group-hover:text-teal-300">
                        Programar Reunião
                      </span>
                      <span className="text-[11px] text-zinc-400 leading-tight block mt-0.5">
                        Definir nome do lead, empresa, data/hora e roteiro consultivo.
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile hamburger menu */}
            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={handleStartInstantMeeting}
                className="p-2 rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 cursor-pointer"
                title="Iniciar Reunião Agora"
              >
                <Zap className="h-5 w-5" />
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
          <div className="md:hidden border-b border-zinc-800 bg-zinc-950 px-4 pt-2 pb-4 space-y-2">
            <div className="p-2 bg-zinc-900 rounded-xl space-y-1.5 border border-zinc-800">
              <button
                type="button"
                onClick={handleStartInstantMeeting}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-600 text-white font-semibold text-xs"
              >
                <Zap className="h-4 w-4" />
                <span>Iniciar Reunião Agora</span>
              </button>
              <button
                type="button"
                onClick={handleOpenScheduleModal}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800 text-zinc-200 text-xs font-medium"
              >
                <Calendar className="h-4 w-4" />
                <span>Programar Reunião</span>
              </button>
            </div>

            {navLinks.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-base font-medium transition-colors ${
                    active
                      ? 'bg-zinc-800 text-white font-semibold'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? 'text-emerald-400' : 'text-zinc-500'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        )}
      </header>

      {/* QUICK LINK POPUP MODAL */}
      {quickLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl bg-zinc-900 border border-zinc-700/80 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                  <LinkIcon className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-white">Link da Reunião Criado!</h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickLinkModal(null)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-zinc-300">
              Copie o link abaixo e envie para o seu lead (ele entrará no vídeo limpo). Quando for o horário, você entra como Closer com a IA.
            </p>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase text-zinc-400">Link que o Lead deve abrir:</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={getLeadUrl(quickLinkModal)}
                  className="flex-1 bg-zinc-950 text-emerald-400 font-mono text-xs px-3 py-2.5 rounded-xl border border-zinc-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={copyQuickLeadLink}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-md shrink-0"
                >
                  {linkCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{linkCopied ? 'Copiado!' : 'Copiar'}</span>
                </button>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setQuickLinkModal(null)}
                className="px-3 py-2 rounded-xl text-xs text-zinc-400 hover:text-white"
              >
                Fechar
              </button>
              <button
                type="button"
                onClick={() => router.push(`/room/${quickLinkModal}?role=closer`)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow"
              >
                <Video className="h-4 w-4" />
                <span>Entrar na Sala como Closer</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
