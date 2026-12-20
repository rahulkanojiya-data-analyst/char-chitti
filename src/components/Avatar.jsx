import React from 'react';

// 14 funny hand-drawn SVG characters. Each is drawn in a 100x100 box.
export const AVATARS = [
  { id: 'villain', title: 'Dramatic Villain' },
  { id: 'student', title: 'Sleepy Student' },
  { id: 'mirchi', title: 'Spicy Mirchi' },
  { id: 'alien', title: 'Confused Alien' },
  { id: 'dadi', title: 'Cool Dadi' },
  { id: 'chai', title: 'Chai Addict' },
  { id: 'panipuri', title: 'Pani Puri Pro' },
  { id: 'uncle', title: 'Cricket Uncle' },
  { id: 'hero', title: 'Filmy Hero' },
  { id: 'rickshaw', title: 'Rickshaw Bhaiya' },
  { id: 'selfie', title: 'Selfie Queen' },
  { id: 'monsoon', title: 'Monsoon Mood' },
  { id: 'robot', title: 'Disco Robot' },
  { id: 'monkey', title: 'Naughty Monkey' },
];

export const avatarTitle = (id) => AVATARS.find((a) => a.id === id)?.title || 'Mystery Guest';

const Eyes = ({ y = 52, gap = 11, r = 4.2, fill = '#222' }) => (
  <g>
    <circle cx={50 - gap} cy={y} r={r} fill="#fff" stroke="#222" strokeWidth="1.2" />
    <circle cx={50 + gap} cy={y} r={r} fill="#fff" stroke="#222" strokeWidth="1.2" />
    <circle cx={50 - gap + 0.8} cy={y + 0.6} r={r * 0.5} fill={fill} />
    <circle cx={50 + gap + 0.8} cy={y + 0.6} r={r * 0.5} fill={fill} />
  </g>
);

const Smile = ({ y = 66, w = 9, depth = 8, color = '#7a1f1f' }) => (
  <path
    d={`M ${50 - w} ${y} Q 50 ${y + depth} ${50 + w} ${y}`}
    fill="none"
    stroke={color}
    strokeWidth="2.6"
    strokeLinecap="round"
  />
);

function Art({ id }) {
  switch (id) {
    case 'villain':
      return (
        <g>
          <path d="M18 100 L28 78 L50 90 L72 78 L82 100 Z" fill="#1b1030" />
          <path d="M28 78 L50 90 L72 78 L66 70 L34 70 Z" fill="#8b1a3a" />
          <circle cx="50" cy="52" r="27" fill="#f1d9c4" />
          <path d="M26 40 Q30 18 40 26 Q44 14 50 24 Q56 14 60 26 Q70 18 74 40 Q50 26 26 40Z" fill="#1b1030" />
          <path d="M33 44 L45 49" stroke="#1b1030" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M67 44 L55 49" stroke="#1b1030" strokeWidth="3.4" strokeLinecap="round" />
          <Eyes y={53} r={3.6} fill="#b00020" />
          <path d="M34 63 Q42 58 50 63 Q58 58 66 63 Q58 66 50 65 Q42 66 34 63Z" fill="#1b1030" />
          <path d="M34 63 Q28 58 30 54" fill="none" stroke="#1b1030" strokeWidth="2" />
          <path d="M66 63 Q72 58 70 54" fill="none" stroke="#1b1030" strokeWidth="2" />
          <path d="M44 72 Q50 69 56 72" fill="none" stroke="#7a1f1f" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M33 26 L28 12 L40 22Z M67 26 L72 12 L60 22Z" fill="#d11a3c" />
        </g>
      );
    case 'student':
      return (
        <g>
          <circle cx="50" cy="56" r="27" fill="#f4c9a0" />
          <path d="M23 48 Q22 30 50 30 Q78 30 77 48 Q50 38 23 48Z" fill="#3a2a1d" />
          <path d="M14 30 L50 16 L86 30 L50 44 Z" fill="#232b6b" transform="rotate(-8 50 30)" />
          <path d="M72 32 L80 50" stroke="#ffd34d" strokeWidth="2.2" />
          <circle cx="80" cy="52" r="3" fill="#ffd34d" />
          <path d="M34 55 Q39 59 44 55" stroke="#222" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M56 55 Q61 59 66 55" stroke="#222" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <ellipse cx="50" cy="70" rx="5" ry="4" fill="#7a1f1f" />
          <path d="M55 72 Q57 82 54 86" stroke="#7ec8ff" strokeWidth="3" fill="none" strokeLinecap="round" />
          <text x="72" y="24" fontSize="13" fontWeight="700" fill="#fff">Z</text>
          <text x="82" y="14" fontSize="9" fontWeight="700" fill="#fff">z</text>
        </g>
      );
    case 'mirchi':
      return (
        <g>
          <path d="M50 14 Q56 6 62 10 Q56 14 54 22 Z" fill="#2e9e3a" />
          <path d="M32 24 Q50 14 68 24 Q84 46 70 72 Q60 92 50 94 Q38 88 30 70 Q18 46 32 24Z" fill="#e8281e" />
          <path d="M38 28 Q44 24 50 26" stroke="#ff8f80" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M36 46 L46 50" stroke="#5a0600" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M64 46 L54 50" stroke="#5a0600" strokeWidth="3.4" strokeLinecap="round" />
          <Eyes y={54} gap={9} r={3.8} />
          <path d="M38 66 Q50 82 62 66 Z" fill="#fff" stroke="#5a0600" strokeWidth="2" />
          <path d="M42 66 V72 M50 66 V76 M58 66 V72" stroke="#5a0600" strokeWidth="1.2" />
          <path d="M20 40 Q14 30 20 22 Q22 32 28 34Z M80 40 Q86 30 80 22 Q78 32 72 34Z" fill="#ff9f1c" />
        </g>
      );
    case 'alien':
      return (
        <g>
          <path d="M40 26 Q34 10 26 8 M60 26 Q66 10 74 8" stroke="#2e7d32" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="26" cy="8" r="4.5" fill="#ffeb3b" />
          <circle cx="74" cy="8" r="4.5" fill="#ffeb3b" />
          <path d="M50 22 Q82 24 78 56 Q74 84 50 88 Q26 84 22 56 Q18 24 50 22Z" fill="#7be07b" />
          <ellipse cx="38" cy="52" rx="9" ry="12" fill="#101820" transform="rotate(-18 38 52)" />
          <ellipse cx="62" cy="52" rx="9" ry="12" fill="#101820" transform="rotate(18 62 52)" />
          <circle cx="35" cy="48" r="2.6" fill="#fff" />
          <circle cx="59" cy="48" r="2.6" fill="#fff" />
          <path d="M42 74 Q46 70 50 74 Q54 78 58 74" stroke="#1d4d20" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <text x="68" y="30" fontSize="20" fontWeight="700" fill="#fff" stroke="#6a1b9a" strokeWidth="0.8">?</text>
        </g>
      );
    case 'dadi':
      return (
        <g>
          <circle cx="50" cy="20" r="11" fill="#d9d9e0" />
          <circle cx="50" cy="56" r="28" fill="#e9b98f" />
          <path d="M23 50 Q24 26 50 28 Q76 26 77 50 Q64 36 50 38 Q36 36 23 50Z" fill="#d9d9e0" />
          <rect x="26" y="45" width="48" height="14" rx="7" fill="#111" />
          <rect x="29" y="47" width="18" height="9" rx="4" fill="#2a3a55" />
          <rect x="53" y="47" width="18" height="9" rx="4" fill="#2a3a55" />
          <path d="M31 49 L38 49" stroke="#8fb4ff" strokeWidth="1.6" />
          <circle cx="50" cy="38" r="2.6" fill="#d11a3c" />
          <Smile y={68} w={10} depth={8} />
          <path d="M20 66 Q18 76 28 78 M80 66 Q82 76 72 78" stroke="#ffd34d" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M26 86 Q50 96 74 86 L78 100 L22 100Z" fill="#ff7b25" />
        </g>
      );
    case 'chai':
      return (
        <g>
          <circle cx="50" cy="58" r="27" fill="#f2c29b" />
          <path d="M24 48 Q26 34 50 34 Q74 34 76 48 Q50 40 24 48Z" fill="#2b1b12" />
          <path d="M32 16 Q28 10 34 6 M44 16 Q40 8 46 3 M56 16 Q52 10 58 6" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.85" />
          <path d="M30 20 H70 L66 36 Q50 42 34 36 Z" fill="#b56a3a" />
          <rect x="28" y="18" width="44" height="5" rx="2.5" fill="#e9a36c" />
          <path d="M70 24 Q82 26 76 34" fill="none" stroke="#b56a3a" strokeWidth="3" />
          <circle cx="38" cy="56" r="6" fill="#fff" stroke="#222" strokeWidth="1.2" />
          <circle cx="62" cy="56" r="6" fill="#fff" stroke="#222" strokeWidth="1.2" />
          <circle cx="38" cy="56" r="3.4" fill="#222" />
          <circle cx="62" cy="56" r="3.4" fill="#222" />
          <circle cx="39" cy="55" r="1.1" fill="#fff" />
          <circle cx="63" cy="55" r="1.1" fill="#fff" />
          <path d="M36 68 Q50 84 64 68 Z" fill="#7a1f1f" />
          <path d="M40 70 Q50 74 60 70" stroke="#fff" strokeWidth="3" fill="none" />
        </g>
      );
    case 'panipuri':
      return (
        <g>
          <circle cx="50" cy="56" r="30" fill="#f0b64a" />
          <circle cx="50" cy="56" r="30" fill="none" stroke="#c78a1f" strokeWidth="2.5" strokeDasharray="3 4" />
          <ellipse cx="50" cy="30" rx="16" ry="6" fill="#5f3a12" />
          <path d="M34 28 Q50 8 66 28 Q50 38 34 28Z" fill="#7ed957" />
          <circle cx="44" cy="22" r="3" fill="#b8f08c" />
          <circle cx="58" cy="19" r="2.4" fill="#b8f08c" />
          <Eyes y={54} gap={10} r={4.4} />
          <ellipse cx="50" cy="70" rx="7" ry="6" fill="#7a1f1f" />
          <ellipse cx="50" cy="73" rx="4" ry="2.6" fill="#ff7a8a" />
          <circle cx="32" cy="64" r="4" fill="#ff9a8a" opacity="0.7" />
          <circle cx="68" cy="64" r="4" fill="#ff9a8a" opacity="0.7" />
        </g>
      );
    case 'uncle':
      return (
        <g>
          <circle cx="50" cy="58" r="27" fill="#d9a47a" />
          <path d="M22 46 Q24 22 50 22 Q76 22 78 46 Z" fill="#1976d2" />
          <path d="M18 46 H86 Q88 52 78 52 H22 Q14 52 18 46Z" fill="#0d47a1" />
          <circle cx="50" cy="22" r="3.4" fill="#fff" />
          <Eyes y={58} r={3.8} />
          <path d="M30 70 Q38 62 50 68 Q62 62 70 70 Q60 74 50 71 Q40 74 30 70Z" fill="#26170f" />
          <path d="M42 78 Q50 84 58 78" fill="none" stroke="#7a1f1f" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M80 70 L92 94" stroke="#c98a4b" strokeWidth="6" strokeLinecap="round" />
          <path d="M80 70 L84 78" stroke="#8a5a2b" strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    case 'hero':
      return (
        <g>
          <circle cx="50" cy="58" r="27" fill="#f1c7a0" />
          <path d="M22 50 Q14 20 42 16 Q64 8 78 30 Q84 44 78 50 Q72 32 50 34 Q32 34 22 50Z" fill="#17120e" />
          <path d="M46 14 Q60 4 70 18" fill="#17120e" />
          <rect x="24" y="48" width="52" height="13" rx="6" fill="#111" />
          <rect x="27" y="50" width="20" height="8" rx="4" fill="#ffd34d" opacity="0.9" />
          <rect x="53" y="50" width="20" height="8" rx="4" fill="#ffd34d" opacity="0.9" />
          <path d="M42 74 Q50 82 58 74" fill="none" stroke="#7a1f1f" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M60 74 L63 72" stroke="#7a1f1f" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M86 24 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2z" fill="#fff6a8" />
          <path d="M12 70 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5 l4 -1.5z" fill="#fff6a8" />
        </g>
      );
    case 'rickshaw':
      return (
        <g>
          <circle cx="50" cy="58" r="27" fill="#c98e63" />
          <path d="M22 46 Q24 24 50 24 Q76 24 78 46 Z" fill="#7a8b3a" />
          <rect x="18" y="44" width="64" height="7" rx="3.5" fill="#5d6b27" />
          <rect x="40" y="30" width="20" height="9" rx="3" fill="#ffe14d" />
          <path d="M44 34 H56" stroke="#222" strokeWidth="2" />
          <Eyes y={58} r={3.8} />
          <path d="M30 70 Q40 66 50 68 Q60 66 70 70 Q66 82 50 82 Q34 82 30 70Z" fill="#3c2a1d" opacity="0.55" />
          <path d="M40 72 Q50 80 60 72" fill="#fff" stroke="#7a1f1f" strokeWidth="2" />
          <path d="M22 88 H78" stroke="#ffcf1f" strokeWidth="8" strokeLinecap="round" />
        </g>
      );
    case 'selfie':
      return (
        <g>
          <path d="M18 60 Q10 20 50 16 Q90 20 82 60 Q86 90 62 90 L38 90 Q14 90 18 60Z" fill="#3b1d4e" />
          <circle cx="50" cy="58" r="25" fill="#f6cfae" />
          <path d="M26 46 Q50 28 74 46 Q60 40 50 42 Q40 40 26 46Z" fill="#3b1d4e" />
          <path d="M70 20 l8 -6 l2 10 l-10 -2z M70 20 l-8 -6 l-2 10 l10 -2z" fill="#ff4f9a" transform="translate(-14 2)" />
          <circle cx="50" cy="22" r="3" fill="#ff4f9a" transform="translate(-14 2)" />
          <path d="M36 54 c0 -5 8 -5 8 0 c0 4 -4 7 -4 7 s-4 -3 -4 -7z" fill="#ff3d71" transform="translate(-2 0)" />
          <path d="M56 54 c0 -5 8 -5 8 0 c0 4 -4 7 -4 7 s-4 -3 -4 -7z" fill="#ff3d71" transform="translate(2 0)" />
          <path d="M40 68 Q50 76 60 68 Z" fill="#7a1f1f" />
          <path d="M46 71 Q50 80 54 71Z" fill="#ff6f91" />
          <circle cx="32" cy="64" r="4" fill="#ff9a9a" opacity="0.65" />
          <circle cx="68" cy="64" r="4" fill="#ff9a9a" opacity="0.65" />
        </g>
      );
    case 'monsoon':
      return (
        <g>
          <path d="M8 40 Q50 -6 92 40 Z" fill="#ff8f00" />
          <path d="M8 40 Q22 34 28 40 Q38 32 50 40 Q62 32 72 40 Q78 34 92 40" fill="#ffb74d" />
          <path d="M50 18 V4" stroke="#6d4c41" strokeWidth="3" strokeLinecap="round" />
          <path d="M50 40 V76" stroke="#6d4c41" strokeWidth="2.4" />
          <circle cx="50" cy="66" r="22" fill="#d7e3ee" />
          <path d="M33 54 L45 58" stroke="#33475b" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M67 54 L55 58" stroke="#33475b" strokeWidth="2.6" strokeLinecap="round" />
          <Eyes y={62} gap={9} r={3.6} fill="#33475b" />
          <path d="M41 78 Q50 72 59 78" fill="none" stroke="#33475b" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M12 52 l-2 8 M24 58 l-2 8 M78 56 l-2 8 M90 50 l-2 8 M84 70 l-2 8" stroke="#4aa3ff" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    case 'robot':
      return (
        <g>
          <path d="M50 22 V8" stroke="#8d99a6" strokeWidth="3" />
          <circle cx="50" cy="7" r="5" fill="#ff3d71" />
          <rect x="22" y="22" width="56" height="56" rx="12" fill="#b9c4cf" stroke="#6b7782" strokeWidth="2.4" />
          <rect x="14" y="40" width="8" height="18" rx="3" fill="#8d99a6" />
          <rect x="78" y="40" width="8" height="18" rx="3" fill="#8d99a6" />
          <rect x="30" y="38" width="16" height="14" rx="3" fill="#0b2239" />
          <rect x="54" y="38" width="16" height="14" rx="3" fill="#0b2239" />
          <rect x="34" y="42" width="8" height="6" fill="#4cf0ff" />
          <rect x="58" y="42" width="8" height="6" fill="#ff4cf0" />
          <rect x="32" y="60" width="36" height="12" rx="3" fill="#0b2239" />
          <path d="M38 60 V72 M44 60 V72 M50 60 V72 M56 60 V72 M62 60 V72" stroke="#b9c4cf" strokeWidth="1.6" />
          <circle cx="30" cy="30" r="2" fill="#ffd34d" />
          <circle cx="70" cy="30" r="2" fill="#4cf0ff" />
        </g>
      );
    case 'monkey':
      return (
        <g>
          <circle cx="20" cy="52" r="11" fill="#8a5a33" />
          <circle cx="80" cy="52" r="11" fill="#8a5a33" />
          <circle cx="20" cy="52" r="6" fill="#f0c9a2" />
          <circle cx="80" cy="52" r="6" fill="#f0c9a2" />
          <circle cx="50" cy="52" r="29" fill="#8a5a33" />
          <path d="M30 46 Q38 34 50 42 Q62 34 70 46 Q74 64 62 74 Q50 82 38 74 Q26 64 30 46Z" fill="#f0c9a2" />
          <Eyes y={52} gap={9} r={4} />
          <circle cx="47" cy="63" r="1.3" fill="#5a3a1c" />
          <circle cx="53" cy="63" r="1.3" fill="#5a3a1c" />
          <path d="M40 68 Q50 76 60 68" fill="#7a1f1f" />
          <path d="M46 71 Q50 80 54 71Z" fill="#ff6f91" />
          <path d="M40 30 Q50 22 60 30" fill="none" stroke="#5a3a1c" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          <circle cx="50" cy="55" r="27" fill="#f1c7a0" />
          <Eyes />
          <Smile />
        </g>
      );
  }
}

const BG = {
  villain: ['#6d3fa0', '#2b1450'],
  student: ['#6fb1ff', '#3f6fd8'],
  mirchi: ['#ffd36b', '#ff8a3d'],
  alien: ['#c9a6ff', '#7e57c2'],
  dadi: ['#ffc6e0', '#ff7eb3'],
  chai: ['#ffe2b8', '#e0a35e'],
  panipuri: ['#b9f0d0', '#43c59e'],
  uncle: ['#b8e0ff', '#5aa9e6'],
  hero: ['#ffa8a8', '#e8505b'],
  rickshaw: ['#fff59d', '#fbc02d'],
  selfie: ['#ffd1f0', '#ff6ec7'],
  monsoon: ['#cfd8dc', '#78909c'],
  robot: ['#d6f5ff', '#4fc3f7'],
  monkey: ['#ffe0b2', '#ff9800'],
};

const BLUSH = ['student', 'dadi', 'chai', 'uncle', 'hero', 'rickshaw', 'monsoon'];

export default function Avatar({ id, size = 64, ring = false, className = '', style }) {
  const [c1, c2] = BG[id] || ['#eee', '#bbb'];
  const gid = `bg-${id}`;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      style={style}
      role="img"
      aria-label={avatarTitle(id)}
    >
      <defs>
        <radialGradient id={gid} cx="35%" cy="30%" r="85%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </radialGradient>
        <filter id={`ol-${id}`} x="-8%" y="-8%" width="116%" height="116%">
          <feMorphology in="SourceAlpha" operator="dilate" radius="1.1" result="d" />
          <feFlood floodColor="#3a2412" floodOpacity="0.9" />
          <feComposite in2="d" operator="in" result="o" />
          <feMerge>
            <feMergeNode in="o" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id={`clip-${id}`}>
          <circle cx="50" cy="50" r="48" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="48" fill={`url(#${gid})`} />
      <g clipPath={`url(#clip-${id})`}>
        <g filter={`url(#ol-${id})`}>
          <Art id={id} />
        </g>
        {BLUSH.includes(id) && (
          <g opacity="0.5">
            <ellipse cx="31" cy="65" rx="4.6" ry="3" fill="#ff6f8a" />
            <ellipse cx="69" cy="65" rx="4.6" ry="3" fill="#ff6f8a" />
          </g>
        )}
        <ellipse cx="33" cy="18" rx="22" ry="9" fill="#fff" opacity="0.28" transform="rotate(-22 33 18)" />
      </g>
      <circle cx="50" cy="50" r="46.5" fill="none" stroke="#fff" strokeWidth="3" opacity="0.9" />
      <circle cx="50" cy="50" r="48" fill="none" stroke={ring ? '#ffd34d' : 'rgba(40,20,0,0.45)'} strokeWidth={ring ? 4.5 : 2.5} />
    </svg>
  );
}
