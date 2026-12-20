import React from 'react';
import { Trophy, Plus, Home } from 'lucide-react';
import Avatar from './Avatar.jsx';
import { computeTotals } from '../lib/gameLogic.js';

/** Shown to everyone when the match is over (someone left / went offline / host cancelled). */
export default function Ended({ pub, uid, onNewRoom, onHome }) {
  const players = pub.players || {};
  const order = pub.order || Object.keys(players);
  const totals = computeTotals(pub.rounds);
  const roundsPlayed = Object.keys(pub.rounds || {}).length;
  const left = order.filter((id) => players[id]?.online === false || !players[id]);
  const nameOf = (id) => players[id]?.name || 'A player';

  const reason = left.length
    ? `${left.map(nameOf).join(', ')} left the game, so the match ended.`
    : 'The host cancelled the match.';

  const standings = [...order].sort((a, b) => (totals[b] || 0) - (totals[a] || 0));
  const top = totals[standings[0]] || 0;
  const medal = ['🥇', '🥈', '🥉'];

  return (
    <div className="slide-up mx-auto flex w-full max-w-md flex-col gap-3 px-4 pb-8 pt-2">
      <section className="rounded-3xl bg-white/10 p-4 text-center backdrop-blur">
        <Trophy className="mx-auto text-yellow-300" size={34} />
        <h2 className="text-2xl font-bold text-yellow-200">Game over</h2>
        <p className="mt-1 text-sm font-semibold text-emerald-50">{reason}</p>
        {roundsPlayed > 0 && top > 0 ? (
          <p className="mt-2 text-sm text-white">
            🏆 <b>{nameOf(standings[0])}</b> leads after {roundsPlayed} round{roundsPlayed > 1 ? 's' : ''}!
          </p>
        ) : (
          <p className="mt-2 text-sm text-emerald-100/90">No round was finished, so there are no points yet.</p>
        )}
      </section>

      <section className="rounded-3xl bg-white/10 p-3 backdrop-blur">
        <h3 className="mb-2 px-1 text-sm font-bold uppercase tracking-wide text-emerald-100">Final scoreboard</h3>
        <ul className="flex flex-col gap-1.5">
          {standings.map((id, i) => (
            <li
              key={id}
              className={
                'flex items-center gap-2 rounded-2xl px-2 py-1.5 ' +
                (id === uid ? 'bg-yellow-300/90 text-green-900' : 'bg-black/20')
              }
            >
              <span className="w-7 text-center text-lg font-bold">{top > 0 ? medal[i] || i + 1 : i + 1}</span>
              <Avatar id={players[id]?.avatar} size={38} />
              <span className="min-w-0 flex-1 truncate text-sm font-bold">
                {id === uid ? 'You' : nameOf(id)}
                {left.includes(id) && <span className="ml-1 text-[11px] font-semibold opacity-70">(left)</span>}
              </span>
              <span className="text-base font-bold">{totals[id] || 0}</span>
            </li>
          ))}
        </ul>
      </section>

      <button
        type="button"
        onClick={onNewRoom}
        className="flex items-center justify-center gap-2 rounded-2xl bg-yellow-300 px-4 py-4 text-xl font-bold text-green-900 shadow-lg shadow-black/30 transition active:scale-[0.98]"
      >
        <Plus size={22} /> Create new room
      </button>
      <button
        type="button"
        onClick={onHome}
        className="flex items-center justify-center gap-2 rounded-2xl bg-white/15 px-4 py-3 font-bold active:scale-[0.98]"
      >
        <Home size={18} /> Back to home
      </button>
    </div>
  );
}
