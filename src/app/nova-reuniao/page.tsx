'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Video,
  Calendar,
  Zap,
  ArrowRight,
  Copy,
  Check,
  Building,
  User,
  DollarSign,
  Mail,
  Clock,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import { saveRoom } from '@/lib/storage';
import { ScheduledRoom } from '@/types/sales';

export default function NovaReuniaoPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'choose' | 'scheduled' | 'instant'>('choose');

  // Instant meeting generated
  const [instantRoomId, setInstantRoomId] = useState<string | null>(null);
  const [instantCopied, setInstantCopied] = useState(false);

  // Form State for Scheduled Meeting
  const [formTitle, setFormTitle] = useState('Apresentação Comercial & Diagnóstico');
  const [formClientName, setFormClientName] = useState('');
  const [formCompanyName, setFormCompanyName] = useState('');
  const [formClientEmail, setFormClientEmail] = useState('');
  const [formDealValue, setFormDealValue] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formTime, setFormTime] = useState('');
  const [formDuration, setFormDuration] = useState('45');
  const [formFrameworkId, setFormFrameworkId] = useState('spin');
  const [formNotes, setFormNotes] = useState('');
  const [createdScheduledRoom, setCreatedScheduledRoom] = useState<ScheduledRoom | null>(null);

  React.useEffect(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1);
    setFormDate(d.toISOString().split('T')[0]);
    setFormTime(`${String(d.getHours()).padStart(2, '0')}:00`);
  }, []);

  const getOrigin = () => {
    return typeof window !== 'undefined' ? window.location.origin : 'https://sistema-de-reuniao-xi.vercel.app';
  };

  const handleStartInstant = () => {
    const roomId = 'call-' + Math.random().toString(36).substring(2, 8);
    const now = new Date();
    const newRoom: ScheduledRoom = {
      id: roomId,
      title: 'Reunião Comercial Instantânea',
      clientName: 'Lead Convidado',
      companyName: 'Negociação ao Vivo',
      scheduledAt: now.toISOString(),
      durationMinutes: 45,
      status: 'live',
      frameworkId: 'spin',
      closerName: 'Leonardo Dumont',
      createdAt: now.toISOString(),
    };
    saveRoom(newRoom);
    setInstantRoomId(roomId);
    setMode('instant');

    // Auto-copy lead link
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${getOrigin()}/room/${roomId}?role=lead`);
    }
  };

  const handleCreateScheduled = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formClientName || !formCompanyName || !formDate || !formTime) {
      alert('Por favor, preencha os campos obrigatórios (Título, Lead, Empresa, Data e Hora).');
      return;
    }

    const scheduledDateTime = new Date(`${formDate}T${formTime}:00`);
    const roomId = 'sala-' + Math.random().toString(36).substring(2, 8);

    const newRoom: ScheduledRoom = {
      id: roomId,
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
    setCreatedScheduledRoom(newRoom);
  };

  const copyLeadLink = (id: string) => {
    const link = `${getOrigin()}/room/${id}?role=lead`;
    navigator.clipboard.writeText(link);
    setInstantCopied(true);
    setTimeout(() => setInstantCopied(false), 2500);
  };

  const getWhatsAppMessage = (room: ScheduledRoom) => {
    const d = new Date(room.scheduledAt);
    const dateFormatted = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    const timeFormatted = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const leadUrl = `${getOrigin()}/room/${room.id}?role=lead`;

    return encodeURIComponent(`Olá, ${room.clientName.split(' ')[0]}! 👋

Confirmando nossa reunião estratégica da *${room.companyName}*:
🗓 *Data:* ${dateFormatted}
⏰ *Horário:* ${timeFormatted}
🎯 *Pauta:* ${room.title}

🔗 *Link de acesso direto:*
${leadUrl}

Basta clicar pelo computador ou celular (não precisa instalar nada).
Abraços!`);
  };

  return (
    <div className="flex-1 bg-gradient-to-b from-zinc-950 via-zinc-900/90 to-zinc-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
            Nova Reunião Comercial
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Como você deseja criar sua reunião?
          </h1>
          <p className="text-sm text-zinc-400 max-w-xl mx-auto">
            Inicie uma reunião agora mesmo ou agende com antecedência para enviar o convite formatado ao lead.
          </p>
        </div>

        {/* 2 Main Choice Cards */}
        {mode === 'choose' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            
            {/* Card 1: Reunião Instantânea */}
            <div className="rounded-2xl border-2 border-emerald-500/40 bg-zinc-900/80 p-6 sm:p-8 flex flex-col justify-between space-y-6 hover:border-emerald-500 transition-all shadow-xl shadow-emerald-950/20 group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                  <Zap className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                    Iniciar Reunião Agora
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    Gera a sala imediatamente, copia o link limpo do lead para o WhatsApp e já te coloca dentro da sala com o <strong>Copiloto de IA ativo</strong>.
                  </p>
                </div>

                <div className="space-y-1.5 text-xs text-zinc-300 bg-zinc-950/60 p-3 rounded-xl border border-zinc-800">
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Link do Lead limpo e sem login</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>HUD com detecção de objeções ao vivo</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Checklist do Roteiro SPIN Selling</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartInstant}
                className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 shadow-lg shadow-emerald-900/40 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Video className="h-4 w-4" />
                <span>Criar Sala e Entrar Agora</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Card 2: Agendar para Depois */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8 flex flex-col justify-between space-y-6 hover:border-zinc-700 transition-all shadow-xl group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                  <Calendar className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">
                    Agendar Reunião de Vendas
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    Cadastre o nome do lead, a empresa, data e horário. O sistema gera a mensagem completa pronta para você enviar no WhatsApp ou E-mail.
                  </p>
                </div>

                <div className="space-y-1.5 text-xs text-zinc-300 bg-zinc-950/60 p-3 rounded-xl border border-zinc-800">
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Escolha prévia do Framework de Vendas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Gerador de convite profissional em 1 clique</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Histórico salvo na sua agenda</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMode('scheduled')}
                className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calendar className="h-4 w-4 text-indigo-400" />
                <span>Preencher Agendamento</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

          </div>
        )}

        {/* INSTANT ROOM CREATED SCREEN */}
        {mode === 'instant' && instantRoomId && (
          <div className="rounded-2xl border-2 border-emerald-500 bg-zinc-900/90 p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                  <Zap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Sua Sala Está Pronta e Ativa!</h3>
                  <p className="text-xs text-zinc-400">ID da Reunião: <span className="font-mono text-emerald-400">{instantRoomId}</span></p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMode('choose')}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Voltar
              </button>
            </div>

            <div className="space-y-3 bg-zinc-950 p-4 rounded-xl border border-zinc-800">
              <label className="text-xs font-bold uppercase text-zinc-300 block">
                Link do Lead (Envie para o cliente entrar):
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${getOrigin()}/room/${instantRoomId}?role=lead`}
                  className="flex-1 bg-zinc-900 text-emerald-400 font-mono text-xs px-3.5 py-3 rounded-xl border border-zinc-700 focus:outline-none select-all"
                />
                <button
                  type="button"
                  onClick={() => copyLeadLink(instantRoomId)}
                  className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow shrink-0"
                >
                  {instantCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{instantCopied ? 'Copiado!' : 'Copiar Link'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push(`/room/${instantRoomId}?role=closer`)}
                className="w-full sm:flex-1 py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 shadow-xl shadow-emerald-950/50 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Video className="h-4 w-4" />
                <span>Entrar na Sala como Closer (com IA)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href="/agendamentos"
                className="w-full sm:w-auto py-3.5 px-6 rounded-xl font-medium text-xs text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-center"
              >
                Ver na Agenda
              </Link>
            </div>
          </div>
        )}

        {/* SCHEDULE FORM SCREEN */}
        {mode === 'scheduled' && !createdScheduledRoom && (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Preencher Dados da Reunião</h3>
                  <p className="text-xs text-zinc-400">Configure a pauta para o copiloto calibrar o roteiro</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMode('choose')}
                className="text-xs text-zinc-400 hover:text-white"
              >
                ← Voltar
              </button>
            </div>

            <form onSubmit={handleCreateScheduled} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-zinc-300 mb-1">Título da Reunião *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-zinc-300 mb-1">Nome do Lead / Decisor *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Carlos Mendes"
                    value={formClientName}
                    onChange={(e) => setFormClientName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-300 mb-1">Empresa do Lead *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: TechCorp Solutions"
                    value={formCompanyName}
                    onChange={(e) => setFormCompanyName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-zinc-300 mb-1">E-mail do Lead (Opcional)</label>
                  <input
                    type="email"
                    placeholder="carlos@empresa.com"
                    value={formClientEmail}
                    onChange={(e) => setFormClientEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-300 mb-1">Valor em Negociação (R$)</label>
                  <input
                    type="text"
                    placeholder="Ex: 45.000"
                    value={formDealValue}
                    onChange={(e) => setFormDealValue(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-zinc-300 mb-1">Data *</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-300 mb-1">Horário *</label>
                  <input
                    type="time"
                    required
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-zinc-300 mb-1">Duração</label>
                  <select
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="30">30 minutos</option>
                    <option value="45">45 minutos</option>
                    <option value="60">60 minutos</option>
                    <option value="90">90 minutos</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-zinc-300 mb-1">Framework de Vendas que a IA deve conduzir</label>
                <select
                  value={formFrameworkId}
                  onChange={(e) => setFormFrameworkId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-zinc-100 focus:outline-none focus:border-emerald-500"
                >
                  <option value="spin">SPIN Selling B2B (Situação, Problema, Implicação, Necessidade)</option>
                  <option value="meddic">MEDDPICC Enterprise (Métricas, Decisores, Critérios)</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setMode('choose')}
                  className="px-4 py-2.5 rounded-xl text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 shadow-md cursor-pointer"
                >
                  Salvar Reunião & Gerar Links
                </button>
              </div>
            </form>
          </div>
        )}

        {/* SUCCESS CARD AFTER SCHEDULING */}
        {createdScheduledRoom && (
          <div className="rounded-2xl border-2 border-emerald-500 bg-zinc-900/95 p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <Check className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Reunião Agendada com Sucesso!</h3>
                <p className="text-xs text-zinc-400">{createdScheduledRoom.title} com <strong>{createdScheduledRoom.clientName}</strong></p>
              </div>
            </div>

            <div className="space-y-3 bg-zinc-950 p-4 rounded-xl border border-zinc-800">
              <label className="text-xs font-bold uppercase text-zinc-300 block">Link de Acesso do Lead:</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${getOrigin()}/room/${createdScheduledRoom.id}?role=lead`}
                  className="flex-1 bg-zinc-900 text-emerald-400 font-mono text-xs px-3.5 py-3 rounded-xl border border-zinc-700"
                />
                <button
                  type="button"
                  onClick={() => copyLeadLink(createdScheduledRoom.id)}
                  className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow shrink-0"
                >
                  {instantCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  <span>{instantCopied ? 'Copiado!' : 'Copiar Link'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={`https://wa.me/?text=${getWhatsAppMessage(createdScheduledRoom)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-5 rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-500 shadow flex items-center gap-2"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Enviar Convite no WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => router.push(`/room/${createdScheduledRoom.id}?role=closer`)}
                className="py-3 px-5 rounded-xl font-bold text-xs text-white bg-indigo-600 hover:bg-indigo-500 shadow flex items-center gap-2"
              >
                <Video className="h-4 w-4" />
                <span>Entrar na Sala como Closer</span>
              </button>

              <Link
                href="/agendamentos"
                className="py-3 px-5 rounded-xl font-medium text-xs text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700"
              >
                Ver na Lista de Agendamentos
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
