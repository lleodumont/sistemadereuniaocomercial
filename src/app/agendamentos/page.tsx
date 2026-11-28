'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  Plus,
  Video,
  Copy,
  Check,
  Search,
  DollarSign,
  User,
  Building,
  Mail,
  Zap,
  MessageCircle,
  Share2,
  Trash2,
  X,
  CheckCircle2,
  Play,
  Download,
  FileText,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { ScheduledRoom, Framework } from '@/types/sales';
import { getRooms, saveRoom, deleteRoom, updateRoom, getFrameworks } from '@/lib/storage';

export default function AgendamentosPage() {
  const [rooms, setRooms] = useState<ScheduledRoom[]>([]);
  const [frameworks, setFrameworks] = useState<Framework[]>([]);
  const [filterTab, setFilterTab] = useState<'all' | 'today' | 'upcoming' | 'completed'>('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inviteModalRoom, setInviteModalRoom] = useState<ScheduledRoom | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [selectedRecordingRoom, setSelectedRecordingRoom] = useState<ScheduledRoom | null>(null);
  const [recordingTab, setRecordingTab] = useState<'video' | 'transcript'>('video');

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formClientName, setFormClientName] = useState('');
  const [formCompanyName, setFormCompanyName] = useState('');
  const [formClientEmail, setFormClientEmail] = useState('');
  const [formDealValue, setFormDealValue] = useState<string>('');
  const [formDate, setFormDate] = useState('');
  const [formTime, setFormTime] = useState('');
  const [formDuration, setFormDuration] = useState('45');
  const [formFrameworkId, setFormFrameworkId] = useState('spin-selling');
  const [formNotes, setFormNotes] = useState('');

  const handleOpenModal = () => {
    const now = new Date();
    now.setHours(now.getHours() + 1, 0, 0, 0);
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:00`;
    setFormDate(dateStr);
    setFormTime(timeStr);
    setIsModalOpen(true);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      const loadedRooms = getRooms();
      const loadedFrameworks = getFrameworks();
      setRooms(loadedRooms);
      setFrameworks(loadedFrameworks);

      if (loadedFrameworks.length > 0) {
        setFormFrameworkId(loadedFrameworks[0].id);
      }
    }, 0);

    const handleStorageChange = () => {
      setRooms(getRooms());
      setFrameworks(getFrameworks());
    };

    const handleOpenModalEvent = () => {
      handleOpenModal();
    };

    window.addEventListener('salesmeet-storage-update', handleStorageChange);
    window.addEventListener('open-new-meeting-modal', handleOpenModalEvent);

    if (typeof window !== 'undefined' && window.location.search.includes('novo=true')) {
      handleOpenModal();
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener('salesmeet-storage-update', handleStorageChange);
      window.removeEventListener('open-new-meeting-modal', handleOpenModalEvent);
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

  const isToday = (isoString: string) => {
    const d = new Date(isoString);
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  };

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const roomDate = new Date(room.scheduledAt);
      const now = new Date();

      // Tab filter
      if (filterTab === 'today') {
        if (!isToday(room.scheduledAt)) return false;
      } else if (filterTab === 'upcoming') {
        if (roomDate <= now || room.status === 'completed' || room.status === 'canceled') return false;
      } else if (filterTab === 'completed') {
        if (room.status !== 'completed') return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = room.title.toLowerCase().includes(q);
        const matchesClient = room.clientName.toLowerCase().includes(q);
        const matchesCompany = room.companyName.toLowerCase().includes(q);
        const matchesEmail = room.clientEmail?.toLowerCase().includes(q);
        return matchesTitle || matchesClient || matchesCompany || matchesEmail;
      }

      return true;
    });
  }, [rooms, filterTab, searchQuery]);

  const handleCopyLeadLink = (roomId: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const leadUrl = `${origin}/room/${roomId}?role=lead`;

    navigator.clipboard.writeText(leadUrl);
    setCopiedId(roomId);
    setTimeout(() => {
      setCopiedId(null);
    }, 2500);
  };

  const getLeadUrl = (roomId: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/room/${roomId}?role=lead`;
  };

  const generateInviteMessage = (room: ScheduledRoom) => {
    const d = new Date(room.scheduledAt);
    const dateFormatted = d.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    const timeFormatted = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const leadUrl = getLeadUrl(room.id);

    return `Olá, ${room.clientName.split(' ')[0]}! 👋

Confirmando nossa reunião estratégica da *${room.companyName}*:
🗓 *Data:* ${dateFormatted}
⏰ *Horário:* ${timeFormatted} (Duração: ${room.durationMinutes} min)
🎯 *Pauta:* ${room.title}

🔗 *Link de acesso direto à sala de videoconferência:*
${leadUrl}

Não é necessário instalar nenhum aplicativo; basta clicar no link acima pelo seu computador ou celular.

Nos vemos em breve!
Abraços,
*Leonardo Dumont* | Argos AI - Grupo Dumont`;
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formTitle || !formClientName || !formCompanyName || !formDate || !formTime) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const scheduledDateTime = new Date(`${formDate}T${formTime}:00`);

    const newRoom: ScheduledRoom = {
      id: `sala-${Date.now()}`,
      title: formTitle.trim(),
      clientName: formClientName.trim(),
      companyName: formCompanyName.trim(),
      clientEmail: formClientEmail.trim() || undefined,
      dealValue: formDealValue ? parseFloat(formDealValue.replace(/\D/g, '')) : undefined,
      scheduledAt: scheduledDateTime.toISOString(),
      durationMinutes: parseInt(formDuration, 10) || 45,
      status: 'scheduled',
      frameworkId: formFrameworkId,
      closerName: 'Leonardo Dumont',
      notes: formNotes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    saveRoom(newRoom);
    setIsModalOpen(false);

    // Reset fields
    setFormTitle('');
    setFormClientName('');
    setFormCompanyName('');
    setFormClientEmail('');
    setFormDealValue('');
    setFormNotes('');
  };

  const handleDeleteRoom = (id: string, name: string) => {
    if (confirm(`Deseja realmente excluir o agendamento de "${name}"?`)) {
      deleteRoom(id);
    }
  };

  const handleToggleStatus = (room: ScheduledRoom) => {
    const nextStatus = room.status === 'completed' ? 'scheduled' : 'completed';
    updateRoom(room.id, { status: nextStatus });
  };

  const getFrameworkName = (id: string) => {
    const fw = frameworks.find((f) => f.id === id);
    return fw ? fw.name : id;
  };

  return (
    <div className="flex-1 bg-gradient-to-b from-zinc-950 via-zinc-900/90 to-zinc-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Gestão de Agenda
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              Agendamentos & Reuniões de Vendas
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Gerencie suas reuniões, prepare seus roteiros com antecedência e envie convites rápidos com 1 clique.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenModal}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 shadow-lg shadow-emerald-950/40 active:scale-[0.98] transition-all border border-emerald-500/30"
          >
            <Plus className="h-4 w-4" />
            <span>Agendar Nova Reunião</span>
          </button>
        </div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800">
          {/* Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              type="button"
              onClick={() => setFilterTab('today')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                filterTab === 'today'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              Hoje ({rooms.filter((r) => isToday(r.scheduledAt)).length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('upcoming')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                filterTab === 'upcoming'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              Próximas
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('completed')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                filterTab === 'completed'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              Concluídas
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                filterTab === 'all'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              Todas ({rooms.length})
            </button>
          </div>

          {/* Search Input */}
          <div className="relative min-w-[260px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Buscar por lead, empresa ou pauta..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-950/80 border border-zinc-800 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/60 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Meeting Cards List */}
        <div className="space-y-4">
          {filteredRooms.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-12 text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/80 text-zinc-400">
                <Calendar className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-white">Nenhuma reunião encontrada</h3>
                <p className="text-sm text-zinc-400 max-w-sm mx-auto">
                  {searchQuery
                    ? 'Nenhum resultado corresponde à sua busca atual.'
                    : 'Não há agendamentos nesta categoria no momento.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenModal}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-all"
              >
                <Plus className="h-4 w-4" />
                Agendar Reunião
              </button>
            </div>
          ) : (
            filteredRooms.map((room) => {
              const isCopied = copiedId === room.id;
              const dateObj = new Date(room.scheduledAt);
              const fwName = getFrameworkName(room.frameworkId);

              return (
                <div
                  key={room.id}
                  className={`group rounded-2xl border transition-all duration-200 p-5 sm:p-6 shadow-xl ${
                    room.status === 'completed'
                      ? 'border-zinc-800/60 bg-zinc-900/30 opacity-75'
                      : 'border-zinc-800 bg-zinc-900/70 hover:bg-zinc-900 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    {/* Date / Time Column & Main Info */}
                    <div className="flex flex-col sm:flex-row sm:items-start gap-5 flex-1 min-w-0">
                      {/* Date Badge */}
                      <div className="flex sm:flex-col items-center justify-center px-4 py-3 rounded-xl bg-zinc-950/80 border border-zinc-800 text-center min-w-[90px] shrink-0 gap-1 sm:gap-0">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                          {dateObj.toLocaleDateString('pt-BR', { month: 'short' })}
                        </span>
                        <span className="text-2xl font-black text-white">
                          {dateObj.toLocaleDateString('pt-BR', { day: '2-digit' })}
                        </span>
                        <span className="text-xs text-zinc-400 font-mono">
                          {dateObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Content details */}
                      <div className="space-y-2.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {room.status === 'completed' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-400 border border-zinc-700">
                              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                              Concluída
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <Clock className="h-3 w-3" />
                              {room.durationMinutes} min
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                            <Zap className="h-3 w-3 text-indigo-400" />
                            {fwName}
                          </span>

                          {room.dealValue && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950/40 text-emerald-300 border border-emerald-800/40">
                              <DollarSign className="h-3 w-3" />
                              {formatCurrency(room.dealValue)}
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors">
                            {room.title}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-zinc-400">
                            <span className="flex items-center gap-1 text-zinc-200 font-semibold">
                              <User className="h-3.5 w-3.5 text-emerald-400" />
                              {room.clientName}
                            </span>
                            <span className="flex items-center gap-1 text-zinc-300">
                              <Building className="h-3.5 w-3.5 text-zinc-500" />
                              {room.companyName}
                            </span>
                            {room.clientEmail && (
                              <span className="flex items-center gap-1 text-zinc-400">
                                <Mail className="h-3.5 w-3.5 text-zinc-500" />
                                {room.clientEmail}
                              </span>
                            )}
                          </div>
                        </div>

                        {room.notes && (
                          <p className="text-xs text-zinc-400 italic bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-800/70 max-w-2xl">
                            &quot;{room.notes}&quot;
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions Column */}
                    <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch gap-2.5 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-zinc-800">
                      {/* Invite Button */}
                      <button
                        type="button"
                        onClick={() => {
                          setInviteModalRoom(room);
                          setInviteCopied(false);
                        }}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-all active:scale-[0.98]"
                        title="Gerar convite formatado para WhatsApp ou E-mail"
                      >
                        <Share2 className="h-3.5 w-3.5 text-indigo-400" />
                        <span>Gerar Convite</span>
                      </button>

                      {/* Copy Lead Link */}
                      <button
                        type="button"
                        onClick={() => handleCopyLeadLink(room.id)}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all active:scale-[0.98] ${
                          isCopied
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-zinc-800/80 text-zinc-300 border-zinc-700 hover:bg-zinc-800 hover:text-white'
                        }`}
                        title="Copiar link de acesso para o convidado/lead"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span>Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-zinc-400" />
                            <span>Link Lead</span>
                          </>
                        )}
                      </button>

                      {/* Closer Entrance */}
                      <Link
                        href={`/room/${room.id}?role=closer`}
                        className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 shadow-md transition-all active:scale-[0.98] border border-emerald-500/30"
                      >
                        <Video className="h-4 w-4" />
                        <span>Entrar (IA)</span>
                      </Link>

                      {/* Watch Cloud Recording Button */}
                      {(room.status === 'completed' || room.recordingUrl) && (
                        <button
                          type="button"
                          onClick={() => setSelectedRecordingRoom(room)}
                          className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-950/50 border border-indigo-400/40 transition-all active:scale-[0.98]"
                          title="Assistir gravação de vídeo na nuvem e ver histórico de objeções"
                        >
                          <Play className="h-3.5 w-3.5 fill-current text-white" />
                          <span>Gravação</span>
                        </button>
                      )}

                      {/* Status / Delete drop actions */}
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(room)}
                          className="p-2 rounded-xl text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 transition-colors"
                          title={room.status === 'completed' ? 'Marcar como Agendada' : 'Marcar como Concluída'}
                        >
                          <CheckCircle2
                            className={`h-4 w-4 ${room.status === 'completed' ? 'text-emerald-400' : ''}`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRoom(room.id, room.title)}
                          className="p-2 rounded-xl text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition-colors"
                          title="Excluir agendamento"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* MODAL: Nova Reunião */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl rounded-2xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 shadow-2xl space-y-6 my-8">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-emerald-400" />
                  Agendar Nova Reunião Comercial
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Preencha os dados da negociação para preparar a sala e o copiloto
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateRoom} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1">
                  Título da Reunião *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Apresentação da Solução & Diagnóstico Estratégico"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Client & Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1">
                    Nome do Lead / Decisor *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Carlos Mendes"
                    value={formClientName}
                    onChange={(e) => setFormClientName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1">
                    Nome da Empresa *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: TechCorp Soluções B2B"
                    value={formCompanyName}
                    onChange={(e) => setFormCompanyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Email & Deal Value */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1">
                    E-mail do Lead
                  </label>
                  <input
                    type="email"
                    placeholder="carlos@empresa.com.br"
                    value={formClientEmail}
                    onChange={(e) => setFormClientEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1">
                    Valor Estimado da Negociação (R$)
                  </label>
                  <input
                    type="number"
                    placeholder="Ex: 50000"
                    value={formDealValue}
                    onChange={(e) => setFormDealValue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Date, Time & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1">
                    Data *
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1">
                    Horário *
                  </label>
                  <input
                    type="time"
                    required
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1">
                    Duração
                  </label>
                  <select
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="30">30 minutos</option>
                    <option value="45">45 minutos</option>
                    <option value="60">60 minutos</option>
                    <option value="90">90 minutos</option>
                  </select>
                </div>
              </div>

              {/* Framework selection */}
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1">
                  Framework de Vendas / Roteiro da IA
                </label>
                <select
                  value={formFrameworkId}
                  onChange={(e) => setFormFrameworkId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
                >
                  {frameworks.map((fw) => (
                    <option key={fw.id} value={fw.id}>
                      {fw.name} ({fw.stages.length} etapas)
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-zinc-500 mt-1">
                  O copiloto utilizará as perguntas e checklists deste framework para guiar a reunião ao vivo.
                </p>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300 mb-1">
                  Notas / Contexto Estratégico
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Lead qualificado inbound. Dores principais com ciclo de fechamento longo."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-950/40 active:scale-[0.98] transition-all"
                >
                  Salvar Agendamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Gerar Convite Formatado (WhatsApp / Email) */}
      {inviteModalRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl rounded-2xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 shadow-2xl space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Share2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Convite Formatado Pronto</h3>
                  <p className="text-xs text-zinc-400">
                    Envie com 1 clique para o Lead no WhatsApp ou por E-mail
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInviteModalRoom(null)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Message Preview */}
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase text-zinc-400">
                Texto do Convite (Prévia):
              </span>
              <pre className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 text-xs sm:text-sm text-zinc-300 font-sans whitespace-pre-wrap leading-relaxed">
                {generateInviteMessage(inviteModalRoom)}
              </pre>
            </div>

            {/* Direct Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {/* WhatsApp Button */}
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  generateInviteMessage(inviteModalRoom)
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-950/40 transition-all active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Abrir no WhatsApp</span>
              </a>

              {/* Copy Button */}
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(generateInviteMessage(inviteModalRoom));
                  setInviteCopied(true);
                  setTimeout(() => setInviteCopied(false), 2500);
                }}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border transition-all active:scale-[0.98] ${
                  inviteCopied
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border-zinc-700'
                }`}
              >
                {inviteCopied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span>Texto Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-zinc-400" />
                    <span>Copiar Convite</span>
                  </>
                )}
              </button>
            </div>

            {/* E-mail alternative button if email is present */}
            {inviteModalRoom.clientEmail && (
              <div className="pt-2 text-center">
                <a
                  href={`mailto:${inviteModalRoom.clientEmail}?subject=${encodeURIComponent(
                    `Convite de Reunião: ${inviteModalRoom.title}`
                  )}&body=${encodeURIComponent(generateInviteMessage(inviteModalRoom))}`}
                  className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Enviar diretamente para {inviteModalRoom.clientEmail}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* WATCH CLOUD RECORDING & TRANSCRIPT MODAL */}
      {selectedRecordingRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 shadow-2xl space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-zinc-800 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    <Play className="h-3 w-3 fill-current" />
                    Gravação na Nuvem
                  </span>
                  <span className="text-xs text-zinc-400 font-mono">
                    {selectedRecordingRoom.recordingDuration || `${selectedRecordingRoom.durationMinutes} min`}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white">{selectedRecordingRoom.title}</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Lead: <strong className="text-zinc-200">{selectedRecordingRoom.clientName}</strong> ({selectedRecordingRoom.companyName}) • Closer: <strong className="text-zinc-200">{selectedRecordingRoom.closerName}</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecordingRoom(null)}
                className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Video Player & Fallback */}
            <div className="rounded-2xl overflow-hidden bg-black border border-zinc-800 relative aspect-video flex items-center justify-center shadow-2xl">
              {selectedRecordingRoom.recordingUrl ? (
                <video
                  src={selectedRecordingRoom.recordingUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center p-6 space-y-3">
                  <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mx-auto text-zinc-400">
                    <Play className="h-8 w-8 ml-1" />
                  </div>
                  <p className="text-sm font-semibold text-zinc-200">Gravação salva na nuvem</p>
                  <p className="text-xs text-zinc-500 max-w-sm">
                    O vídeo da chamada está disponível para reprodução imediata.
                  </p>
                </div>
              )}
            </div>

            {/* Transcript & Objections Timeline */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="h-4 w-4 text-emerald-400" />
                  <span>Transcrição Completa & Radar de Objeções</span>
                </h3>
                {selectedRecordingRoom.recordingUrl && (
                  <a
                    href={selectedRecordingRoom.recordingUrl}
                    download={`${selectedRecordingRoom.id}-gravacao.webm`}
                    className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Baixar Vídeo (.webm)</span>
                  </a>
                )}
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2 bg-zinc-950/80 p-4 rounded-2xl border border-zinc-800/80">
                {selectedRecordingRoom.transcriptEntries && selectedRecordingRoom.transcriptEntries.length > 0 ? (
                  selectedRecordingRoom.transcriptEntries.map((entry, idx) => (
                    <div
                      key={entry.id || idx}
                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                        entry.speaker === 'closer'
                          ? 'bg-zinc-900 border-zinc-800/80'
                          : 'bg-zinc-900/40 border-zinc-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-bold ${
                            entry.speaker === 'closer' ? 'text-indigo-400' : 'text-emerald-400'
                          }`}
                        >
                          {entry.speaker === 'closer' ? 'Closer (Você)' : selectedRecordingRoom.clientName}
                        </span>
                        <span className="font-mono text-[10px] text-zinc-500">{entry.timestamp}</span>
                      </div>
                      <p className="text-zinc-200 leading-relaxed">{entry.text}</p>
                      {entry.detectedObjection && (
                        <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <ShieldAlert className="h-3 w-3" />
                          <span>Objeção Detectada: {entry.detectedObjection.title}</span>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-xs text-zinc-500">
                    Nenhuma transcrição gravada para esta reunião ainda.
                  </div>
                )}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setSelectedRecordingRoom(null)}
                className="px-5 py-2.5 rounded-xl font-semibold text-xs text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
