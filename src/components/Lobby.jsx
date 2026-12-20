import React, { useState } from 'react';
import { Copy, Link as LinkIcon, Crown, Play, Check } from 'lucide-react';
import Avatar, { avatarTitle } from './Avatar.jsx';
import { MIN_PLAYERS, MAX_PLAYERS } from '../lib/gameLogic.js';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

export default function Lobby({ code, pub, uid, onStart, busy, error }) {
  const [copied, setCopied] = useState('');
  const players = Object.entries(pub.players || {})
    .map(([id, p]) => ({ id, ...p }))
    .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
  const isHost = pub.hostId === uid;
  const canStart = isHost && players.length >= MIN_PLAYERS;
  const inviteLink = `${window.location.origin}${window.location.pathname}?room=${code}`;

  const flash = (what) => {
    setCopied(what);
    setTimeout(() => setCopied(''), 1600);
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 pb-8 pt-2">
      <section className="rounded-3xl bg-white/10 p-4 text-center backdrop-blur">
        <div className="text-sm font-semibold text-emerald-100">Share this code with friends</div>
        <div className="my-2 select-all text-5xl font-bold tracking-[0.25em] text-yellow-200">{code}</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={async () => (await copyText(code)) && flash('code')}
            className="flex items-center justify-center gap-2 rounded-2xl bg-white/20 px-3 py-3 font-bold active:scale-95"
          >
            {copied === 'code' ? <Check size={18} /> : <Copy size={18} />} {copied === 'code' ? 'Copied!' : 'Copy Code'}
          </button>
          <button
            type="button"
            onClick={async () => (await copyText(inviteLink)) && flash('link')}
            className="flex items-center justify-center gap-2 rounded-2xl bg-yellow-300 px-3 py-3 font-bold text-green-900 active:scale-95"
          >
            {copied === 'link' ? <Check size={18} /> : <LinkIcon size={18} />}
            {copied === 'link' ? 'Link copied!' : 'Copy Invite Link'}
          </button>
        </div>
      </section>

      <section className="rounded-3xl bg-white/10 p-4 backdrop-blur">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Players</h2>
          <span className="rounded-full bg-black/25 px-3 py-1 text-sm font-bold text-yellow-200">
            {players.length}/{MAX_PLAYERS}
          </span>
        </div>
        <ul className="grid grid-cols-2 gap-2">
          {players.map((p) => (
            <li
              key={p.id}
              className={
                'pop-in flex items-center gap-2 rounded-2xl bg-white/15 p-2 ' + (p.online === false ? 'opacity-50' : '')
              }
            >
              <Avatar id={p.avatar} size={48} ring={p.id === uid} />
              <div className="min-w-0">
                <div className="flex items-center gap-1 truncate text-sm font-bold">
                  {p.id === pub.hostId && <Crown size={14} className="shrink-0 text-yellow-300" />}
                  <span className="truncate">{p.name}</span>
                  {p.id === uid && <span className="text-[10px] text-yellow-200">(you)</span>}
                </div>
                <div className="truncate text-[11px] text-emerald-100/80">{avatarTitle(p.avatar)}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {error && <div className="rounded-2xl bg-red-500/90 px-4 py-3 text-sm font-semibold text-white">{error}</div>}

      {isHost ? (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={!canStart || busy}
            onClick={onStart}
            className="flex items-center justify-center gap-2 rounded-2xl bg-yellow-300 px-4 py-4 text-xl font-bold text-green-900 shadow-lg shadow-black/30 transition active:scale-[0.98] disabled:opacity-50"
          >
            <Play size={22} /> Start Game
          </button>
          {!canStart && (
            <p className="text-center text-sm text-emerald-100/80">
              Need at least {MIN_PLAYERS} players to start ({MIN_PLAYERS - players.length} more)
            </p>
          )}
        </div>
      ) : (
        <p className="bob rounded-2xl bg-white/10 px-4 py-4 text-center text-lg font-semibold">
          Waiting for the host to start… ⏳
        </p>
      )}
    </div>
  );
}
