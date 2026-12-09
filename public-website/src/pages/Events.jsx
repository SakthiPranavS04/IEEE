import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, Link } from 'react-router-dom';
import API from '../services/api';
import { Calendar, MapPin, Clock, ExternalLink, CheckCircle2, Sparkles, Quote, ChevronLeft, ChevronRight, RefreshCw, AlertCircle, ArrowRight } from 'lucide-react';
import {
  parseEventDate,
  isEventCompleted,
  isEventNear,
  isValidEvent,
  isPlaceholderText,
  sanitizeRegistrationLink,
  isVerifiedTestimonial,
} from '../utils/contentUtils';
import { useSiteStats } from '../hooks/useSiteStats';

const PageHeader = ({ title, subtitle }) => (
  <div style={{
    background: 'linear-gradient(135deg, #0a385b 0%, #0369a1 50%, #0f172a 100%)',
    color: '#ffffff',
    padding: '75px 0',
    textAlign: 'center',
    marginBottom: '40px',
    position: 'relative',
    overflow: 'hidden'
  }}>
    {/* Decorative top colored line */}
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '4px',
      background: 'var(--gradient-colorful)',
      zIndex: 2
    }} />

    {/* Floating Animated Geometric Objects */}
    <div style={{
      position: 'absolute', top: '15%', left: '8%',
      width: '45px', height: '45px', borderRadius: '12px',
      border: '2px solid rgba(56, 189, 248, 0.3)',
      animation: 'float-slow-1 7s infinite ease-in-out',
      pointerEvents: 'none'
    }} />
    <div style={{
      position: 'absolute', top: '25%', right: '12%',
      width: '60px', height: '60px', borderRadius: '50%',
      border: '2px dashed rgba(244, 63, 94, 0.25)',
      animation: 'float-slow-2 9s infinite ease-in-out',
      pointerEvents: 'none'
    }} />
    <div style={{
      position: 'absolute', bottom: '20%', left: '20%',
      width: '30px', height: '30px', borderRadius: '6px',
      backgroundColor: 'rgba(139, 92, 246, 0.15)',
      transform: 'rotate(45deg)',
      animation: 'float-slow-3 8s infinite ease-in-out',
      pointerEvents: 'none'
    }} />
    <div style={{
      position: 'absolute', bottom: '30%', right: '25%',
      width: '16px', height: '16px', borderRadius: '50%',
      backgroundColor: 'rgba(6, 182, 212, 0.4)',
      boxShadow: '0 0 12px rgba(6, 182, 212, 0.6)',
      animation: 'float-slow-1 6s infinite ease-in-out',
      pointerEvents: 'none'
    }} />

    <div className="container" style={{ position: 'relative', zIndex: 1 }}>
      <h1 className="font-serif" style={{ fontSize: '38px', color: '#ffffff', marginBottom: '12px', fontWeight: '800' }}>
        {title}
      </h1>
      {subtitle && (
        <p style={{ fontSize: '16px', color: '#d0e4f2', maxWidth: '580px', margin: '0 auto' }}>
          {subtitle}
        </p>
      )}
    </div>

    {/* Decorative Wave Bottom */}
    <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', overflow: 'hidden', lineHeight: 0, transform: 'translateY(1px)', zIndex: 2 }}>
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" style={{ position: 'relative', display: 'block', width: 'calc(100% + 1.3px)', height: '40px' }}>
        <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118,152.47,101.4,227.14,83.56,258.14,76.22,290.41,68.22,321.39,56.44Z" fill="var(--bg-light)"></path>
      </svg>
    </div>

    <style>{`
      @keyframes float-slow-1 {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(-14px) rotate(25deg); }
      }
      @keyframes float-slow-2 {
        0%, 100% { transform: translateY(0px) rotate(0deg); }
        50% { transform: translateY(16px) rotate(-35deg); }
      }
      @keyframes float-slow-3 {
        0%, 100% { transform: translateY(0px) rotate(45deg); }
        50% { transform: translateY(-10px) rotate(90deg); }
      }
    `}</style>
  </div>
);

const getSocietyHashtag = (evt) => {
  const text = `${evt.society || ''} ${evt.title || ''} ${evt.description || ''} ${evt.desc || ''} ${evt.tag || ''}`.toLowerCase();
  if (text.includes('antenna') || text.includes('ap-s') || text.includes('aps') || text.includes('rf') || text.includes('propagation')) {
    return { name: '#APS', label: 'Antennas & Propagation', bg: '#eff6ff', color: '#1e3a8a', border: '#bfdbfe' };
  }
  if (text.includes('computer') || text.includes('cs') || text.includes('code') || text.includes('software') || text.includes('ai') || text.includes('hackathon') || text.includes('flutter')) {
    return { name: '#ComputerSociety', label: 'Computer Society', bg: '#fff7ed', color: '#c2410c', border: '#fed7aa' };
  }
  if (text.includes('wie') || text.includes('women') || text.includes('girl')) {
    return { name: '#WIE', label: 'Women in Engineering', bg: '#fdf2f8', color: '#9d174d', border: '#fbcfe8' };
  }
  if (text.includes('robot') || text.includes('ras') || text.includes('automation') || text.includes('arduino') || text.includes('iot')) {
    return { name: '#RAS', label: 'Robotics & Automation', bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' };
  }
  if (text.includes('power') || text.includes('pes') || text.includes('energy') || text.includes('solar') || text.includes('grid')) {
    return { name: '#PES', label: 'Power & Energy', bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' };
  }
  if (text.includes('comsoc') || text.includes('communication') || text.includes('5g') || text.includes('network')) {
    return { name: '#ComSoc', label: 'Communications Society', bg: '#f0f9ff', color: '#0369a1', border: '#bae6fd' };
  }
  return { name: '#KECIEEESB', label: 'KEC IEEE SB', bg: '#f8fafc', color: '#0284c7', border: '#cbd5e1' };
};

const TAG_COLORS = {
  'Workshop':      { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  'Hackathon':     { bg: '#fefce8', color: '#854d0e', border: '#fde68a' },
  'Seminar':       { bg: '#f0fdf4', color: '#166534', border: '#bbf7d0' },
  'Conference':    { bg: '#fdf4ff', color: '#7e22ce', border: '#e9d5ff' },
  'Guest Lecture': { bg: '#fff7ed', color: '#9a3412', border: '#fed7aa' },
  'SPS Chapter':   { bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe' },
  'WIE Group':     { bg: '#fdf2f8', color: '#9d174d', border: '#fbcfe8' },
};

const getTagStyle = (tag) => TAG_COLORS[tag] || { bg: 'var(--accent-light)', color: 'var(--primary)', border: '#c3d9ea' };

const Events = () => {
  const location = useLocation();
  const isUpcoming = location.pathname.includes('/upcoming');
  const siteStats = useSiteStats();

  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setShowAll(false);
  }, [isUpcoming]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API}/events`);
      if (!response.ok) throw new Error(`Server returned status ${response.status}`);

      const data = await response.json();
      const eventsArray = Array.isArray(data) ? data : (data.events || []);

      // Filter out unpublished or placeholder/test events (e.g., "FHGJHY")
      const validEvents = eventsArray.filter(isValidEvent);

      const upcoming = [];
      const past = [];

      validEvents.forEach((evt) => {
        if (isEventCompleted(evt.date, evt)) {
          past.push(evt);
        } else {
          upcoming.push(evt);
        }
      });

      // Sort upcoming soonest first; sort past most recent first
      upcoming.sort((a, b) => {
        const da = parseEventDate(a.date, 'start')?.getTime() ?? Number.MAX_SAFE_INTEGER;
        const db = parseEventDate(b.date, 'start')?.getTime() ?? Number.MAX_SAFE_INTEGER;
        return da - db;
      });
      past.sort((a, b) => {
        const da = parseEventDate(a.date, 'end')?.getTime() ?? 0;
        const db = parseEventDate(b.date, 'end')?.getTime() ?? 0;
        return db - da;
      });

      setUpcomingEvents(upcoming);
      setPastEvents(past);
    } catch (err) {
      setError(err.message || 'Unable to reach the events service.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const [selectedTag, setSelectedTag] = useState('All');
  const [currentHighlightIdx, setCurrentHighlightIdx] = useState(0);
  const [highlightItems, setHighlightItems] = useState([]);

  const [eventPhilosophy, setEventPhilosophy] = useState({
    title: "Learn, Create & Collaborate",
    description: "At IEEE KEC SB, our events focus on practical engineering experience—connecting academic foundations with workshops, hackathons, technical talks, and peer collaboration."
  });

  useEffect(() => {
    setSelectedTag('All');
  }, [isUpcoming]);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch(`${API}/settings`);
        if (response.ok) {
          const settings = await response.json();
          const getVal = (key) => {
            const s = settings.find(s => s.key === key);
            return s ? s.value : null;
          };

          const philosophy = getVal('ieee_events_philosophy_v1');
          if (philosophy) {
            try {
              const parsed = typeof philosophy === 'string' ? JSON.parse(philosophy) : philosophy;
              if (parsed && parsed.title && !isPlaceholderText(parsed.title)) {
                setEventPhilosophy(parsed);
              }
            } catch {}
          }

          const rawHighlights = getVal('ieee_event_highlights_v1');
          if (rawHighlights) {
            try {
              const parsed = typeof rawHighlights === 'string' ? JSON.parse(rawHighlights) : rawHighlights;
              if (Array.isArray(parsed)) {
                setHighlightItems(parsed.filter(isVerifiedTestimonial));
              }
            } catch {}
          }
        }
      } catch (err) {
        console.error('Failed to load event settings', err);
      }
    };
    fetchSettings();
  }, []);

  const currentEvents = isUpcoming ? upcomingEvents : pastEvents;
  const availableTags = ['All', ...Array.from(new Set(currentEvents.map(e => (e.tag || '').trim()).filter(Boolean)))];
  const filteredEvents = selectedTag === 'All'
    ? currentEvents
    : currentEvents.filter(e => (e.tag || '').trim().toLowerCase() === selectedTag.toLowerCase());
  const displayedEvents = showAll ? filteredEvents : filteredEvents.slice(0, 6);

  return (
    <div className="animate-fade-in" style={{ backgroundColor: 'var(--bg-light)', paddingBottom: '90px', minHeight: '60vh' }}>
      <PageHeader
        title={isUpcoming ? "Upcoming Events" : "Past Events"}
        subtitle={
          isUpcoming
            ? "Register and participate in our upcoming programs"
            : "A record of our past workshops, guest lectures, and hackathons"
        }
      />

      <div className="container">

        {/* Toggle Tabs & Explore Societies Button */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '28px', justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
          {[
            { to: '/events/upcoming', label: 'Upcoming Events', active: isUpcoming },
            { to: '/events/past',     label: 'Past Events',     active: !isUpcoming },
          ].map(({ to, label, active }) => (
            <Link
              key={to}
              to={to}
              style={{
                padding: '10px 28px',
                fontSize: '14px',
                fontWeight: '700',
                borderRadius: '30px',
                textDecoration: 'none',
                border: 'none',
                cursor: 'pointer',
                letterSpacing: '0.3px',
                transition: 'all 0.25s ease',
                background: active ? 'var(--gradient-colorful)' : '#ffffff',
                color: active ? '#ffffff' : '#64748b',
                boxShadow: active
                  ? '0 4px 15px rgba(var(--secondary-rgb), 0.35)'
                  : '0 2px 6px rgba(0, 0, 0, 0.06)',
              }}
            >
              {label}
            </Link>
          ))}
          <Link
            to="/execomm/ap-s"
            style={{
              padding: '10px 24px',
              fontSize: '14px',
              fontWeight: '700',
              borderRadius: '30px',
              textDecoration: 'none',
              cursor: 'pointer',
              letterSpacing: '0.3px',
              transition: 'all 0.25s ease',
              background: '#ffffff',
              color: '#0284c7',
              border: '1.5px solid #0284c7',
              boxShadow: '0 2px 8px rgba(2, 132, 199, 0.15)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            Explore Societies ↗
          </Link>
        </div>


        {/* Section intro label */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: '28px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <span style={{
              padding: '6px 14px',
              backgroundColor: 'rgba(var(--secondary-rgb), 0.08)',
              color: 'var(--secondary)',
              border: '1px solid rgba(var(--secondary-rgb), 0.15)',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '750',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              <Sparkles size={10} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
              {isUpcoming ? 'Upcoming Programs' : 'Completed Programs'}
            </span>
            <h2 className="font-serif" style={{ fontSize: '24px', color: 'var(--primary)', marginTop: '10px', fontWeight: '800' }}>
              {isUpcoming ? 'Programs Open for Registration' : 'Historical Event Archive'}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
              {isUpcoming
                ? 'Browse and register for our upcoming technical events and seminars.'
                : 'A comprehensive log of events completed by KEC IEEE Student Branch.'}
            </p>
          </div>

          {filteredEvents.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              style={{
                padding: '10px 22px',
                fontSize: '13px',
                fontWeight: '700',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                background: 'transparent',
                border: '1.5px solid var(--secondary)',
                color: 'var(--secondary)',
                whiteSpace: 'nowrap'
              }}
              className="view-all-btn"
            >
              {showAll ? 'Show Less' : `View All (${filteredEvents.length})`}
            </button>
          )}
        </div>

        {/* Unified branch summary bar + Category Filter */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '24px',
          padding: '12px 16px',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid var(--border-subtle)'
        }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }} role="group" aria-label="Filter events by category">
            {availableTags.map(tag => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => { setSelectedTag(tag); setShowAll(false); }}
                  aria-pressed={active}
                  style={{
                    padding: '6px 14px',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    borderRadius: '20px',
                    border: active ? 'none' : '1px solid var(--border-subtle)',
                    cursor: 'pointer',
                    background: active ? 'var(--gradient-colorful)' : '#f8fafc',
                    color: active ? '#ffffff' : '#475569',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {tag}
                </button>
              );
            })}
          </div>
          <span style={{ fontSize: '12px', color: '#475569', fontWeight: '600' }}>
            Branch record: <strong>{siteStats.events}</strong> technical events • {siteStats.asOfLabel}
          </span>
        </div>

        {/* Event Cards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 20px' }} role="status" aria-live="polite">
            <div style={{ width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
            <p style={{ marginTop: '16px', color: 'var(--text-muted)', fontWeight: '600' }}>Loading KEC IEEE SB events...</p>
          </div>
        ) : error ? (
          <div className="card" role="alert" style={{ padding: '48px 24px', textAlign: 'center', maxWidth: '640px', margin: '0 auto', backgroundColor: '#ffffff' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#fef2f2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <AlertCircle size={28} aria-hidden="true" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px' }}>
              Unable to Load Events Right Now
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6', marginBottom: '20px' }}>
              We could not retrieve the latest event schedule from the server ({error}). Please try again in a moment or reach out to our team.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={fetchEvents}
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 22px', fontSize: '13.5px' }}
              >
                <RefreshCw size={15} aria-hidden="true" /> Try Again
              </button>
              <Link
                to="/contact"
                className="btn btn-outline"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 22px', fontSize: '13.5px' }}
              >
                Contact Branch
              </Link>
            </div>
          </div>
        ) : filteredEvents.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '28px'
          }}>
            {displayedEvents.map((evt, idx) => {
              const isPast = isEventCompleted(evt.date, evt);
              const isNear = isEventNear(evt.date);
              const shouldShowNewBadge = !isPast && (evt.showNewBadge || isNear);
              const tagStyle = getTagStyle(evt.tag);
              const hashtag = getSocietyHashtag(evt);
              const eventImage = evt.banner || evt.highlightImage;
              const regLink = sanitizeRegistrationLink(evt.link);
              const descriptionText = (evt.description || evt.desc || '').trim();
              const venueText = (evt.location || evt.venue || '').trim();
              const highlightNote = (evt.highlights || '').trim();

              return (
                <article
                  key={evt._id || evt.id || idx}
                  className="card event-card"
                  style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    height: '100%',
                    opacity: isPast ? 0.92 : 1,
                    backgroundColor: '#ffffff',
                    border: '1px solid var(--border-subtle)',
                    transition: 'all 0.3s ease',
                    overflow: 'hidden',
                    padding: 0,
                  }}
                >
                  {/* NEW Badge / Sticker */}
                  {shouldShowNewBadge && (
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      zIndex: 3,
                      filter: 'drop-shadow(0 2px 6px rgba(239, 68, 68, 0.45))',
                    }} className="new-badge-pulse" aria-label="Starting soon">
                      <svg viewBox="0 0 100 100" width="38" height="38" aria-hidden="true">
                        <path d="M 50 5 L 62 18 L 79 12 L 82 30 L 98 33 L 90 50 L 98 67 L 82 70 L 79 88 L 62 82 L 50 95 L 38 82 L 21 88 L 18 70 L 2 67 L 10 50 L 2 33 L 18 30 L 21 12 L 38 18 Z" fill="#ef4444" />
                        <text x="50" y="55" fill="white" fontSize="16" fontWeight="900" textAnchor="middle" transform="rotate(-15 50 55)">NEW</text>
                      </svg>
                    </div>
                  )}
                  {/* Card Top Accent Bar */}
                  <div style={{
                    height: '4px',
                    background: isPast
                      ? 'linear-gradient(90deg, #94a3b8 0%, #64748b 100%)'
                      : 'var(--gradient-colorful)'
                  }} />

                  {/* Optional Event Banner Image */}
                  {eventImage && (
                    <div style={{ width: '100%', height: '165px', overflow: 'hidden', backgroundColor: '#f1f5f9' }}>
                      <img
                        src={eventImage}
                        alt={`${evt.title} event banner`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }}
                      />
                    </div>
                  )}

                  <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', flex: 1, gap: '0' }}>
                    {/* Tag + Hashtag + Status Row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        {evt.tag && (
                          <span style={{
                            backgroundColor: tagStyle.bg,
                            color: tagStyle.color,
                            border: `1px solid ${tagStyle.border}`,
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '11px',
                            fontWeight: '700',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            {evt.tag}
                          </span>
                        )}

                        {/* Society Hashtag Badge */}
                        <span style={{
                          backgroundColor: hashtag.bg,
                          color: hashtag.color,
                          border: `1px solid ${hashtag.border}`,
                          padding: '4px 10px',
                          borderRadius: '20px',
                          fontSize: '11px',
                          fontWeight: '800',
                          letterSpacing: '0.3px',
                          display: 'inline-flex',
                          alignItems: 'center'
                        }} title={`Organized by ${hashtag.label}`}>
                          {hashtag.name}
                        </span>
                      </div>
                      {isPast && (
                        <span style={{
                          display: 'flex', alignItems: 'center', gap: '4px',
                          fontSize: '11px', fontWeight: '700',
                          color: '#475569', backgroundColor: '#f1f5f9',
                          padding: '4px 10px', borderRadius: '20px',
                          border: '1px solid #cbd5e1',
                          textTransform: 'uppercase', letterSpacing: '0.5px'
                        }}>
                          <CheckCircle2 size={11} aria-hidden="true" />
                          Completed
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 style={{
                      fontSize: '17px',
                      marginBottom: '10px',
                      color: isPast ? '#334155' : 'var(--primary)',
                      lineHeight: '1.45',
                      fontWeight: '750'
                    }}>
                      {evt.title}
                    </h3>

                    {/* Description */}
                    <p style={{
                      color: '#475569',
                      fontSize: '13.5px',
                      marginBottom: '20px',
                      lineHeight: '1.65',
                      flex: 1
                    }}>
                      {descriptionText && !isPlaceholderText(descriptionText)
                        ? descriptionText
                        : 'Event schedule and technical details will be shared by the organizing chapter.'}
                    </p>

                    {/* Meta Info */}
                    <div style={{
                      display: 'flex', flexDirection: 'column', gap: '8px',
                      borderTop: '1px solid var(--border-subtle)', paddingTop: '16px',
                      marginBottom: '20px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#475569' }}>
                        <Calendar size={13} aria-hidden="true" style={{ color: isPast ? '#64748b' : 'var(--secondary)', flexShrink: 0 }} />
                        <span>{evt.date || 'Date to be announced'}</span>
                      </div>
                      {evt.time && !isPlaceholderText(evt.time) && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#475569' }}>
                          <Clock size={13} aria-hidden="true" style={{ color: isPast ? '#64748b' : 'var(--secondary)', flexShrink: 0 }} />
                          <span>{evt.time}</span>
                        </div>
                      )}
                      {venueText && !isPlaceholderText(venueText) && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#475569' }}>
                          <MapPin size={13} aria-hidden="true" style={{ color: isPast ? '#64748b' : 'var(--secondary)', flexShrink: 0 }} />
                          <span>{venueText}</span>
                        </div>
                      )}
                    </div>

                    {/* CTA or Highlight */}
                    {!isPast ? (
                      regLink ? (
                        regLink.startsWith('/') ? (
                          <Link
                            to={regLink}
                            style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                              background: 'var(--gradient-colorful)', color: '#ffffff',
                              padding: '11px 20px', borderRadius: '8px',
                              fontSize: '14px', fontWeight: '700',
                              textDecoration: 'none',
                              transition: 'all 0.25s ease',
                              letterSpacing: '0.3px',
                              boxShadow: '0 4px 12px rgba(var(--secondary-rgb), 0.25)'
                            }}
                            className="event-register-btn"
                          >
                            Register Now <ArrowRight size={14} aria-hidden="true" />
                          </Link>
                        ) : (
                          <a
                            href={regLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Register for ${evt.title} (opens in a new tab)`}
                            style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                              background: 'var(--gradient-colorful)', color: '#ffffff',
                              padding: '11px 20px', borderRadius: '8px',
                              fontSize: '14px', fontWeight: '700',
                              textDecoration: 'none',
                              transition: 'all 0.25s ease',
                              letterSpacing: '0.3px',
                              boxShadow: '0 4px 12px rgba(var(--secondary-rgb), 0.25)'
                            }}
                            className="event-register-btn"
                          >
                            Register Now <ExternalLink size={14} aria-hidden="true" />
                          </a>
                        )
                      ) : (
                        <Link
                          to="/contact"
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                            backgroundColor: '#f8fafc', color: 'var(--primary)',
                            border: '1px solid var(--border-subtle)',
                            padding: '11px 20px', borderRadius: '8px',
                            fontSize: '13.5px', fontWeight: '700',
                            textDecoration: 'none',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          Contact Coordinators for Registration <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      )
                    ) : highlightNote && !isPlaceholderText(highlightNote) ? (
                      <div style={{
                        backgroundColor: '#f8fafc',
                        borderLeft: '3px solid #64748b',
                        padding: '12px 14px',
                        borderRadius: '0 6px 6px 0',
                        fontSize: '13px', color: '#334155', fontWeight: '500',
                        lineHeight: '1.55'
                      }}>
                        <strong style={{ color: '#0f172a', display: 'block', marginBottom: '2px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Event Highlight</strong>
                        {highlightNote}
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        ) : currentEvents.length === 0 ? (
          <div className="card" style={{ padding: '52px 24px', textAlign: 'center', maxWidth: '640px', margin: '0 auto', backgroundColor: '#ffffff' }}>
            <div style={{ width: '58px', height: '58px', borderRadius: '50%', backgroundColor: 'rgba(var(--secondary-rgb), 0.08)', color: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Calendar size={28} aria-hidden="true" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--primary)', marginBottom: '10px' }}>
              {isUpcoming ? 'No Upcoming Events Scheduled Right Now' : 'No Past Events Archived Yet'}
            </h3>
            <p style={{ color: '#475569', fontSize: '14.5px', lineHeight: '1.65', marginBottom: '24px' }}>
              {isUpcoming
                ? 'New workshops, seminars, and hackathons hosted by KEC IEEE Student Branch will appear here once announced. Meanwhile, you can review our completed events or register for membership.'
                : 'Completed workshops, conferences, and chapter initiatives will appear here once published.'}
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to={isUpcoming ? '/events/past' : '/events/upcoming'} className="btn btn-primary" style={{ padding: '10px 22px', fontSize: '13.5px' }}>
                {isUpcoming ? 'Browse Past Events' : 'Check Upcoming Events'}
              </Link>
              <Link to="/request/membership" className="btn btn-outline" style={{ padding: '10px 22px', fontSize: '13.5px' }}>
                Membership Registration
              </Link>
            </div>
          </div>
        ) : (
          <div className="card" style={{ padding: '48px 24px', textAlign: 'center', maxWidth: '560px', margin: '0 auto', backgroundColor: '#ffffff' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '750', color: 'var(--primary)', marginBottom: '8px' }}>
              No events found in "{selectedTag}"
            </h3>
            <p style={{ color: '#475569', fontSize: '14px', marginBottom: '20px' }}>
              Try selecting another category or view all listed events.
            </p>
            <button
              type="button"
              onClick={() => setSelectedTag('All')}
              className="btn btn-primary"
              style={{ padding: '10px 22px', fontSize: '13.5px' }}
            >
              Show All Events
            </button>
          </div>
        )}

        {/* IEEE Event Philosophy Section */}
        {eventPhilosophy && (
          <div className="card scroll-reveal fade-up" style={{
            marginTop: '56px',
            marginBottom: '56px',
            padding: '40px 36px',
            background: 'rgba(var(--secondary-rgb), 0.03)',
            borderLeft: '4px solid var(--secondary)',
            borderRadius: '0 12px 12px 0',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '32px',
            alignItems: 'center'
          }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--secondary)' }}>Our Philosophy</span>
              <h3 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--primary)', marginTop: '8px', marginBottom: '14px' }}>
                {eventPhilosophy.title}
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.65', margin: 0 }}>
                {eventPhilosophy.description}
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ padding: '20px', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)' }}>
                <h4 style={{ fontSize: '14px', color: 'var(--primary)', fontWeight: '800', margin: '0 0 6px 0' }}>Practical First</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '12.5px', margin: 0 }}>All workshops involve hardware assembly or live code compilation.</p>
              </div>
              <div style={{ padding: '20px', backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)' }}>
                <h4 style={{ fontSize: '14px', color: 'var(--primary)', fontWeight: '800', margin: '0 0 6px 0' }}>Global Standards</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '12.5px', margin: 0 }}>Curriculums review official IEEE publications and documentation.</p>
              </div>
            </div>
          </div>
        )}

        {/* Participation Highlights Section */}
        <div style={{ marginTop: '64px', borderTop: '1px solid var(--border-subtle)', paddingTop: '40px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h2 className="font-serif" style={{ fontSize: '26px', color: 'var(--primary)', fontWeight: '800', marginBottom: '8px' }}>
              Participation Highlights
            </h2>
            <div style={{ width: '60px', height: '3px', backgroundColor: 'var(--secondary)', margin: '0 auto 16px' }}></div>
            <p style={{ color: '#475569', fontSize: '14px', maxWidth: '600px', margin: '0 auto' }}>
              Verified reflections from student participants of KEC IEEE SB events
            </p>
          </div>

          <div
            style={{ position: 'relative', maxWidth: '800px', margin: '0 auto', padding: highlightItems.length > 1 ? '0 40px' : '0' }}
            role="region"
            aria-roledescription={highlightItems.length > 0 ? 'carousel' : undefined}
            aria-label="Participant reflections"
            onKeyDown={(e) => {
              if (highlightItems.length <= 1) return;
              if (e.key === 'ArrowLeft') setCurrentHighlightIdx((prev) => (prev - 1 + highlightItems.length) % highlightItems.length);
              if (e.key === 'ArrowRight') setCurrentHighlightIdx((prev) => (prev + 1) % highlightItems.length);
            }}
          >
            {highlightItems.length > 0 ? (
              <>
                <div className="card" aria-live="polite" style={{
                  position: 'relative',
                  padding: '40px',
                  borderRadius: '16px',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  minHeight: '200px',
                  justifyContent: 'center'
                }}>
                  <Quote size={40} aria-hidden="true" style={{ color: 'rgba(var(--secondary-rgb), 0.2)', marginBottom: '16px' }} />
                  <p style={{
                    fontSize: '15.5px',
                    lineHeight: '1.7',
                    color: 'var(--text-dark)',
                    fontStyle: 'italic',
                    marginBottom: '20px',
                    fontWeight: '500'
                  }}>
                    "{highlightItems[currentHighlightIdx].quote || highlightItems[currentHighlightIdx].text}"
                  </p>
                  <div>
                    <h4 style={{ fontSize: '15px', fontWeight: '800', color: 'var(--primary)', margin: '0 0 2px 0' }}>
                      — {highlightItems[currentHighlightIdx].student || highlightItems[currentHighlightIdx].author}
                    </h4>
                    {highlightItems[currentHighlightIdx].role && (
                      <span style={{ fontSize: '12px', color: '#475569', fontWeight: '600' }}>
                        {highlightItems[currentHighlightIdx].role}
                      </span>
                    )}
                  </div>
                </div>

                {/* Carousel Navigation Buttons */}
                {highlightItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setCurrentHighlightIdx((prev) => (prev - 1 + highlightItems.length) % highlightItems.length)}
                      style={{
                        position: 'absolute',
                        left: '-10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: '#ffffff',
                        border: '1px solid var(--border-subtle)',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: 'var(--primary)',
                        zIndex: 2,
                        transition: 'all 0.2s ease'
                      }}
                      className="carousel-btn"
                      title="Previous reflection"
                      aria-label="Previous participant reflection"
                    >
                      <ChevronLeft size={20} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentHighlightIdx((prev) => (prev + 1) % highlightItems.length)}
                      style={{
                        position: 'absolute',
                        right: '-10px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: '#ffffff',
                        border: '1px solid var(--border-subtle)',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: 'var(--primary)',
                        zIndex: 2,
                        transition: 'all 0.2s ease'
                      }}
                      className="carousel-btn"
                      title="Next reflection"
                      aria-label="Next participant reflection"
                    >
                      <ChevronRight size={20} aria-hidden="true" />
                    </button>

                    {/* Dots indicator */}
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '24px' }}>
                      {highlightItems.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCurrentHighlightIdx(idx)}
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            border: 'none',
                            backgroundColor: idx === currentHighlightIdx ? 'var(--secondary)' : 'rgba(var(--secondary-rgb), 0.25)',
                            cursor: 'pointer',
                            padding: 0,
                            transition: 'all 0.3s ease'
                          }}
                          aria-label={`Go to participant reflection ${idx + 1}`}
                          aria-current={idx === currentHighlightIdx ? 'true' : undefined}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="card" style={{ padding: '32px 24px', textAlign: 'center', backgroundColor: '#ffffff', border: '1px solid var(--border-subtle)' }}>
                <p style={{ color: '#475569', fontSize: '14.5px', lineHeight: '1.6', marginBottom: '14px' }}>
                  Verified participant reflections from KEC IEEE Student Branch workshops and bootcamps will appear here once approved and published.
                </p>
                <Link to="/contact" style={{ color: 'var(--secondary)', fontWeight: '700', fontSize: '13.5px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  Share Your Event Experience <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .event-card {
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .event-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 28px rgba(var(--secondary-rgb), 0.1) !important;
          border-color: rgba(var(--secondary-rgb), 0.3) !important;
        }
        .event-register-btn:hover {
          background: var(--gradient-colorful) !important;
          box-shadow: 0 6px 18px rgba(var(--secondary-rgb), 0.4);
          transform: translateY(-1px);
        }
        @keyframes pulse-glow {
          0% { transform: scale(1); filter: drop-shadow(0 2px 6px rgba(239, 68, 68, 0.45)); }
          50% { transform: scale(1.06); filter: drop-shadow(0 2px 14px rgba(239, 68, 68, 0.7)); }
          100% { transform: scale(1); filter: drop-shadow(0 2px 6px rgba(239, 68, 68, 0.45)); }
        }
        .new-badge-pulse {
          animation: pulse-glow 2.2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default Events;
