// All Firebase Realtime Database reads/writes live here.
//
// Data layout (see database.rules.json):
//   rooms/{CODE}/pub            – everything every player may see
//       hostId, createdAt, status ('lobby' | 'playing' | 'race'), round,
//       order[], turn, startIdx, passCount, lastPass{from,to},
//       players{uid:{name,avatar,joinedAt,online}},
//       race{by,at}, taps{uid:serverTimestamp}, rounds{n:{ranking,points,...}}
//   rooms/{CODE}/hands/{uid}    – private: that player's chits (only they can read)
//   rooms/{CODE}/pending/{uid}  – private: the chit just passed TO that player
import {
  ref,
  get,
  update,
  remove,
  set,
  runTransaction,
  serverTimestamp,
  onDisconnect,
} from 'firebase/database';
import { db } from '../firebase.js';
import {
  genCode,
  dealHands,
  rankRound,
  shuffle,
  MIN_PLAYERS,
  MAX_PLAYERS,
} from './gameLogic.js';

const pubRef = (code, path = '') => ref(db, `rooms/${code}/pub${path ? '/' + path : ''}`);

function cleanName(name) {
  return (name || '').trim().replace(/\s+/g, ' ').slice(0, 14) || 'Player';
}

/** Creates a room with a fresh unique code and returns the code. */
export async function createRoom({ uid, name, avatar }) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = genCode();
    const snap = await get(pubRef(code, 'hostId'));
    if (snap.exists()) continue;
    await update(ref(db), {
      [`rooms/${code}/pub/hostId`]: uid,
      [`rooms/${code}/pub/createdAt`]: serverTimestamp(),
      [`rooms/${code}/pub/status`]: 'lobby',
      [`rooms/${code}/pub/round`]: 0,
      [`rooms/${code}/pub/players/${uid}`]: {
        name: cleanName(name),
        avatar,
        joinedAt: serverTimestamp(),
        online: true,
      },
    });
    return code;
  }
  throw new Error('Could not create a room. Please try again.');
}

/** Joins (or silently re-joins) a room. Throws a friendly Error when impossible. */
export async function joinRoom({ code, uid, name, avatar }) {
  const snap = await get(pubRef(code));
  if (!snap.exists() || !snap.val().hostId) throw new Error('Room not found. Check the code and try again.');
  const room = snap.val();
  const players = room.players || {};
  const already = !!players[uid];
  if (!already) {
    if (room.status !== 'lobby') throw new Error('That game has already started.');
    if (Object.keys(players).length >= MAX_PLAYERS) throw new Error('Room is full (10/10).');
  }
  await update(ref(db), {
    [`rooms/${code}/pub/players/${uid}/name`]: cleanName(name),
    [`rooms/${code}/pub/players/${uid}/avatar`]: avatar,
    [`rooms/${code}/pub/players/${uid}/online`]: true,
    ...(already ? {} : { [`rooms/${code}/pub/players/${uid}/joinedAt`]: serverTimestamp() }),
  });
  return code;
}

/** Marks the player online now and offline automatically when they disconnect. */
export function setupPresence(code, uid) {
  const onlineRef = ref(db, `rooms/${code}/pub/players/${uid}/online`);
  set(onlineRef, true).catch(() => {});
  onDisconnect(onlineRef)
    .set(false)
    .catch(() => {});
  return () => {
    onDisconnect(onlineRef).cancel().catch(() => {});
  };
}

/**
 * Leaves the room. In the lobby the player is removed (and host passes to
 * someone else). Mid-game they just go offline so they can re-join with the code.
 */
export async function leaveRoom({ code, uid, pub }) {
  if (!pub) return;
  const players = pub.players || {};
  if (pub.status === 'lobby') {
    const others = Object.keys(players).filter((id) => id !== uid);
    const updates = { [`rooms/${code}/pub/players/${uid}`]: null };
    if (pub.hostId === uid && others.length > 0) {
      updates[`rooms/${code}/pub/hostId`] = others[0];
    }
    await update(ref(db), updates);
  } else {
    const updates = { [`rooms/${code}/pub/players/${uid}/online`]: false };
    // Leaving a running game ends it for everyone (final scoreboard is shown).
    if (pub.status !== 'ended') updates[`rooms/${code}/pub/status`] = 'ended';
    await update(ref(db), updates);
  }
}

/** Ends the match for everyone and shows the final scoreboard. Safe to call repeatedly. */
export async function endMatch({ code }) {
  await set(ref(db, `rooms/${code}/pub/status`), 'ended');
}

function dealUpdates(code, order) {
  const hands = dealHands(order);
  const updates = {};
  order.forEach((id) => {
    updates[`rooms/${code}/hands/${id}`] = hands[id];
    updates[`rooms/${code}/pending/${id}`] = null;
  });
  return updates;
}

/** Host only: shuffle seating, deal 4 chits each, begin round 1. */
export async function startGame({ code, pub }) {
  const ids = Object.keys(pub.players || {});
  if (ids.length < MIN_PLAYERS) throw new Error(`Need at least ${MIN_PLAYERS} players.`);
  if (ids.length > MAX_PLAYERS) throw new Error(`Max ${MAX_PLAYERS} players.`);
  const order = shuffle(ids);
  await update(ref(db), {
    ...dealUpdates(code, order),
    [`rooms/${code}/pub/order`]: order,
    [`rooms/${code}/pub/status`]: 'playing',
    [`rooms/${code}/pub/round`]: 1,
    [`rooms/${code}/pub/startIdx`]: 0,
    [`rooms/${code}/pub/turn`]: 0,
    [`rooms/${code}/pub/passCount`]: 0,
    [`rooms/${code}/pub/lastPass`]: null,
    [`rooms/${code}/pub/race`]: null,
    [`rooms/${code}/pub/taps`]: null,
    [`rooms/${code}/pub/rounds`]: null,
  });
}

/** Host only: next round – fresh deal, the starting player rotates. */
export async function nextRound({ code, pub }) {
  const order = pub.order;
  const round = (pub.round || 1) + 1;
  const startIdx = (round - 1) % order.length;
  await update(ref(db), {
    ...dealUpdates(code, order),
    [`rooms/${code}/pub/status`]: 'playing',
    [`rooms/${code}/pub/round`]: round,
    [`rooms/${code}/pub/startIdx`]: startIdx,
    [`rooms/${code}/pub/turn`]: startIdx,
    [`rooms/${code}/pub/passCount`]: 0,
    [`rooms/${code}/pub/lastPass`]: null,
    [`rooms/${code}/pub/race`]: null,
    [`rooms/${code}/pub/taps`]: null,
  });
}

/** Host only: re-deal the current round (use if someone got stuck / left). */
export async function redealRound({ code, pub }) {
  const order = pub.order;
  const startIdx = ((pub.round || 1) - 1) % order.length;
  await update(ref(db), {
    ...dealUpdates(code, order),
    [`rooms/${code}/pub/status`]: 'playing',
    [`rooms/${code}/pub/turn`]: startIdx,
    [`rooms/${code}/pub/passCount`]: 0,
    [`rooms/${code}/pub/lastPass`]: null,
    [`rooms/${code}/pub/race`]: null,
    [`rooms/${code}/pub/taps`]: null,
  });
}

/** Host only: return everyone to the lobby and wipe scores. */
export async function backToLobby({ code, pub }) {
  const updates = {
    [`rooms/${code}/pub/status`]: 'lobby',
    [`rooms/${code}/pub/round`]: 0,
    [`rooms/${code}/pub/race`]: null,
    [`rooms/${code}/pub/taps`]: null,
    [`rooms/${code}/pub/rounds`]: null,
    [`rooms/${code}/pub/lastPass`]: null,
    [`rooms/${code}/pub/passCount`]: 0,
  };
  (pub.order || []).forEach((id) => {
    updates[`rooms/${code}/hands/${id}`] = null;
    updates[`rooms/${code}/pending/${id}`] = null;
  });
  await update(ref(db), updates);
}

/**
 * Active player passes one chit to the next player in the circle.
 * `combined` = my hand + any chit still pending for me, `index` = chit to pass.
 */
export async function passChit({ code, uid, pub, combined, index }) {
  const order = pub.order;
  const myIdx = order.indexOf(uid);
  const nextIdx = (myIdx + 1) % order.length;
  const nextUid = order[nextIdx];
  const chosen = combined[index];
  const remaining = combined.filter((_, i) => i !== index);
  await update(ref(db), {
    [`rooms/${code}/hands/${uid}`]: remaining,
    [`rooms/${code}/pending/${uid}`]: null,
    [`rooms/${code}/pending/${nextUid}`]: chosen,
    [`rooms/${code}/pub/turn`]: nextIdx,
    [`rooms/${code}/pub/passCount`]: (pub.passCount || 0) + 1,
    [`rooms/${code}/pub/lastPass`]: { from: uid, to: nextUid },
  });
}

/**
 * First claimer wins the slot (transaction), then the room flips to TAP RACE.
 * Returns true if this player got the claim.
 */
export async function claimWin({ code, uid, cat }) {
  const result = await runTransaction(pubRef(code, 'race'), (cur) => {
    if (cur) return undefined; // someone else was faster
    return { by: uid, cat, at: serverTimestamp() };
  });
  if (!result.committed) return false;
  await update(ref(db), {
    [`rooms/${code}/pub/status`]: 'race',
    [`rooms/${code}/pub/taps/${uid}`]: serverTimestamp(),
  });
  return true;
}

/** Records this player's tap with the server timestamp (only the first tap counts). */
export async function tapNow({ code, uid }) {
  await set(pubRef(code, `taps/${uid}`), serverTimestamp()).catch(() => {});
}

/**
 * Ends the race. Safe to call from every client – a transaction guarantees
 * only the first call writes the result; the rest are ignored.
 */
export async function finalizeRound({ code, pub }) {
  const round = pub.round;
  // Re-read taps from the server so we rank on authoritative timestamps.
  const [tapsSnap, raceSnap] = await Promise.all([get(pubRef(code, 'taps')), get(pubRef(code, 'race'))]);
  const ranking = rankRound({
    order: pub.order,
    race: raceSnap.val() || pub.race,
    taps: tapsSnap.val() || {},
  });
  const points = {};
  ranking.forEach((r) => {
    points[r.uid] = r.points;
  });
  const payload = {
    ranking: ranking.map((r) => r.uid),
    tappedAt: Object.fromEntries(ranking.map((r) => [r.uid, r.tappedAt])),
    points,
    winner: ranking[0].uid,
    loser: ranking[ranking.length - 1].uid,
    finishedAt: Date.now(),
  };
  await runTransaction(pubRef(code, `rounds/${round}`), (cur) => (cur ? undefined : payload));
}

export { remove };
