import { useState, useEffect } from 'react';
import API from '../services/api';
import { SITE_STATS_META } from '../data/siteConfig';

const readLocalStats = () => {
  const defaults = SITE_STATS_META.defaultStats;
  return {
    members: localStorage.getItem('ieee_member_count') || defaults.members,
    events: localStorage.getItem('ieee_events_count') || defaults.events,
    awards: localStorage.getItem('ieee_awards_count') || defaults.awards,
    papers: localStorage.getItem('ieee_papers_count') || defaults.papers,
    chapters: localStorage.getItem('ieee_chapters_count') || defaults.chapters,
    yearsActive: defaults.yearsActive,
    asOfLabel: localStorage.getItem('ieee_stats_as_of') || SITE_STATS_META.asOfLabel,
  };
};

/**
 * Unified statistics hook shared across Home, AboutPages, Events, and Achievements
 * so every page renders consistent metrics with an explicit "as of" period.
 */
export function useSiteStats() {
  const [stats, setStats] = useState(readLocalStats);

  useEffect(() => {
    const syncFromStorage = () => setStats(readLocalStats());

    const fetchRemoteStats = async () => {
      try {
        const res = await fetch(`${API}/settings`);
        if (!res.ok) return;
        const settings = await res.json();
        if (!Array.isArray(settings)) return;

        const getVal = (key) => {
          const found = settings.find((s) => s.key === key);
          return found ? found.value : null;
        };

        const members = getVal('ieee_member_count') || getVal('memberCount');
        const events = getVal('ieee_events_count') || getVal('eventsCount');
        const awards = getVal('ieee_awards_count') || getVal('awardsCount');
        const papers = getVal('ieee_papers_count') || getVal('papersCount');
        const chapters = getVal('ieee_chapters_count');
        const asOfLabel = getVal('ieee_stats_as_of');

        setStats((prev) => ({
          ...prev,
          members: members ? String(members) : prev.members,
          events: events ? String(events) : prev.events,
          awards: awards ? String(awards) : prev.awards,
          papers: papers ? String(papers) : prev.papers,
          chapters: chapters ? String(chapters) : prev.chapters,
          asOfLabel: asOfLabel ? String(asOfLabel) : prev.asOfLabel,
        }));
      } catch {
        // Keep defaults / localStorage values if backend is unreachable
      }
    };

    fetchRemoteStats();
    window.addEventListener('storage', syncFromStorage);
    return () => window.removeEventListener('storage', syncFromStorage);
  }, []);

  return stats;
}
