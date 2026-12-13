// Shared helpers for normalizing, validating, and filtering MongoDB records
// without modifying or inventing database content.

const PLACEHOLDER_PATTERN = /^(zdfgrgh|cx|xfcbcb|fgfgb|fluttrrfghgfbf|fgbgnbi|fhgjhy|test(ing)?(\s+date)?|validation fix test event|dummy|sample|placeholder|tbd|n\/a)$/i;

export const SOCIETY_COLOR_MAP = {
  'Computer Society (CS)': '#0284c7',
  'CS': '#0284c7',
  'IEEE Computer Society': '#0284c7',
  'Antennas & Propagation Society (AP-S)': '#0d9488',
  'AP-S': '#0d9488',
  'APS': '#0d9488',
  'Women in Engineering (WIE)': '#db2777',
  'WIE': '#db2777',
  'Robotics & Automation Society (RAS)': '#7c3aed',
  'RAS': '#7c3aed',
  'Power & Energy Society (PES)': '#16a34a',
  'PES': '#16a34a',
  'Communications Society (ComSoc)': '#2563eb',
  'ComSoc': '#2563eb',
  'Signal Processing Society (SPS)': '#0891b2',
  'SPS': '#0891b2',
  'KEC IEEE SB': '#0F4C5C',
};

export function parseDateSafe(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const cleaned = dateStr.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
  const parsed = Date.parse(cleaned);
  if (!Number.isNaN(parsed)) return new Date(parsed);
  return null;
}

export function isEventCompleted(dateStr, isUpcomingFlag) {
  const parsed = parseDateSafe(dateStr);
  if (parsed) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return parsed < today;
  }
  if (typeof isUpcomingFlag === 'boolean') return !isUpcomingFlag;
  return false;
}

export function isValidDatabaseEvent(ev) {
  if (!ev || typeof ev !== 'object') return false;
  if (ev.isPublished === false) return false;
  const title = (ev.title || '').trim();
  const date = (ev.date || '').trim();
  if (!title || title.length < 3) return false;
  if (PLACEHOLDER_PATTERN.test(title) || /validation fix test/i.test(title)) return false;
  if (!date || PLACEHOLDER_PATTERN.test(date)) return false;
  return true;
}

export function getEventSociety(ev) {
  if (!ev) return 'KEC IEEE SB';
  return (ev.society || ev.tag || 'KEC IEEE SB').trim();
}

export function isAnnouncementActive(item) {
  if (!item || typeof item !== 'object') return false;
  if (item.isPublished === false || item.isActive === false) return false;
  if (item.expiresAt) {
    const exp = new Date(item.expiresAt);
    if (!Number.isNaN(exp.getTime()) && exp.getTime() <= Date.now()) {
      return false;
    }
  }
  return Boolean((item.title || item.content || item.text || '').trim());
}

const CORE_SOCIETIES = [
  'Computer Society (CS)',
  'Antennas & Propagation Society (AP-S)',
  'Women in Engineering (WIE)',
  'Robotics & Automation Society (RAS)',
  'Power & Energy Society (PES)',
  'Communications Society (ComSoc)',
];

export function resolveGallerySociety(album, index = 0) {
  if (!album) return { society: CORE_SOCIETIES[0], societyColor: SOCIETY_COLOR_MAP[CORE_SOCIETIES[0]] };
  const explicitSociety = (album.society || '').trim();
  const explicitColor = (album.societyColor || '').trim();

  if (explicitSociety) {
    return {
      society: explicitSociety,
      societyColor: explicitColor || SOCIETY_COLOR_MAP[explicitSociety] || '#0F4C5C',
    };
  }

  const hay = `${album.category || ''} ${album.title || ''} ${album.description || ''}`.toLowerCase();
  const matchRules = [
    { keys: ['computer society', 'cs society', 'bytewave', 'coding', 'academic', 'software', 'ai'], name: 'Computer Society (CS)' },
    { keys: ['antenna', 'ap-s', 'aps', 'rf', 'microwave'], name: 'Antennas & Propagation Society (AP-S)' },
    { keys: ['women in engineering', 'wie', 'women', 'girl'], name: 'Women in Engineering (WIE)' },
    { keys: ['robotics', 'ras', 'innovation', 'research lab', 'automation'], name: 'Robotics & Automation Society (RAS)' },
    { keys: ['power & energy', 'power and energy', 'pes', 'green', 'solar', 'environment'], name: 'Power & Energy Society (PES)' },
    { keys: ['communications', 'comsoc', 'smart', 'network', 'auditorium'], name: 'Communications Society (ComSoc)' },
    { keys: ['signal processing', 'sps'], name: 'Signal Processing Society (SPS)' },
  ];

  for (const rule of matchRules) {
    if (rule.keys.some((k) => hay.includes(k))) {
      return {
        society: rule.name,
        societyColor: SOCIETY_COLOR_MAP[rule.name],
      };
    }
  }

  const assignedSociety = CORE_SOCIETIES[index % CORE_SOCIETIES.length];
  return {
    society: assignedSociety,
    societyColor: explicitColor || SOCIETY_COLOR_MAP[assignedSociety],
  };
}
