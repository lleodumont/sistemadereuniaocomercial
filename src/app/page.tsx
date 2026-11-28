'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Video,
  Copy,
  Check,
  Calendar,
  Clock,
  TrendingUp,
  DollarSign,
  ShieldAlert,
  Sparkles,
  ArrowRight,
  User,
  Building,
  Zap,
  CheckCircle2,
  ChevronRight,
  BookOpen,
} from 'lucide-react';
import { ScheduledRoom, Framework, Objection } from '@/types/sales';
import { getRooms, getFrameworks, getObjections } from '@/lib/storage';

export default function DashboardPage() {
  const [rooms, setRooms] = useState<ScheduledRoom[]>([]);
  const [frameworks, setFrameworks] = useState<Framework[]>([]);
  const [objections, setObjections] = useState<Objection[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setRooms(getRooms());
      setFrameworks(getFrameworks());
      setObjections(getObjections());
      setIsLoaded(true);
    }, 0);

    const handleStorageChange = () => {
      setRooms(getRooms());
      setFrameworks(getFrameworks());
      setObjections(getObjections());
    };

    window.addEventListener('salesmeet-storage-update', handleStorageChange);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('salesmeet-storage-update', handleStorageChange);
    };
  }, []);

  const formatCurrency = (val?: number) => {
    if (val === undefined || val === null) return 'Sob consulta';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatTime = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };


  const isToday = (isoString: string) => {
    const d = new Date(isoString);
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  const todayRooms = rooms.filter((r) => isToday(r.scheduledAt));
  const upcomingRooms = rooms.filter((r) => !isToday(r.scheduledAt) && new Date(r.scheduledAt) > new Date());

  const totalTodayPipeline = todayRooms.reduce((acc, curr) => acc + (curr.dealValue || 0), 0);

  const getFrameworkName = (id: string) => {
    const fw = frameworks.find((f) => f.id === id);
    return fw ? fw.name : id;
  };

  const handleCopyLeadLink = (roomId: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const leadUrl = `${origin}/room/${roomId}?role=lead`;

    navigator.clipboard.writeText(leadUrl);
    setCopiedId(roomId);
    setTimeout(() => {
      setCopiedId(null);
    }, 2500);
  };

  const getStatusBadge = (status: ScheduledRoom['status']) => {
    switch (status) {
      case 'live':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 animate-pulse">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400"></span>
            Em Andamento
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-800 text-zinc-400 border border-zinc-700">
            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
            Concluída
          </span>
        );
      case 'canceled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-950/40 text-red-400 border border-red-900/40">
            Cancelada
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Clock className="h-3 w-3" />
            Agendada
          </span>
        );
    }
  };

  return (
    <div className="flex-1 bg-gradient-to-b from-zinc-950 via-zinc-900/90 to-zinc-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Closer Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-900/95 to-zinc-850 p-6 sm:p-8 border border-zinc-800 shadow-2xl">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-10 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
                <Sparkles className="h-3.5 w-3.5" />
                Copiloto de IA Ativo & Calibrado
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                Painel do Closer: <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400">Leonardo Dumont</span>
              </h1>
              <p className="text-sm sm:text-base text-zinc-400 max-w-2xl">
                Suas videoconferências contam com transcrição em tempo real, copiloto cognitivo e detecção instantânea de objeções para acelerar o fechamento de contratos de alto valor.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/agendamentos"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 shadow-lg shadow-emerald-950/50 hover:shadow-emerald-900/70 transition-all active:scale-[0.98]"
              >
                <Calendar className="h-4 w-4" />
                <span>Agendar Nova Reunião</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Metric 1 */}
          <div className="rounded-xl bg-zinc-900/70 border border-zinc-800 p-5 shadow-lg backdrop-blur-sm relative overflow-hidden group hover:border-zinc-700 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Reuniões Hoje</span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Calendar className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">
                {isLoaded ? todayRooms.length : '3'}
              </span>
              <span className="text-xs text-emerald-400 font-medium">sessões agendadas</span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              {upcomingRooms.length} reuniões nos próximos dias
            </p>
          </div>

          {/* Metric 2 */}
          <div className="rounded-xl bg-zinc-900/70 border border-zinc-800 p-5 shadow-lg backdrop-blur-sm relative overflow-hidden group hover:border-zinc-700 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Pipeline Hoje</span>
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white">
                {isLoaded ? formatCurrency(totalTodayPipeline) : 'R$ 158.000'}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">Valor em jogo nas chamadas de hoje</p>
          </div>

          {/* Metric 3 */}
          <div className="rounded-xl bg-zinc-900/70 border border-zinc-800 p-5 shadow-lg backdrop-blur-sm relative overflow-hidden group hover:border-zinc-700 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Conversão com IA</span>
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-emerald-400">68.4%</span>
              <span className="text-xs font-semibold text-emerald-500/80 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                +14.2%
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">Superando a média do mercado (32%)</p>
          </div>

          {/* Metric 4 */}
          <div className="rounded-xl bg-zinc-900/70 border border-zinc-800 p-5 shadow-lg backdrop-blur-sm relative overflow-hidden group hover:border-zinc-700 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Top Objeções</span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <ShieldAlert className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-sm font-bold text-white truncate">Preço & Sócio</div>
              <p className="mt-1 text-xs text-zinc-400">
                87% de reversão com perguntas de isolamento
              </p>
            </div>
          </div>
        </div>

        {/* Today's Meetings Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
                <Calendar className="h-5 w-5 text-emerald-400" />
                Reuniões Agendadas para Hoje
              </h2>
              <p className="text-sm text-zinc-400">
                Acesse o ambiente interativo com IA ou forneça o link direto de convidado para o seu prospect.
              </p>
            </div>
            <Link
              href="/agendamentos"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <span>Ver todas as reuniões</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {todayRooms.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/50 p-8 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-400">
                <Calendar className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-white">Nenhuma reunião para hoje</h3>
                <p className="text-sm text-zinc-400 max-w-md mx-auto">
                  Sua agenda está livre hoje ou suas próximas reuniões estão marcadas para os próximos dias.
                </p>
              </div>
              <Link
                href="/agendamentos"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-500 transition-all"
              >
                <Calendar className="h-4 w-4" />
                Agendar Reunião Agora
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {todayRooms.map((room) => {
                const isCopied = copiedId === room.id;
                const fwName = getFrameworkName(room.frameworkId);

                return (
                  <div
                    key={room.id}
                    className="group relative rounded-2xl border border-zinc-800 bg-zinc-900/70 hover:bg-zinc-900 p-5 sm:p-6 transition-all duration-200 hover:border-zinc-700 shadow-xl"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                      {/* Left: Info */}
                      <div className="space-y-3 flex-1 min-w-0">
                        {/* Tags / Badges Header */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          {getStatusBadge(room.status)}
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                            <Zap className="h-3 w-3 text-indigo-400" />
                            {fwName}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-zinc-400 bg-zinc-800/80 px-2.5 py-1 rounded-full border border-zinc-700/60">
                            <Clock className="h-3 w-3 text-zinc-400" />
                            <span>{formatTime(room.scheduledAt)} ({room.durationMinutes} min)</span>
                          </div>
                        </div>

                        {/* Title and Client */}
                        <div>
                          <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors">
                            {room.title}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-400">
                            <div className="flex items-center gap-1.5 text-zinc-200 font-medium">
                              <User className="h-3.5 w-3.5 text-emerald-400" />
                              <span>{room.clientName}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-zinc-300">
                              <Building className="h-3.5 w-3.5 text-zinc-500" />
                              <span>{room.companyName}</span>
                            </div>
                            {room.dealValue && (
                              <div className="flex items-center gap-1 text-emerald-400 font-semibold">
                                <DollarSign className="h-3.5 w-3.5" />
                                <span>{formatCurrency(room.dealValue)}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Notes preview */}
                        {room.notes && (
                          <p className="text-xs text-zinc-400 line-clamp-1 italic bg-zinc-950/40 px-3 py-1.5 rounded-lg border border-zinc-800/50">
                            &quot;{room.notes}&quot;
                          </p>
                        )}
                      </div>

                      {/* Right: Actions */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-zinc-800/80">
                        {/* Copy lead link button */}
                        <button
                          type="button"
                          onClick={() => handleCopyLeadLink(room.id)}
                          className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all active:scale-[0.98] ${
                            isCopied
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-zinc-800/80 text-zinc-300 border-zinc-700 hover:bg-zinc-800 hover:text-white'
                          }`}
                          title="Copiar link de acesso para o convidado/lead"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-4 w-4 text-emerald-400" />
                              <span>Link Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 text-zinc-400" />
                              <span>Copiar Link do Lead</span>
                            </>
                          )}
                        </button>

                        {/* Join as closer button */}
                        <Link
                          href={`/room/${room.id}?role=closer`}
                          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 shadow-md shadow-emerald-950/40 hover:shadow-emerald-900/60 transition-all active:scale-[0.98] border border-emerald-500/30"
                        >
                          <Video className="h-4 w-4" />
                          <span>Entrar como Closer (com IA)</span>
                          <ArrowRight className="h-3.5 w-3.5 ml-0.5 opacity-80" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Frameworks & Objections Quick Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Active Frameworks Card */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Roteiros & Metodologias B2B</h3>
                  <p className="text-xs text-zinc-400">Frameworks pré-calibrados para o copiloto guiar cada etapa</p>
                </div>
              </div>
              <Link
                href="/roteiros"
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1"
              >
                <span>Ver todos</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {frameworks.map((fw) => (
                <div
                  key={fw.id}
                  className="rounded-xl border border-zinc-800/80 bg-zinc-950/50 p-4 space-y-2 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-zinc-200">{fw.name}</span>
                    <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      {fw.stages.length} etapas
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-1">{fw.tagline}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {fw.stages.map((stg) => (
                      <span
                        key={stg.id}
                        className="text-[10px] text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800"
                      >
                        {stg.title.split('.')[0] || stg.title}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Objections Matrix Quick Access */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Matriz de Objeções Pronta</h3>
                  <p className="text-xs text-zinc-400">Gatilhos automáticos e perguntas de reversão recomendadas</p>
                </div>
              </div>
              <Link
                href="/objecoes"
                className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1"
              >
                <span>Ver matriz</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {objections.slice(0, 3).map((obj) => (
                <div
                  key={obj.id}
                  className="rounded-xl border border-zinc-800/80 bg-zinc-950/50 p-4 space-y-2 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-zinc-200 truncate">{obj.title}</span>
                    <span className="text-[10px] text-amber-400/90 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 capitalize">
                      {obj.category}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-1">
                    <strong className="text-zinc-300">Reversão:</strong> &quot;{obj.counterStrategy.question}&quot;
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
