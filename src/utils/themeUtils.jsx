// Bespoke Executive Duotone Themes & Vector Illustrations for Classrooms
export const THEMES = [
  {
    id: 'tech',
    name: 'Computer Science & Technology',
    headerBg: 'bg-gradient-to-br from-emerald-950 via-slate-900 to-zinc-950',
    textColor: 'text-white',
    avatarBg: 'bg-emerald-950 text-emerald-300 border border-emerald-500/30',
    avatarText: 'text-emerald-300',
    chipBg: 'bg-emerald-50 border-emerald-200/70',
    chipText: 'text-emerald-900',
    accentColor: '#10b981',
    pastelFolderBg: 'bg-[#D8ECFC]',
    pastelNoteBg: 'bg-[#ECE899]',
    pastelIconBg: 'bg-[#9FB7F2]',
    pastelBadgeBg: 'bg-white/75 text-[#192841]',
    svg: (
      <svg className="h-full w-auto text-emerald-300" fill="none" viewBox="0 0 180 140">
        {/* Terminal frame & prompt */}
        <rect x="25" y="20" width="135" height="95" rx="8" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.8" />
        <line x1="25" y1="42" x2="160" y2="42" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.6" />
        <circle cx="37" cy="31" r="2.5" fill="currentColor" fillOpacity="0.7" />
        <circle cx="47" cy="31" r="2.5" fill="currentColor" fillOpacity="0.7" />
        <circle cx="57" cy="31" r="2.5" fill="currentColor" fillOpacity="0.7" />
        {/* Command line & code nodes */}
        <path d="M40 60 L48 67 L40 74" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="55" y1="74" x2="75" y2="74" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        {/* Circuit traces */}
        <path d="M100 62 H125 V78 H145" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="100" cy="62" r="3" fill="currentColor" />
        <circle cx="145" cy="78" r="3" fill="currentColor" />
        <path d="M85 92 H110 V102 H135" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="135" cy="102" r="2.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'math',
    name: 'Mathematics & Physics',
    headerBg: 'bg-gradient-to-br from-indigo-950 via-slate-900 to-zinc-950',
    textColor: 'text-white',
    avatarBg: 'bg-indigo-950 text-indigo-300 border border-indigo-500/30',
    avatarText: 'text-indigo-300',
    chipBg: 'bg-indigo-50 border-indigo-200/70',
    chipText: 'text-indigo-900',
    accentColor: '#6366f1',
    pastelFolderBg: 'bg-[#FBD4D3]',
    pastelNoteBg: 'bg-[#F7BCBE]',
    pastelIconBg: 'bg-[#CE836B]',
    pastelBadgeBg: 'bg-white/75 text-[#192841]',
    svg: (
      <svg className="h-full w-auto text-indigo-300" fill="none" viewBox="0 0 180 140">
        {/* Coordinate grid */}
        <line x1="30" y1="120" x2="30" y2="20" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.7" />
        <line x1="30" y1="120" x2="160" y2="120" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.7" />
        {/* Sine wave oscillation */}
        <path d="M30 75 Q 60 25, 95 75 T 160 75" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        {/* Geometric golden ratio triangle & circle */}
        <polygon points="90,30 145,115 50,115" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2" strokeOpacity="0.8" />
        <circle cx="95" cy="75" r="28" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.5" />
        <circle cx="90" cy="30" r="3" fill="currentColor" />
        <circle cx="145" cy="115" r="3" fill="currentColor" />
        <circle cx="50" cy="115" r="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'science',
    name: 'Natural Sciences & Chemistry',
    headerBg: 'bg-gradient-to-br from-teal-950 via-slate-900 to-zinc-950',
    textColor: 'text-white',
    avatarBg: 'bg-teal-950 text-teal-300 border border-teal-500/30',
    avatarText: 'text-teal-300',
    chipBg: 'bg-teal-50 border-teal-200/70',
    chipText: 'text-teal-900',
    accentColor: '#14b8a6',
    pastelFolderBg: 'bg-[#FEF8D3]',
    pastelNoteBg: 'bg-[#7BB8EC]',
    pastelIconBg: 'bg-[#D4D27B]',
    pastelBadgeBg: 'bg-white/75 text-[#192841]',
    svg: (
      <svg className="h-full w-auto text-teal-300" fill="none" viewBox="0 0 180 140">
        {/* Hexagonal molecular lattice */}
        <polygon points="110,25 135,38 135,68 110,82 85,68 85,38" stroke="currentColor" strokeWidth="2" />
        <polygon points="60,68 85,82 85,112 60,126 35,112 35,82" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.8" />
        <line x1="110" y1="82" x2="110" y2="110" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
        {/* Orbiting particles */}
        <ellipse cx="110" cy="55" rx="35" ry="12" stroke="currentColor" strokeWidth="1" transform="rotate(-30 110 55)" strokeOpacity="0.6" />
        <circle cx="135" cy="38" r="3.5" fill="currentColor" />
        <circle cx="85" cy="68" r="3.5" fill="currentColor" />
        <circle cx="60" cy="126" r="3" fill="currentColor" />
        <circle cx="110" cy="55" r="4.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'literature',
    name: 'Literature & Philosophy',
    headerBg: 'bg-gradient-to-br from-purple-950 via-slate-900 to-zinc-950',
    textColor: 'text-white',
    avatarBg: 'bg-purple-950 text-purple-300 border border-purple-500/30',
    avatarText: 'text-purple-300',
    chipBg: 'bg-purple-50 border-purple-200/70',
    chipText: 'text-purple-900',
    accentColor: '#a855f7',
    pastelFolderBg: 'bg-[#EAE4FC]',
    pastelNoteBg: 'bg-[#CFC2FA]',
    pastelIconBg: 'bg-[#8F7AE8]',
    pastelBadgeBg: 'bg-white/75 text-[#192841]',
    svg: (
      <svg className="h-full w-auto text-purple-300" fill="none" viewBox="0 0 180 140">
        {/* Open book folio */}
        <path d="M35 50 Q 90 28, 90 115 Q 35 95, 35 50 Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <path d="M145 50 Q 90 28, 90 115 Q 145 95, 145 50 Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        {/* Page text lines */}
        <line x1="48" y1="65" x2="78" y2="60" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />
        <line x1="48" y1="78" x2="75" y2="73" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />
        <line x1="102" y1="60" x2="132" y2="65" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />
        <line x1="105" y1="73" x2="132" y2="78" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />
        {/* Quill flourish */}
        <path d="M140 25 C130 40, 120 70, 95 105" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="140" cy="25" r="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'history',
    name: 'History & Humanities',
    headerBg: 'bg-gradient-to-br from-stone-900 via-zinc-900 to-amber-950/70',
    textColor: 'text-white',
    avatarBg: 'bg-stone-900 text-amber-300 border border-amber-500/30',
    avatarText: 'text-amber-300',
    chipBg: 'bg-amber-50 border-amber-200/70',
    chipText: 'text-amber-900',
    accentColor: '#f59e0b',
    pastelFolderBg: 'bg-[#FEF0D5]',
    pastelNoteBg: 'bg-[#F8D99B]',
    pastelIconBg: 'bg-[#D69B3A]',
    pastelBadgeBg: 'bg-white/75 text-[#192841]',
    svg: (
      <svg className="h-full w-auto text-amber-300" fill="none" viewBox="0 0 180 140">
        {/* Classical Parthenon / Column façade */}
        <line x1="30" y1="35" x2="150" y2="35" stroke="currentColor" strokeWidth="2" />
        <polygon points="30,35 90,18 150,35" stroke="currentColor" strokeWidth="1.8" />
        <line x1="30" y1="115" x2="150" y2="115" stroke="currentColor" strokeWidth="2.5" />
        {/* Fluted architectural pillars */}
        <line x1="48" y1="37" x2="48" y2="113" stroke="currentColor" strokeWidth="3" />
        <line x1="76" y1="37" x2="76" y2="113" stroke="currentColor" strokeWidth="3" />
        <line x1="104" y1="37" x2="104" y2="113" stroke="currentColor" strokeWidth="3" />
        <line x1="132" y1="37" x2="132" y2="113" stroke="currentColor" strokeWidth="3" />
        {/* Compass arc */}
        <circle cx="90" cy="75" r="35" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 3" strokeOpacity="0.5" />
      </svg>
    ),
  },
  {
    id: 'arts',
    name: 'Design & Visual Arts',
    headerBg: 'bg-gradient-to-br from-rose-950 via-slate-900 to-zinc-950',
    textColor: 'text-white',
    avatarBg: 'bg-rose-950 text-rose-300 border border-rose-500/30',
    avatarText: 'text-rose-300',
    chipBg: 'bg-rose-50 border-rose-200/70',
    chipText: 'text-rose-900',
    accentColor: '#f43f5e',
    pastelFolderBg: 'bg-[#DCF5EA]',
    pastelNoteBg: 'bg-[#AEE5CC]',
    pastelIconBg: 'bg-[#56AC85]',
    pastelBadgeBg: 'bg-white/75 text-[#192841]',
    svg: (
      <svg className="h-full w-auto text-rose-300" fill="none" viewBox="0 0 180 140">
        {/* Fluid Bézier curve & control handles */}
        <path d="M30 115 C 45 40, 115 30, 150 100" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="45" y1="40" x2="115" y2="30" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx="45" cy="40" r="3.5" fill="currentColor" />
        <circle cx="115" cy="30" r="3.5" fill="currentColor" />
        {/* Palette wells */}
        <circle cx="70" cy="85" r="8" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="95" cy="95" r="6" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="120" cy="85" r="8" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
];

/**
 * Intelligent theme selector.
 * Matches subject or title keywords to appropriate thematic illustrations,
 * or derives a stable, deterministic theme by ID / index.
 */
export function getCourseTheme(courseIdOrIndex, subjectOrName = '') {
  const query = (typeof subjectOrName === 'string' ? subjectOrName : '').toLowerCase();

  if (query) {
    if (/(code|tech|prog|comp|software|web|dev|algo|data)/i.test(query)) {
      return THEMES[0]; // Tech
    }
    if (/(math|calc|physic|algebra|geom|stat)/i.test(query)) {
      return THEMES[1]; // Math
    }
    if (/(scien|chem|bio|natur|med|eco|env)/i.test(query)) {
      return THEMES[2]; // Science
    }
    if (/(lit|read|writ|eng|philos|lang|essay)/i.test(query)) {
      return THEMES[3]; // Literature
    }
    if (/(hist|social|civic|geog|gov|law)/i.test(query)) {
      return THEMES[4]; // History
    }
    if (/(art|design|draw|paint|photo|media|music)/i.test(query)) {
      return THEMES[5]; // Arts
    }
  }

  if (typeof courseIdOrIndex === 'number') {
    return THEMES[Math.abs(courseIdOrIndex) % THEMES.length];
  }

  if (typeof courseIdOrIndex === 'string') {
    let hash = 0;
    for (let i = 0; i < courseIdOrIndex.length; i++) {
      hash = (hash * 31 + courseIdOrIndex.charCodeAt(i)) >>> 0;
    }
    return THEMES[hash % THEMES.length];
  }

  return THEMES[0];
}

export function getPastelSlotTheme(index = 0) {
  return THEMES[Math.abs(index) % THEMES.length];
}
