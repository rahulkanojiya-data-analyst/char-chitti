import React from 'react';
import { Volume2, VolumeX, LogOut } from 'lucide-react';

export default function Header({ code, round, muted, onToggleMute, onLeave }) {
  return (
    <header className="flex items-center justify-between gap-2 px-3 py-2">
      <div className="flex items-center gap-2">
        <span className="text-2xl">🃏</span>
        <div className="leading-tight">
          <div className="text-lg font-bold tracking-tight text-yellow-200">Char Chitti</div>
          {code && (
            <div className="text-[11px] font-medium text-emerald-100/80">
              Room <span className="font-bold tracking-widest text-white">{code}</span>
              {round > 0 && <span> · Round {round}</span>}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 active:scale-95"
          aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        {onLeave && (
          <button
            type="button"
            onClick={onLeave}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 active:scale-95"
            aria-label="Leave room"
          >
            <LogOut size={20} />
          </button>
        )}
      </div>
    </header>
  );
}
