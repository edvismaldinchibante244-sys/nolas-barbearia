'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { Star, User as UserIc } from '../../../components/icons';

export default function Avaliacoes() {
  const [barbers, setBarbers] = useState<any[]>([]);
  const [barberId, setBarberId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => { api.get('/barbers').then((r) => { setBarbers(r.data); setBarberId(r.data[0]?.id || ''); }).catch(() => {}); }, []);

  async function send() {
    try { await api.post('/reviews', { barberId, rating, comment }); setMsg('Obrigado pela sua avaliação ✔'); setComment(''); }
    catch { setMsg('Faça login para avaliar.'); }
  }

  return (
    <main className="min-h-screen max-w-2xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl">Avaliar Atendimento</h1>
        <Link href="/cliente" className="text-sm text-gold hover:text-goldHi">← Voltar</Link>
      </div>
      {msg && <div className="text-ok text-sm mt-4">{msg}</div>}

      <div className="surface p-6 mt-6">
        <span className="text-xs text-cream/50">Barbeiro</span>
        <div className="flex flex-wrap gap-2 mt-2">
          {barbers.map((b) => (
            <button key={b.id} onClick={() => setBarberId(b.id)} className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 border text-sm ${barberId === b.id ? 'bg-gold-grad text-ink border-transparent font-semibold' : 'bg-card border-line text-cream/70'}`}>
              <UserIc size={16} /> {b.user?.name}
            </button>
          ))}
        </div>

        <span className="text-xs text-cream/50 block mt-6">Classificação</span>
        <div className="flex gap-2 mt-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setRating(n)} className={n <= rating ? 'text-gold' : 'text-cream/20'}><Star size={30} /></button>
          ))}
        </div>

        <textarea className="w-full bg-card border border-line rounded-xl p-3 mt-6 min-h-24" placeholder="Deixe um comentário (opcional)" value={comment} onChange={(e) => setComment(e.target.value)} />
        <button onClick={send} className="btn-gold w-full mt-4">Enviar Avaliação</button>
      </div>
    </main>
  );
}
