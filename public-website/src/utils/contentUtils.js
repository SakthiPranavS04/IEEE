// Shared date, expiry, sanitization, and verification helpers.

const PLACEHOLDER_TEXT_PATTERN = /^(fhgjhy|asdf+|qwert+|zxcv+|test\s*\d*|dummy|sample(\s+event)?|placeholder|tbd|n\/a|none|xxx+|-+|\.+)$/i;

const GENERIC_TESTIMONIAL_AUTHORS = new Set([
  'student member',
  'ieee alumni',
  'ieee graduate',
  'member',
  'student',
  'alumni',
  'anonymous',
  'test',
]);

export function getStartOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Parses event date strings such as:
 * - "2026-06-12"
 * - "June 12, 2026"
 * - "June 26-27, 2026" (uses startDate or endDate based on mode)
 * - "May 2026"
 */
export function parseEventDate(dateStr, mode = 'end') {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const raw = dateStr.trim();
  if (!raw) return null;

  try {
    // Handle ISO date YYYY-MM-DD directly in local time
    const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const y = Number(isoMatch[1]);
      const m = Number(isoMatch[2]) - 1;
      const d = Number(isoMatch[3]);
      return new Date(y, m, d);
    }

    // Handle range like "June 26-27, 2026" or "26-27 June 2026"
    if (raw.includes('-')) {
      const yearMatch = raw.match(/\b(20\d{2})\b/);
      const monthMatch = raw.match(/[a-zA-Z]+/);
      const parts = raw.split('-');
      if (yearMatch && monthMatch && parts.length >= 2) {
        const startDayMatch = parts[0].match(/\d+/);
        const endDayMatch = parts[1].match(/\d+/);
        const day = mode === 'start' ? startDayMatch?.[0] : endDayMatch?.[0];
        if (day) {
          const parsed = new Date(`${monthMatch[0]} ${day}, ${yearMatch[0]}`);
          if (!Number.isNaN(parsed.getTime())) return parsed;
        }
      }
    }

    // Handle "Month YYYY"
    const words = raw.split(/\s+/);
    if (words.length === 2 && /^[a-zA-Z]+$/.test(words[0]) && /^\d{4}$/.test(words[1])) {
      const monthTest = new Date(`${words[0]} 1, ${words[1]}`);
      if (!Number.isNaN(monthTest.getTime())) {
        if (mode === 'start') return monthTest;
        return new Date(monthTest.getFullYear(), monthTest.getMonth() + 1, 0);
      }
    }

    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
    }
  } catch {
    return null;
  }
  return null;
}

export function isEventCompleted(dateStr, eventObj = null) {
  const parsedEnd = parseEventDate(dateStr, 'end');
  if (parsedEnd) {
    return parsedEnd < getStartOfToday();
  }
  if (eventObj && typeof eventObj.isUpcoming === 'boolean') {
    return !eventObj.isUpcoming;
  }
  return false;
}

export function isEventNear(dateStr, windowDays = 14) {
  const parsedStart = parseEventDate(dateStr, 'start');
  if (!parsedStart) return false;
  const today = getStartOfToday();
  const diffDays = Math.ceil((parsedStart - today) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= windowDays;
}

export function isPlaceholderText(text) {
  if (!text || typeof text !== 'string') return true;
  const trimmed = text.trim();
  if (trimmed.length < 3) return true;
  if (PLACEHOLDER_TEXT_PATTERN.test(trimmed)) return true;
  if (/^(.)\1{2,}$/.test(trimmed)) return true;
  // Single non-spaced token >= 5 chars with no vowels and not an IEEE acronym
  if (!trimmed.includes(' ') && trimmed.length >= 5 && !/[aeiouy]/i.test(trimmed) && !/^(IEEE|IEEEKEC|COMSOC)$/i.test(trimmed)) {
    return true;
  }
  return false;
}

export function isValidEvent(evt) {
  if (!evt || typeof evt !== 'object') return false;
  if (evt.isPublished === false) return false;
  if (isPlaceholderText(evt.title)) return false;
  return true;
}

export function sanitizeRegistrationLink(link) {
  if (!link || typeof link !== 'string') return '';
  const trimmed = link.trim();
  if (!trimmed || trimmed === '#') return '';
  if (trimmed.toLowerCase().includes('mockregister')) return '';
  if (trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function isAnnouncementExpired(item) {
  const today = getStartOfToday();

  if (item && typeof item === 'object') {
    if (item.isActive === false || item.isPublished === false) return true;
    if (item.expiresAt) {
      const exp = parseEventDate(String(item.expiresAt), 'end');
      if (exp && exp < today) return true;
    }
    const textVal = item.text || item.title || item.content || '';
    if (isPlaceholderText(textVal)) return true;
    // Also detect scheduled dates in text such as "scheduled for June 15, 2026"
    const scheduledMatch = textVal.match(/\b(?:on|for|date[:\s]+)\s*([A-Za-z]+\s+\d{1,2}(?:-\d{1,2})?,?\s+20\d{2})/i);
    if (scheduledMatch) {
      const scheduledDate = parseEventDate(scheduledMatch[1], 'end');
      if (scheduledDate && scheduledDate < today) return true;
    }
    return false;
  }

  if (typeof item === 'string') {
    const trimmed = item.trim();
    if (!trimmed || isPlaceholderText(trimmed)) return true;
    const scheduledMatch = trimmed.match(/\b(?:on|for|scheduled\s+for)\s*['"]?([A-Za-z]+\s+\d{1,2}(?:-\d{1,2})?,?\s+20\d{2})/i);
    if (scheduledMatch) {
      const scheduledDate = parseEventDate(scheduledMatch[1], 'end');
      if (scheduledDate && scheduledDate < today) return true;
    }
    // Check explicit prefix like "[expires:2026-06-15]" if present
    const expTag = trimmed.match(/\[expires:(\d{4}-\d{2}-\d{2})\]/i);
    if (expTag) {
      const expDate = parseEventDate(expTag[1], 'end');
      if (expDate && expDate < today) return true;
    }
    return false;
  }

  return true;
}

export function normalizeAnnouncement(item) {
  if (typeof item === 'string') {
    return {
      id: item,
      text: item.replace(/\[expires:\d{4}-\d{2}-\d{2}\]/gi, '').trim(),
      link: '',
    };
  }
  return {
    id: item._id || item.id || item.text || item.title,
    text: (item.text || item.title || item.content || '').trim(),
    link: item.link || '',
    expiresAt: item.expiresAt || null,
  };
}

export function filterActiveAnnouncements(items = []) {
  if (!Array.isArray(items)) return [];
  return items
    .filter((item) => !isAnnouncementExpired(item))
    .map(normalizeAnnouncement)
    .filter((item) => item.text.length > 0);
}

export function isVerifiedTestimonial(item) {
  if (!item || typeof item !== 'object') return false;
  const text = (item.text || item.quote || '').trim();
  const author = (item.author || item.student || '').trim();
  if (!text || !author) return false;
  if (isPlaceholderText(text) || isPlaceholderText(author)) return false;
  if (GENERIC_TESTIMONIAL_AUTHORS.has(author.toLowerCase())) return false;
  return true;
}

export function isValidAchievement(ach) {
  if (!ach || typeof ach !== 'object') return false;
  if (isPlaceholderText(ach.title)) return false;
  const desc = (ach.desc || ach.description || '').trim();
  if (!desc || isPlaceholderText(desc)) return false;
  return true;
}
