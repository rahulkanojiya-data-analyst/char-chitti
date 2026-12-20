// Pure game helpers: categories, deck, dealing, win detection, ranking and scoring.

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
export const TAP_TIMEOUT_MS = 15000;
// A player offline for this long ends the whole match (short network blips are forgiven).
export const OFFLINE_GRACE_MS = 8000;

// 10 categories so rooms of up to 10 players each get unique chit types.
// A room with N players uses the first N categories (4 identical chits each).
export const CATEGORIES = [
  { id: 'samosa', label: 'Samosa', emoji: '🥟', from: '#ffcf66', to: '#f59e0b', ink: '#7a3e00' },
  { id: 'chai', label: 'Chai', emoji: '☕', from: '#d9a47a', to: '#a8643a', ink: '#4a2511' },
  { id: 'rickshaw', label: 'Rickshaw', emoji: '🛺', from: '#fff176', to: '#fbc02d', ink: '#5d4300' },
  { id: 'bollywood', label: 'Bollywood', emoji: '💃', from: '#ff9ac7', to: '#e91e8c', ink: '#5e0a3a' },
  { id: 'cricket', label: 'Cricket', emoji: '🏏', from: '#8fd3ff', to: '#2196f3', ink: '#0b2f57' },
  { id: 'monsoon', label: 'Monsoon', emoji: '🌧️', from: '#b7c7d9', to: '#5f7d99', ink: '#14263a' },
  { id: 'jalebi', label: 'Jalebi', emoji: '🍥', from: '#ffb27a', to: '#ff6d1f', ink: '#5a2200' },
  { id: 'mango', label: 'Mango', emoji: '🥭', from: '#b4f08a', to: '#4caf50', ink: '#10350f' },
  { id: 'patang', label: 'Patang', emoji: '🪁', from: '#d0b0ff', to: '#8e44ec', ink: '#2c0f5c' },
  { id: 'dhol', label: 'Dhol', emoji: '🥁', from: '#ff8a80', to: '#d32f2f', ink: '#4d0a0a' },
];

export const CAT_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function genCode(len = 6) {
  let out = '';
  for (let i = 0; i < len; i++) out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return out;
}

export function normalizeCode(raw) {
  return (raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 4 identical chits per player → N players = 4N chits over N categories. */
export function buildDeck(playerCount) {
  const deck = [];
  for (let i = 0; i < playerCount; i++) {
    for (let k = 0; k < 4; k++) deck.push(CATEGORIES[i].id);
  }
  return shuffle(deck);
}

/** Returns { uid: [catId x4] } for every uid in `order`. */
export function dealHands(order) {
  const deck = buildDeck(order.length);
  const hands = {};
  order.forEach((uid, i) => {
    hands[uid] = deck.slice(i * 4, i * 4 + 4);
  });
  return hands;
}

/** Category id the hand holds 4 of (or null). */
export function findWinningCategory(hand) {
  const counts = {};
  for (const c of hand) {
    counts[c] = (counts[c] || 0) + 1;
    if (counts[c] >= 4) return c;
  }
  return null;
}

/** Points: 1st = 100 ... last = 0, evenly spread (6 players → 100,80,60,40,20,0). */
export function pointsForRank(rank, n) {
  if (n <= 1) return 100;
  return Math.round((100 * (n - 1 - rank)) / (n - 1));
}

/**
 * Finishing order. The claimer is always 1st; everyone else is ordered by the
 * Firebase server timestamp of their tap. Players who never tapped go last.
 */
export function rankRound({ order, race, taps }) {
  const claimer = race?.by;
  const tapMap = taps || {};
  const rows = order.map((uid) => ({
    uid,
    tappedAt: typeof tapMap[uid] === 'number' ? tapMap[uid] : null,
    isClaimer: uid === claimer,
  }));
  rows.sort((a, b) => {
    if (a.isClaimer !== b.isClaimer) return a.isClaimer ? -1 : 1;
    const at = a.tappedAt ?? Infinity;
    const bt = b.tappedAt ?? Infinity;
    if (at !== bt) return at - bt;
    return a.uid < b.uid ? -1 : 1;
  });
  const n = rows.length;
  return rows.map((r, i) => ({
    ...r,
    rank: i,
    points: r.tappedAt === null && !r.isClaimer ? 0 : pointsForRank(i, n),
  }));
}

/** Sum of points over all finished rounds → { uid: total } */
export function computeTotals(rounds) {
  const totals = {};
  Object.values(rounds || {}).forEach((r) => {
    Object.entries(r.points || {}).forEach(([uid, p]) => {
      totals[uid] = (totals[uid] || 0) + p;
    });
  });
  return totals;
}

/** Shared "funny" lines, picked deterministically so every client shows the same one. */
const WIN_LINES = [
  '{n} has the reflexes of a caffeinated cheetah! ⚡',
  '{n} stuck the landing. Chit Champion! 🏆',
  '{n} was born ready. Absolute legend! 🎉',
  '{n} collected four chits like a pro. Respect! 🫡',
];
const SLOW_LINES = [
  '{n} was busy checking Instagram. 📱',
  '{n} tapped at the speed of a government office. 🐌',
  '{n} was thinking about samosas. 🥟',
  '{n} blinked and the round was gone. 😵',
  '{n} is now officially the Slowpoke of the Table. 🐢',
];
const MISSED_LINES = [
  '{n} never even tapped! Fell asleep? 😴',
  '{n} vanished like Wi-Fi in a lift. 📶',
];

export function pickLine(kind, seed, name) {
  const list = kind === 'win' ? WIN_LINES : kind === 'missed' ? MISSED_LINES : SLOW_LINES;
  return list[Math.abs(seed) % list.length].replace('{n}', name);
}
