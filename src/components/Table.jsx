import React, { useEffect, useState } from 'react';
import Avatar from './Avatar.jsx';
import { Check } from 'lucide-react';

/**
 * The card table: players sit in a circle (you at the bottom). Chits travel
 * clockwise, so the arrow always points from the active player to the next.
 */
export default function Table({ order, players, uid, turn, lastPass, passCount, taps, race, totals, phase, centerText }) {
  const n = order.length;
  const myIdx = Math.max(0, order.indexOf(uid));
  const R = n <= 4 ? 33 : 37;

  const pos = (idx) => {
    const rel = (idx - myIdx + n) % n;
    const theta = Math.PI / 2 + (rel * 2 * Math.PI) / n; // 90° = bottom; increasing = clockwise on screen
    return { x: 50 + R * Math.cos(theta), y: 50 + R * Math.sin(theta) };
  };

  const avatarSize = n <= 5 ? 58 : n <= 7 ? 50 : 44;
  const activeIdx = phase === 'playing' ? turn : -1;
  const nextIdx = activeIdx >= 0 ? (activeIdx + 1) % n : -1;

  // Flying chit animation each time a chit is passed
  const [fly, setFly] = useState(null);
  useEffect(() => {
    if (!lastPass || !passCount) return undefined;
    const a = order.indexOf(lastPass.from);
    const b = order.indexOf(lastPass.to);
    if (a < 0 || b < 0) return undefined;
    setFly({ key: passCount, from: pos(a), to: pos(b) });
    const t = setTimeout(() => setFly(null), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passCount]);

  let arrow = null;
  if (activeIdx >= 0) {
    const a = pos(activeIdx);
    const b = pos(nextIdx);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const pad = (avatarSize / 2 / 3.6) * 1.15; // avatar radius in viewBox units (table ≈ 360px)
    const x1 = a.x + (dx / len) * pad;
    const y1 = a.y + (dy / len) * pad;
    const x2 = b.x - (dx / len) * (pad + 1.5);
    const y2 = b.y - (dy / len) * (pad + 1.5);
    arrow = { x1, y1, x2, y2 };
  }

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[380px]">
      <div className="table-felt absolute inset-[3%] rounded-full" />

      <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <marker id="arrowhead" markerWidth="5" markerHeight="5" refX="3.6" refY="2.5" orient="auto">
            <path d="M0 0 L5 2.5 L0 5 Z" fill="#ffd34d" />
          </marker>
        </defs>
        {arrow && (
          <line
            x1={arrow.x1}
            y1={arrow.y1}
            x2={arrow.x2}
            y2={arrow.y2}
            stroke="#ffd34d"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="dash-flow"
            markerEnd="url(#arrowhead)"
          />
        )}
      </svg>

      {/* Centre message */}
      <div className="absolute left-1/2 top-1/2 w-[46%] -translate-x-1/2 -translate-y-1/2 text-center">
        <div className="text-[13px] font-semibold leading-tight text-emerald-50 drop-shadow">{centerText}</div>
      </div>

      {fly && (
        <div
          key={fly.key}
          className="fly-chit"
          style={{
            '--fx': `${fly.from.x}%`,
            '--fy': `${fly.from.y}%`,
            '--tx': `${fly.to.x}%`,
            '--ty': `${fly.to.y}%`,
          }}
        >
          <div className="chit-folded h-full w-full" />
        </div>
      )}

      {order.map((id, idx) => {
        const p = players[id] || { name: '?', avatar: 'villain' };
        const { x, y } = pos(idx);
        const isTurn = idx === activeIdx;
        const tapped = taps && typeof taps[id] === 'number';
        const isClaimer = race?.by === id;
        return (
          <div
            key={id}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: `${x}%`, top: `${y}%`, width: avatarSize + 20 }}
          >
            <div className="relative">
              <div className={'rounded-full ' + (isTurn ? 'turn-glow bob' : '') + (p.online === false ? ' opacity-40' : '')}>
                <Avatar id={p.avatar} size={avatarSize} ring={id === uid} />
              </div>
              {phase === 'race' && (tapped || isClaimer) && (
                <span className="pop-in absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-lime-400 text-green-900 shadow">
                  <Check size={14} strokeWidth={4} />
                </span>
              )}
              {isClaimer && <span className="absolute -left-2 -top-2 text-base">🏆</span>}
            </div>
            <div
              className={
                'mt-0.5 max-w-full truncate rounded-full px-1.5 text-[10px] font-bold leading-4 ' +
                (id === uid ? 'bg-yellow-300 text-green-900' : 'bg-black/35 text-white')
              }
            >
              {id === uid ? 'You' : p.name}
            </div>
            {totals && <div className="text-[9px] font-semibold text-yellow-100/90">{totals[id] || 0} pts</div>}
          </div>
        );
      })}
    </div>
  );
}
