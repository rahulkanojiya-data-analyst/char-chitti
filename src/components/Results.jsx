import React, { useEffect, useRef } from 'react';
import { Trophy, Play, Home, Hourglass } from 'lucide-react';
import Avatar from './Avatar.jsx';
import { CAT_BY_ID, computeTotals, pickLine } from '../lib/gameLogic.js';
import { playTrombone, playDing } from '../lib/sound.js';

const CONFETTI = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 41) % 100,
  delay: (i % 8) * 0.2,
  dur: 2.6 + (i % 5) * 0.5,
  emoji: ['🎉', '✨', '🪁', '🥟', '☕', '🏏'][i % 6],
}));

export default function Results({ pub, uid, onNext, onLobby, busy }) {
  const round = pub.round;
  const r = pub.rounds?.[round];
  const players = pub.players || {};
  const isHost = pub.hostId === uid;
  const played = useRef(false);

  useEffect(() => {
    if (!r || played.current) return;
    played.current = true;
    if (r.loser === uid) playTrombone();
    else playDing();
  }, [r, uid]);

  if (!r) return null;

  const totals = computeTotals(pub.rounds);
  const ranking = r.ranking || [];
  const tapped = r.tappedAt || {};
  const times = ranking.map((id) => tapped[id]).filter((t) => typeof t === 'number');
  const firstTap = times.length ? Math.min(...times) : 0;
  const name = (id) => players[id]?.name || 'Someone';
  const winCat = CAT_BY_ID[pub.race?.cat];
  const seed = round * 7 + ranking.length;
  const loserDidTap = typeof tapped[r.loser] === 'number';

  const overall = [...ranking].sort((a, b) => (totals[b] || 0) - (totals[a] || 0));
  const medal = ['🥇', '🥈', '🥉'];

  return (
    <div className="slide-up mx-auto flex w-full max-w-md flex-col gap-3 px-4 pb-8">
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
        {CONFETTI.map((c, i) => (
          <span
            key={i}
            className="confetti"
            style={{ left: `${c.left}%`, '--d': `${c.dur}s`, '--delay': `${c.delay}s` }}
          >
            {c.emoji}
          </span>
        ))}
      </div>
      <section className="rounded-3xl bg-white/10 p-4 text-center backdrop-blur">
        <Trophy className="mx-auto text-yellow-300" size={34} />
        <h2 className="text-2xl font-bold text-yellow-200">Round {round} Results</h2>
        {winCat && (
          <p className="mt-1 text-sm text-emerald-50">
            {name(r.winner)} collected four {winCat.emoji} <b>{winCat.label}</b> chits!
          </p>
        )}
        <p className="mt-2 text-sm font-semibold text-white">{pickLine('win', seed, name(r.winner))}</p>
      </section>

      <section className="rounded-3xl bg-red-500/25 p-3 text-center ring-2 ring-red-300/50">
        <div className="mb-1 flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-wide text-red-100">
          <Hourglass size={16} /> Slowest tapper
        </div>
        <div className="flex items-center justify-center gap-3">
          <Avatar id={players[r.loser]?.avatar} size={52} />
          <div className="text-left">
            <div className="text-lg font-bold">{r.loser === uid ? 'You' : name(r.loser)}</div>
            <div className="text-xs text-red-50">
              {pickLine(loserDidTap ? 'slow' : 'missed', seed + 1, r.loser === uid ? 'You' : name(r.loser))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white/10 p-3 backdrop-blur">
        <h3 className="mb-2 px-1 text-sm font-bold uppercase tracking-wide text-emerald-100">This round</h3>
        <ul className="flex flex-col gap-1.5">
          {ranking.map((id, i) => {
            const t = tapped[id];
            const delta = typeof t === 'number' ? Math.max(0, t - firstTap) : null;
            return (
              <li
                key={id}
                className={
                  'flex items-center gap-2 rounded-2xl px-2 py-1.5 ' +
                  (id === uid ? 'bg-yellow-300/90 text-green-900' : 'bg-black/20')
                }
              >
                <span className="w-7 text-center text-lg font-bold">{medal[i] || i + 1}</span>
                <Avatar id={players[id]?.avatar} size={38} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{id === uid ? 'You' : name(id)}</div>
                  <div className="text-[11px] opacity-80">
                    {i === 0 ? 'Claimed the win' : delta === null ? 'Never tapped 😴' : `+${(delta / 1000).toFixed(2)}s`}
                  </div>
                </div>
                <span className="text-sm font-bold">+{r.points?.[id] ?? 0}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-3xl bg-white/10 p-3 backdrop-blur">
        <h3 className="mb-2 px-1 text-sm font-bold uppercase tracking-wide text-emerald-100">Scoreboard</h3>
        <ul className="flex flex-col gap-1">
          {overall.map((id, i) => (
            <li key={id} className="flex items-center gap-2 px-1 text-sm">
              <span className="w-5 text-center font-bold text-yellow-200">{i + 1}</span>
              <Avatar id={players[id]?.avatar} size={26} />
              <span className="flex-1 truncate font-semibold">{id === uid ? 'You' : name(id)}</span>
              <span className="font-bold text-yellow-200">{totals[id] || 0}</span>
            </li>
          ))}
        </ul>
      </section>

      {isHost ? (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onNext}
            className="flex items-center justify-center gap-2 rounded-2xl bg-yellow-300 px-4 py-4 text-xl font-bold text-green-900 shadow-lg shadow-black/30 active:scale-[0.98] disabled:opacity-50"
          >
            <Play size={22} /> Play Next Round
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onLobby}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/15 px-4 py-3 font-bold active:scale-[0.98]"
          >
            <Home size={18} /> Back to lobby (reset scores)
          </button>
        </div>
      ) : (
        <p className="bob rounded-2xl bg-white/10 px-4 py-4 text-center font-semibold">
          Waiting for the host to start the next round… ⏳
        </p>
      )}
    </div>
  );
}
