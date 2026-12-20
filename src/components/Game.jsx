import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Eye, RefreshCw, XCircle } from 'lucide-react';
import Table from './Table.jsx';
import Chit from './Chit.jsx';
import Results from './Results.jsx';
import Ended from './Ended.jsx';
import { CAT_BY_ID, TAP_TIMEOUT_MS, computeTotals, findWinningCategory, OFFLINE_GRACE_MS } from '../lib/gameLogic.js';
import { passChit, claimWin, tapNow, finalizeRound, nextRound, backToLobby, redealRound, endMatch } from '../lib/roomApi.js';
import { playSwipe, playBell, playPop, playDing } from '../lib/sound.js';

export default function Game({ code, pub, uid, hand, pending, onNewRoom, onHome }) {
  const order = pub.order || [];
  const players = pub.players || {};
  const round = pub.round || 1;
  const n = order.length;
  const myIdx = order.indexOf(uid);
  const turn = pub.turn || 0;
  const isMyTurn = pub.status === 'playing' && order[turn] === uid;
  const nextUid = order[(myIdx + 1) % n];
  const results = pub.rounds?.[round];
  const phase = pub.status === 'ended' ? 'ended' : results ? 'results' : pub.status === 'race' ? 'race' : 'playing';
  const isHost = pub.hostId === uid;

  const combined = useMemo(() => (pending ? [...hand, pending] : hand), [hand, pending]);
  const winCat = findWinningCategory(combined);
  const taps = pub.taps || {};
  const iTapped = typeof taps[uid] === 'number' || !!taps[uid];
  const iClaimed = pub.race?.by === uid;

  const [opened, setOpened] = useState([]);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // Reset local view state at the start of every round
  useEffect(() => {
    setOpened([]);
    setSelected(null);
    setErr('');
  }, [round]);

  // Selection is invalid once it's no longer my turn
  useEffect(() => {
    if (!isMyTurn) setSelected(null);
  }, [isMyTurn]);

  // ---- Sound effects driven by shared state ----
  const prevPass = useRef(pub.passCount || 0);
  useEffect(() => {
    const c = pub.passCount || 0;
    if (c > prevPass.current) {
      playSwipe();
      if (pub.lastPass?.to === uid) setTimeout(playDing, 220);
    }
    prevPass.current = c;
  }, [pub.passCount, pub.lastPass, uid]);

  const prevStatus = useRef(pub.status);
  useEffect(() => {
    if (pub.status === 'race' && prevStatus.current !== 'race') playBell();
    prevStatus.current = pub.status;
  }, [pub.status]);

  const tapCount = Object.keys(taps).length;
  const prevTaps = useRef(tapCount);
  useEffect(() => {
    // pop for taps made by others (my own pop plays instantly on press)
    if (tapCount > prevTaps.current && phase === 'race') {
      const mine = taps[uid] ? 1 : 0;
      if (tapCount - prevTaps.current > (iTapped ? mine : 0) || !iTapped) playPop();
    }
    prevTaps.current = tapCount;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tapCount]);

  // ---- Race: every client watches and the first to notice finalizes (transaction-safe) ----
  const finalizing = useRef(false);
  useEffect(() => {
    finalizing.current = false;
  }, [round]);

  useEffect(() => {
    if (phase !== 'race') return undefined;
    const onlineIds = order.filter((id) => players[id]?.online !== false);
    const allTapped = onlineIds.every((id) => taps[id]);
    const run = () => {
      if (finalizing.current) return;
      finalizing.current = true;
      finalizeRound({ code, pub }).catch(() => {
        finalizing.current = false;
      });
    };
    if (allTapped) {
      const t = setTimeout(run, 700); // let server-resolved timestamps settle
      return () => clearTimeout(t);
    }
    const t = setTimeout(run, TAP_TIMEOUT_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, tapCount, round]);

  // ---- Actions ----
  const flags = combined.map((_, i) => !!opened[i]);

  const onChitClick = (i) => {
    if (phase !== 'playing') return;
    if (!flags[i]) {
      const next = [...flags];
      next[i] = true;
      setOpened(next);
      return;
    }
    if (isMyTurn) setSelected((s) => (s === i ? null : i));
  };

  const unfoldAll = () => setOpened(combined.map(() => true));

  const doPass = async () => {
    if (selected === null || !isMyTurn || busy) return;
    setBusy(true);
    setErr('');
    const idx = selected;
    try {
      await passChit({ code, uid, pub, combined, index: idx });
      setOpened(flags.filter((_, i) => i !== idx));
      setSelected(null);
    } catch (e) {
      setErr('Could not pass the chit. Try again.');
    } finally {
      setBusy(false);
    }
  };

  // AUTO-WIN: the moment you hold 4 matching chits you win – no button needed.
  const claimedRef = useRef(false);
  useEffect(() => {
    claimedRef.current = false;
  }, [round]);
  useEffect(() => {
    if (phase !== 'playing' || !winCat || claimedRef.current) return;
    claimedRef.current = true;
    claimWin({ code, uid, cat: winCat }).catch(() => {
      claimedRef.current = false;
      setErr('Could not register your win. Check your connection.');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, winCat]);

  const doTap = () => {
    if (iTapped) return;
    playPop();
    tapNow({ code, uid });
  };

  const run = async (fn) => {
    setBusy(true);
    try {
      await fn({ code, pub });
    } catch (e) {
      setErr(e.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  // ---- The game only continues while EVERY player is online ----
  const offlineKey = order.filter((id) => players[id]?.online === false || !players[id]).join(',');
  useEffect(() => {
    if (pub.status === 'ended' || !offlineKey) return undefined;
    const t = setTimeout(() => {
      endMatch({ code }).catch(() => {});
    }, OFFLINE_GRACE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offlineKey, pub.status]);

  // ---- Derived UI text ----
  const turnName = order[turn] === uid ? 'You' : players[order[turn]]?.name;
  const nextName = nextUid === uid ? 'You' : players[nextUid]?.name;
  const claimerName = pub.race?.by === uid ? 'You' : players[pub.race?.by]?.name;
  const turnPlayerOffline = phase === 'playing' && players[order[turn]]?.online === false;
  const totals = computeTotals(pub.rounds);

  let centerText = '';
  if (phase === 'playing') centerText = isMyTurn ? `Your turn!\nPass to ${nextName}` : `${turnName}'s turn`;
  if (phase === 'race') centerText = `${claimerName} claimed the win!`;
  if (phase === 'results') centerText = `Round ${round} done`;

  if (pub.status === 'ended') {
    return <Ended pub={pub} uid={uid} onNewRoom={onNewRoom} onHome={onHome} />;
  }

  if (myIdx < 0) {
    return <p className="p-6 text-center">You are not part of this game. Ask the host to start a new room.</p>;
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-3 pb-4">
      <Table
        order={order}
        players={players}
        uid={uid}
        turn={turn}
        lastPass={pub.lastPass}
        passCount={pub.passCount}
        taps={taps}
        race={pub.race}
        totals={totals}
        phase={phase === 'results' ? 'results' : phase}
        centerText={<span className="whitespace-pre-line">{centerText}</span>}
      />

      {phase === 'results' ? (
        <Results
          pub={pub}
          uid={uid}
          busy={busy}
          onNext={() => run(nextRound)}
          onLobby={() => run(backToLobby)}
        />
      ) : (
        <>
          {phase === 'playing' && (
            <div
              className={
                'rounded-2xl px-4 py-2 text-center text-sm font-bold ' +
                (isMyTurn ? 'bg-yellow-300 text-green-900' : 'bg-black/25 text-emerald-50')
              }
            >
              {isMyTurn ? (
                <span className="inline-flex items-center gap-1">
                  Pick a chit to pass to <b>{nextName}</b> <ArrowRight size={16} />
                </span>
              ) : (
                <>Waiting for {turnName} to pass… (chits flow clockwise ⟳)</>
              )}
            </div>
          )}

          {/* TAP RACE overlay for everyone except the claimer */}
          {phase === 'race' && !iClaimed && (
            <button
              type="button"
              onClick={doTap}
              disabled={iTapped}
              className={
                'rounded-[2rem] px-6 py-8 text-5xl font-bold uppercase tracking-wide shadow-2xl transition ' +
                (iTapped
                  ? 'bg-lime-400 text-green-900'
                  : 'tap-pulse bg-gradient-to-b from-red-400 to-red-600 text-white ring-8 ring-yellow-300')
              }
            >
              {iTapped ? 'TAPPED ✓' : 'TAP NOW!'}
            </button>
          )}
          {phase === 'race' && iClaimed && (
            <div className="pop-in rounded-[2rem] bg-yellow-300 px-6 py-6 text-center text-2xl font-bold text-green-900">
              🏆 You claimed it! Waiting for everyone to tap…
            </div>
          )}
          {phase === 'race' && !iClaimed && iTapped && (
            <p className="text-center text-sm font-semibold text-emerald-50">Waiting for the others… the slowest loses!</p>
          )}

          {/* AUTO WIN banner */}
          {phase === 'playing' && winCat && (
            <div className="claim-glow pop-in rounded-2xl bg-gradient-to-b from-yellow-200 to-yellow-400 px-4 py-4 text-center text-xl font-bold text-red-700">
              🎉 Four {CAT_BY_ID[winCat]?.emoji} {CAT_BY_ID[winCat]?.label}! You win – tap race starting…
            </div>
          )}

          {err && <div className="rounded-2xl bg-red-500/90 px-4 py-2 text-center text-sm font-semibold">{err}</div>}

          {/* My hand */}
          <section className="rounded-3xl bg-black/25 px-3 pb-3 pt-4">
            <div className="mb-3 flex items-center justify-between px-1">
              <h3 className="text-sm font-bold uppercase tracking-wide text-emerald-100">Your chits</h3>
              <button
                type="button"
                onClick={unfoldAll}
                className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold active:scale-95"
              >
                <Eye size={14} /> Unfold all
              </button>
            </div>
            <div className="flex min-h-[110px] items-end justify-center gap-2.5">
              {combined.map((cat, i) => (
                <Chit
                  key={`${i}-${cat}`}
                  cat={cat}
                  open={flags[i]}
                  selected={selected === i}
                  fresh={!!pending && i === combined.length - 1 && phase === 'playing'}
                  onClick={() => onChitClick(i)}
                />
              ))}
              {combined.length === 0 && <span className="text-sm opacity-70">Dealing…</span>}
            </div>
            <p className="mt-3 text-center text-xs text-emerald-100/80">
              {flags.some((f) => !f)
                ? 'Tap a folded chit to unfold it. Tap an open one on your turn to choose it.'
                : isMyTurn
                  ? 'Tap an open chit to choose it for passing.'
                  : 'Collect 4 of the same kind!'}
            </p>
          </section>

          {phase === 'playing' && isMyTurn && (
            <button
              type="button"
              disabled={selected === null || busy}
              onClick={doPass}
              className="flex items-center justify-center gap-2 rounded-2xl bg-orange-400 px-4 py-4 text-xl font-bold text-white shadow-lg shadow-black/30 transition active:scale-[0.98] disabled:opacity-40"
            >
              Pass to {nextName} <ArrowRight size={22} />
            </button>
          )}

          {isHost && turnPlayerOffline && (
            <button
              type="button"
              onClick={() => run(redealRound)}
              className="flex items-center justify-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-bold"
            >
              <RefreshCw size={16} /> {turnName} went offline – re-deal this round
            </button>
          )}

          {isHost && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (window.confirm('Cancel this match for everyone? The final scores will be shown.')) {
                  run(endMatch);
                }
              }}
              className="flex items-center justify-center gap-2 rounded-2xl bg-red-500/80 px-4 py-2 text-sm font-bold text-white active:scale-[0.98] disabled:opacity-50"
            >
              <XCircle size={16} /> Cancel match (host)
            </button>
          )}
        </>
      )}
    </div>
  );
}
