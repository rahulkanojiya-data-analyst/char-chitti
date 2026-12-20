import React from 'react';
import { CAT_BY_ID } from '../lib/gameLogic.js';

/**
 * A chit of paper. Folded by default; tap to unfold and reveal the category.
 *  open      – show the unfolded paper
 *  selected  – lifted (chosen to pass)
 *  size      – 'md' (hand) | 'sm' (table token)
 */
export default function Chit({ cat, open = false, selected = false, onClick, className = '', fresh = false, leaving = false }) {
  const c = CAT_BY_ID[cat];
  const base =
    'relative w-[17vw] max-w-[78px] min-w-[54px] aspect-[3/4] transition-transform duration-200 focus:outline-none ' +
    (selected ? 'chit-selected ' : '') +
    (fresh ? 'chit-in ' : '') +
    (leaving ? 'chit-out ' : '');

  return (
    <button type="button" onClick={onClick} className={base + className} aria-label={open && c ? c.label : 'Folded chit'}>
      {open && c ? (
        <div
          key="open"
          className="chit-open absolute inset-0 flex flex-col items-center justify-center overflow-hidden"
          style={{ background: `linear-gradient(160deg, ${c.from}, ${c.to})`, color: c.ink }}
        >
          <div className="absolute inset-x-0 top-0 h-1/3 bg-white/25" />
          <span className="relative text-3xl leading-none drop-shadow">{c.emoji}</span>
          <span className="relative mt-1 text-[11px] font-bold uppercase tracking-wide">{c.label}</span>
        </div>
      ) : (
        <div className="chit-folded absolute inset-0 flex items-center justify-center">
          <span className="relative text-lg opacity-50">✉️</span>
        </div>
      )}
      {selected && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-yellow-300 px-1.5 text-[10px] font-bold text-green-900 shadow">
          PASS
        </span>
      )}
    </button>
  );
}

/** Tiny folded chit used for the flying token on the table. */
export function MiniChit() {
  return <div className="chit-folded h-full w-full" />;
}
