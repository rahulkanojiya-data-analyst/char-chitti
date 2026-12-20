import React, { useState } from 'react';
import { PartyPopper, LogIn, AlertTriangle } from 'lucide-react';
import Avatar, { AVATARS } from './Avatar.jsx';
import Chit from './Chit.jsx';
import { isConfigured } from '../firebase.js';

export default function Landing({ name, setName, avatar, setAvatar, inviteCode, busy, error, onCreate, onJoin }) {
  const [code, setCode] = useState(inviteCode || '');
  const nameOk = name.trim().length > 0;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 pb-8 pt-2">
      {!isConfigured && (
        <div className="rounded-2xl border-2 border-yellow-300 bg-yellow-100 p-3 text-sm text-yellow-900">
          <div className="mb-1 flex items-center gap-2 font-bold">
            <AlertTriangle size={18} /> Firebase isn&apos;t configured yet
          </div>
          Open <code className="rounded bg-yellow-200 px-1">src/firebase.js</code>, paste your Firebase keys, enable
          Anonymous Auth and publish <code className="rounded bg-yellow-200 px-1">database.rules.json</code>. Details
          are in the README.
        </div>
      )}

      <div className="relative flex flex-col items-center pt-2">
        <div className="mb-2 flex items-end gap-1">
          {['samosa', 'chai', 'rickshaw', 'cricket'].map((c, i) => (
            <div key={c} style={{ transform: `rotate(${(i - 1.5) * 9}deg) translateY(${Math.abs(i - 1.5) * 4}px)` }}>
              <Chit cat={c} open />
            </div>
          ))}
        </div>
        <h1 className="title-pop text-center text-5xl font-bold">Char Chitti</h1>
        <p className="text-center text-sm text-emerald-100/90">
          Collect 4 matching chits and you win instantly. Everyone else must <b>TAP</b> faster!
        </p>
      </div>

      <section className="rounded-3xl bg-white/10 p-4 backdrop-blur">
        <label className="mb-1 block text-sm font-semibold text-emerald-50">Your nickname</label>
        <input
          value={name}
          maxLength={14}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Pappu"
          className="w-full rounded-2xl border-2 border-transparent bg-white px-4 py-3 text-lg font-semibold text-green-900 placeholder-green-900/40 outline-none focus:border-yellow-300"
        />

        <div className="mt-4 flex flex-col items-center">
          <div key={avatar} className="pop-in bob drop-shadow-xl">
            <Avatar id={avatar} size={110} ring />
          </div>
          <div className="mt-2 rounded-full bg-yellow-300 px-4 py-1 text-base font-bold text-green-900 shadow">
            {AVATARS.find((a) => a.id === avatar)?.title}
          </div>
        </div>
        <label className="mb-2 mt-4 block text-sm font-semibold text-emerald-50">Pick your character</label>
        <div className="grid grid-cols-4 gap-2">
          {AVATARS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setAvatar(a.id)}
              className={
                'flex flex-col items-center rounded-2xl p-1.5 transition hover:-translate-y-1 active:scale-95 ' +
                (avatar === a.id ? 'bg-yellow-300 shadow-lg shadow-yellow-500/40' : 'bg-white/10')
              }
            >
              <Avatar id={a.id} size={56} />
              <span
                className={
                  'mt-1 text-center text-[10px] font-bold leading-tight ' +
                  (avatar === a.id ? 'text-green-900' : 'text-emerald-50')
                }
              >
                {a.title}
              </span>
            </button>
          ))}
        </div>
      </section>

      {error && <div className="rounded-2xl bg-red-500/90 px-4 py-3 text-sm font-semibold text-white">{error}</div>}

      <button
        type="button"
        disabled={!nameOk || busy || !isConfigured}
        onClick={onCreate}
        className="flex items-center justify-center gap-2 rounded-2xl bg-yellow-300 px-4 py-4 text-xl font-bold text-green-900 shadow-lg shadow-black/30 transition active:scale-[0.98] disabled:opacity-50"
      >
        <PartyPopper size={22} /> Create Room
      </button>

      <div className="flex items-center gap-3 text-sm text-emerald-100/70">
        <div className="h-px flex-1 bg-white/20" /> or join friends <div className="h-px flex-1 bg-white/20" />
      </div>

      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
          placeholder="ROOM CODE"
          inputMode="text"
          autoCapitalize="characters"
          className="min-w-0 flex-1 rounded-2xl border-2 border-transparent bg-white px-4 py-3 text-center text-xl font-bold uppercase tracking-[0.3em] text-green-900 placeholder-green-900/30 outline-none focus:border-yellow-300"
        />
        <button
          type="button"
          disabled={!nameOk || code.length !== 6 || busy || !isConfigured}
          onClick={() => onJoin(code)}
          className="flex items-center gap-2 rounded-2xl bg-orange-400 px-5 text-lg font-bold text-white shadow-lg shadow-black/30 transition active:scale-[0.98] disabled:opacity-50"
        >
          <LogIn size={20} /> Join
        </button>
      </div>
      {inviteCode && <p className="text-center text-xs text-yellow-200">You were invited to room {inviteCode} 🎉</p>}
    </div>
  );
}
