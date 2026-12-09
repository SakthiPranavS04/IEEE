import React, { useState, useEffect, useRef } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import API from '../services/api';
import { Award, BookOpen, Calendar, Users, ArrowRight, Flame, Zap, ChevronLeft, ChevronRight, Quote, MessageSquare, Globe, Target, Compass, Cpu, Sparkles, Shield, MapPin, Pause, Play, Layers, Info } from 'lucide-react';
import { societiesData } from '../data/societiesData';
import { BRANCH_INFO, DEFAULT_TICKER_NOTICES, DEFAULT_MEMBERSHIP_CONFIG, PORTAL_ABOUT_INFO } from '../data/siteConfig';
import {
  parseEventDate,
  isEventCompleted,
  isValidEvent,
  sanitizeRegistrationLink,
  filterActiveAnnouncements,
  isVerifiedTestimonial,
  isPlaceholderText,
} from '../utils/contentUtils';
import { useSiteStats } from '../hooks/useSiteStats';

const hexToRgb = (hex) => {
  if (!hex) return "15, 76, 92";
  let cleanHex = hex.replace("#", "");
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split("").map(c => c + c).join("");
  }
  const r = parseInt(cleanHex.substring(0, 2), 16) || 0;
  const g = parseInt(cleanHex.substring(2, 4), 16) || 0;
  const b = parseInt(cleanHex.substring(4, 6), 16) || 0;
  return `${r}, ${g}, ${b}`;
};

const AnimatedCounter = ({ value, duration = 1500 }) => {
  const [count, setCount] = useState(0);
  const target = parseInt(value.replace(/[^0-9]/g, ''), 10) || 0;
  const isPlus = typeof value === 'string' && value.includes('+');

  useEffect(() => {
    let start = 0;
    if (target === 0) {
      setCount(value);
      return;
    }
    const increment = Math.ceil(target / (duration / 30));
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 30);
    return () => clearInterval(timer);
  }, [value, target, duration]);

  return <span>{count}{isPlus ? '+' : ''}</span>;
};

const Home = () => {
  const [activeTab, setActiveTab] = useState('mission');
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [tickerPaused, setTickerPaused] = useState(false);

  // Unified statistics from single source of truth
  const siteStats = useSiteStats();

  // Dynamic state hooks for admin-editable components
  const [heroImages, setHeroImages] = useState(['/assets/kec_gate.jpg', '/assets/kec_itpark.jpg', '/assets/kec_admin.jpg']);
  const [aboutImage, setAboutImage] = useState('/assets/kec_gate.jpg');
  const [keystonesVideoUrl, setKeystonesVideoUrl] = useState('https://youtu.be/_90Hd1qMDGM');
  const [testimonials, setTestimonials] = useState([]);
  const [membershipFee, setMembershipFee] = useState(DEFAULT_MEMBERSHIP_CONFIG.feeDisplay);

  const [currentTestimonialIdx, setCurrentTestimonialIdx] = useState(0);
  const [societiesList, setSocietiesList] = useState([]);
  const [nextUpcomingEvent, setNextUpcomingEvent] = useState(null);
  const [recentPastEvent, setRecentPastEvent] = useState(null);
  const [eventsLoaded, setEventsLoaded] = useState(false);

  useEffect(() => {
    const fetchSocieties = async () => {
      try {
        const response = await fetch(`${API}/societies`);
        if (response.ok) {
          const data = await response.json();
          // Filter out societies that are not meant for the grid if needed, or just use them all.
          // Fallback to default societiesData if none exist
          if (data && data.length > 0) {
            setSocietiesList(data);
          } else {
            setSocietiesList(Object.values(societiesData));
          }
        }
      } catch (e) {
        console.error("Error fetching societies:", e);
        setSocietiesList(Object.values(societiesData));
      }
    };
    fetchSocieties();
  }, []);

  useEffect(() => {
    const localMission = localStorage.getItem('ieee_mission') || localStorage.getItem('ieee_mission_statement');
    if (localMission && !isPlaceholderText(localMission)) setMission(localMission);
    const localVision = localStorage.getItem('ieee_vision') || localStorage.getItem('ieee_vision_statement');
    if (localVision && !isPlaceholderText(localVision)) setVision(localVision);
    const localHero = localStorage.getItem('ieee_hero_images');
    if (localHero) {
      try {
        const parsed = typeof localHero === 'string' ? JSON.parse(localHero) : localHero;
        if (Array.isArray(parsed) && parsed.length > 0) setHeroImages(parsed);
      } catch {}
    }

    const loadNotices = () => {
      const localNotices = localStorage.getItem('ieee_ticker_notices');
      if (localNotices) {
        try {
          const parsed = typeof localNotices === 'string' ? JSON.parse(localNotices) : localNotices;
          const active = filterActiveAnnouncements(parsed);
          setTickerNotices(active.length > 0 ? active : filterActiveAnnouncements(DEFAULT_TICKER_NOTICES));
          return;
        } catch {}
      }
      setTickerNotices(filterActiveAnnouncements(DEFAULT_TICKER_NOTICES));
    };
    loadNotices();

    const fetchSettingsAndAnnouncements = async () => {
      try {
        const [settingsRes, annRes] = await Promise.allSettled([
          fetch(`${API}/settings`),
          fetch(`${API}/announcements`),
        ]);

        if (settingsRes.status === 'fulfilled' && settingsRes.value.ok) {
          const settings = await settingsRes.value.json();
          const getVal = (key) => {
            const s = settings.find((item) => item.key === key);
            return s ? s.value : null;
          };

          const m = getVal('ieee_mission');
          if (m && !isPlaceholderText(m)) setMission(m);

          const v = getVal('ieee_vision');
          if (v && !isPlaceholderText(v)) setVision(v);

          const hImgs = getVal('ieee_hero_images');
          if (hImgs) {
            try {
              const parsed = typeof hImgs === 'string' ? JSON.parse(hImgs) : hImgs;
              if (Array.isArray(parsed) && parsed.length > 0) setHeroImages(parsed);
            } catch {}
          }

          const aImg = getVal('ieee_about_image');
          if (aImg) setAboutImage(aImg);

          const kVid = getVal('ieee_keystones_video_url_v2');
          if (kVid) setKeystonesVideoUrl(kVid);

          const memCfg = getVal('ieee_membership_config');
          if (memCfg) {
            try {
              const parsedCfg = typeof memCfg === 'string' ? JSON.parse(memCfg) : memCfg;
              if (parsedCfg?.feeDisplay) setMembershipFee(parsedCfg.feeDisplay);
            } catch {}
          }

          const tmonials = getVal('ieee_testimonials');
          if (tmonials) {
            try {
              const parsed = typeof tmonials === 'string' ? JSON.parse(tmonials) : tmonials;
              if (Array.isArray(parsed)) {
                setTestimonials(parsed.filter(isVerifiedTestimonial));
              }
            } catch {}
          }

          const notices = getVal('ieee_ticker_notices');
          if (notices) {
            try {
              const parsed = typeof notices === 'string' ? JSON.parse(notices) : notices;
              const activeSettingsNotices = filterActiveAnnouncements(parsed);
              if (activeSettingsNotices.length > 0) {
                setTickerNotices(activeSettingsNotices);
              }
            } catch {}
          }
        }

        if (annRes.status === 'fulfilled' && annRes.value.ok) {
          const annData = await annRes.value.json();
          if (Array.isArray(annData) && annData.length > 0) {
            const activeAnns = filterActiveAnnouncements(annData);
            if (activeAnns.length > 0) {
              setTickerNotices((prev) => {
                const seen = new Set(prev.map((p) => p.text.toLowerCase()));
                const merged = [...prev];
                activeAnns.forEach((a) => {
                  if (!seen.has(a.text.toLowerCase())) merged.push(a);
                });
                return merged;
              });
            }
          }
        }
      } catch (err) {
        console.error('Failed to load site settings', err);
      }
    };

    fetchSettingsAndAnnouncements();

    const handleStorageChange = () => {
      const lmis = localStorage.getItem('ieee_mission') || localStorage.getItem('ieee_mission_statement');
      if (lmis && !isPlaceholderText(lmis)) setMission(lmis);
      const lvis = localStorage.getItem('ieee_vision') || localStorage.getItem('ieee_vision_statement');
      if (lvis && !isPlaceholderText(lvis)) setVision(lvis);
      const lhero = localStorage.getItem('ieee_hero_images');
      if (lhero) {
        try {
          const parsed = typeof lhero === 'string' ? JSON.parse(lhero) : lhero;
          if (Array.isArray(parsed) && parsed.length > 0) setHeroImages(parsed);
        } catch {}
      }
      loadNotices();
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    if (heroPaused || heroImages.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % heroImages.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroImages.length, heroPaused]);

  const [mission, setMission] = useState("To cultivate a culture of innovation, foster teamwork, and enhance student capability in research and design through seminars, hands-on workshops, student-led projects, and professional networking.");
  const [vision, setVision] = useState("To build a world-class center of technical learning and professional excellence that empowers young minds to create engineering solutions for a sustainable and technologically advanced society.");
  const [tickerNotices, setTickerNotices] = useState(() => filterActiveAnnouncements(DEFAULT_TICKER_NOTICES));

  // Derived unified impact stats from single source of truth
  const impactStats = [
    { id: 'members', value: siteStats.members, label: 'Active Members' },
    { id: 'events', value: siteStats.events, label: 'Technical Events' },
    { id: 'awards', value: siteStats.awards, label: 'Recognitions & Awards' },
    { id: 'papers', value: siteStats.papers, label: 'Research Publications' },
    { id: 'chapters', value: siteStats.chapters, label: 'Technical Societies' },
    { id: 'years', value: `${siteStats.yearsActive}+`, label: `Years Since ${BRANCH_INFO.charteredYear}` },
  ];

  const tabContent = {
    mission: {
      title: "Our Mission",
      content: (
        <>
          <p style={{ fontSize: '16px', lineHeight: '1.7', color: 'var(--text-muted)' }}>
            {mission}
          </p>
        </>
      )
    },
    vision: {
      title: "Our Vision",
      content: (
        <>
          <p style={{ fontSize: '16px', lineHeight: '1.7', color: 'var(--text-muted)' }}>
            {vision}
          </p>
        </>
      )
    }
  };

  const [highlights, setHighlights] = useState([]);
  const [carouselIndex, setCarouselIndex] = useState(0);

  const THEME_GRADIENTS = {
    'IEEE Blue': 'linear-gradient(135deg, #00629B 0%, #0a385b 100%)',
    'Purple': 'linear-gradient(135deg, #8b5cf6 0%, #4f46e5 100%)',
    'Cyan': 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    'Green': 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    'Teal': 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)'
  };

  const getEventIcon = (tag) => {
    const t = (tag || '').toLowerCase();
    if (t.includes('sps') || t.includes('signal') || t.includes('iot')) return <Zap size={44} color="#ffffff" aria-hidden="true" style={{ opacity: 0.9, zIndex: 1 }} />;
    if (t.includes('wie') || t.includes('women') || t.includes('group')) return <Users size={44} color="#ffffff" aria-hidden="true" style={{ opacity: 0.9, zIndex: 1 }} />;
    if (t.includes('conference') || t.includes('symposium') || t.includes('award')) return <Award size={44} color="#ffffff" aria-hidden="true" style={{ opacity: 0.9, zIndex: 1 }} />;
    if (t.includes('workshop') || t.includes('bootcamp') || t.includes('hands')) return <BookOpen size={44} color="#ffffff" aria-hidden="true" style={{ opacity: 0.9, zIndex: 1 }} />;
    if (t.includes('hackathon') || t.includes('code')) return <Flame size={44} color="#ffffff" aria-hidden="true" style={{ opacity: 0.9, zIndex: 1 }} />;
    if (t.includes('lecture') || t.includes('seminar') || t.includes('talk')) return <MessageSquare size={44} color="#ffffff" aria-hidden="true" style={{ opacity: 0.9, zIndex: 1 }} />;
    return <Calendar size={44} color="#ffffff" aria-hidden="true" style={{ opacity: 0.9, zIndex: 1 }} />;
  };

  const autoplayRef = useRef(null);

  const resetAutoplay = () => {
    if (autoplayRef.current) {
      clearInterval(autoplayRef.current);
    }
    if (highlights.length > 1) {
      autoplayRef.current = setInterval(() => {
        setCarouselIndex((prev) => (prev + 1) % highlights.length);
      }, 5000);
    }
  };

  useEffect(() => {
    resetAutoplay();
    return () => {
      if (autoplayRef.current) clearInterval(autoplayRef.current);
    };
  }, [highlights.length]);

  const handlePrevSlide = () => {
    setCarouselIndex((prev) => (prev === 0 ? highlights.length - 1 : prev - 1));
    resetAutoplay();
  };

  const handleNextSlide = () => {
    setCarouselIndex((prev) => (prev + 1) % highlights.length);
    resetAutoplay();
  };

  const handleDotClick = (idx) => {
    setCarouselIndex(idx);
    resetAutoplay();
  };

  useEffect(() => {
    const fetchEventsAndHighlights = async () => {
      try {
        const response = await fetch(`${API}/events`);
        if (response.ok) {
          const data = await response.json();
          const rawList = Array.isArray(data) ? data : (data.events || []);
          const validList = rawList.filter(isValidEvent);

          const upcoming = validList
            .filter((evt) => !isEventCompleted(evt.date, evt))
            .sort((a, b) => (parseEventDate(a.date, 'start')?.getTime() ?? Number.MAX_SAFE_INTEGER) - (parseEventDate(b.date, 'start')?.getTime() ?? Number.MAX_SAFE_INTEGER));

          const past = validList
            .filter((evt) => isEventCompleted(evt.date, evt))
            .sort((a, b) => (parseEventDate(b.date, 'end')?.getTime() ?? 0) - (parseEventDate(a.date, 'end')?.getTime() ?? 0));

          setNextUpcomingEvent(upcoming[0] || null);
          setRecentPastEvent(past[0] || null);

          let filtered = validList.filter((evt) => evt.isHighlighted);
          if (filtered.length === 0) {
            filtered = validList.slice(0, 3).map((evt, idx) => ({
              ...evt,
              isHighlighted: true,
              highlightOrder: idx + 1,
              highlightDescription: evt.highlightDescription || evt.desc || evt.description || '',
              highlightTheme: idx === 0 ? 'Purple' : idx === 1 ? 'Cyan' : 'IEEE Blue',
            }));
          }

          filtered.sort((a, b) => (a.highlightOrder || 0) - (b.highlightOrder || 0));
          setHighlights(filtered);
        }
      } catch (err) {
        console.error('Failed to fetch highlighted events:', err);
      } finally {
        setEventsLoaded(true);
      }
    };

    fetchEventsAndHighlights();
  }, []);

  const getStatIconAndColor = (label, index) => {
    const text = (label || '').toLowerCase();
    
    // Choose icon based on keyword or index
    const styles = [
      {
        icon: <Users size={28} />,
        color: '#0F4C5C', // Teal
        bgColor: 'rgba(15, 76, 92, 0.08)'
      },
      {
        icon: <Calendar size={28} />,
        color: '#06b6d4', // Cyan
        bgColor: 'rgba(6, 182, 212, 0.08)'
      },
      {
        icon: <Award size={28} />,
        color: '#f59e0b', // Amber
        bgColor: 'rgba(245, 158, 11, 0.08)'
      },
      {
        icon: <BookOpen size={28} />,
        color: '#10b981', // Emerald
        bgColor: 'rgba(16, 185, 129, 0.08)'
      },
      {
        icon: <Flame size={28} />,
        color: '#f43f5e', // Rose
        bgColor: 'rgba(244, 63, 94, 0.08)'
      },
      {
        icon: <Zap size={28} />,
        color: '#8b5cf6', // Violet
        bgColor: 'rgba(139, 92, 246, 0.08)'
      }
    ];

    if (text.includes('member') || text.includes('volunteer') || text.includes('people') || text.includes('student')) {
      return styles[0];
    } else if (text.includes('event') || text.includes('conducted') || text.includes('seminar')) {
      return styles[1];
    } else if (text.includes('award') || text.includes('won') || text.includes('national')) {
      return styles[2];
    } else if (text.includes('paper') || text.includes('publication') || text.includes('research') || text.includes('book')) {
      return styles[3];
    } else if (text.includes('workshop') || text.includes('hackathon') || text.includes('session')) {
      return styles[4];
    } else if (text.includes('collaboration') || text.includes('partner') || text.includes('industry')) {
      return styles[5];
    }

    return styles[index % styles.length];
  };

  const formatEmbedUrl = (url) => {
    if (!url) return '';
    const cleanUrl = url.trim();
    if (cleanUrl.includes('youtube.com/embed/')) {
      return cleanUrl;
    }
    let videoId = '';
    if (cleanUrl.includes('youtube.com/watch')) {
      try {
        const urlObj = new URL(cleanUrl);
        videoId = urlObj.searchParams.get('v');
      } catch (e) {
        const match = cleanUrl.match(/[?&]v=([^&#]+)/);
        if (match) videoId = match[1];
      }
    } else if (cleanUrl.includes('youtu.be/')) {
      const parts = cleanUrl.split('youtu.be/');
      if (parts.length > 1) {
        videoId = parts[1].split(/[?#]/)[0];
      }
    } else if (cleanUrl.includes('youtube.com/shorts/')) {
      const parts = cleanUrl.split('youtube.com/shorts/');
      if (parts.length > 1) {
        videoId = parts[1].split(/[?#]/)[0];
      }
    } else if (cleanUrl.includes('youtube.com/v/')) {
      const parts = cleanUrl.split('youtube.com/v/');
      if (parts.length > 1) {
        videoId = parts[1].split(/[?#]/)[0];
      }
    }

    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return cleanUrl;
  };

  return (
    <div className="animate-fade-in">
      {/* Custom notice marquee (expired notices filtered automatically) */}
      {tickerNotices.length > 0 && (
        <div className="ticker-wrap" role="region" aria-label="Branch announcements" style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div className="ticker" style={{ animationPlayState: tickerPaused ? 'paused' : 'running' }}>
              {tickerNotices.map((notice, idx) => (
                <span key={notice.id || idx} className="ticker-item">
                  {notice.link ? (
                    <RouterLink to={notice.link} style={{ color: '#ffffff', textDecoration: 'underline', textUnderlineOffset: '3px' }}>
                      {notice.text}
                    </RouterLink>
                  ) : (
                    notice.text
                  )}
                </span>
              ))}
              {/* Duplicate track for continuous marquee loop, hidden from assistive tech */}
              <span aria-hidden="true" style={{ display: 'inline-flex' }}>
                {tickerNotices.map((notice, idx) => (
                  <span key={`dup-${notice.id || idx}`} className="ticker-item">
                    {notice.text}
                  </span>
                ))}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTickerPaused((p) => !p)}
            aria-label={tickerPaused ? 'Resume announcement ticker' : 'Pause announcement ticker'}
            title={tickerPaused ? 'Resume announcements' : 'Pause announcements'}
            style={{
              background: 'rgba(255, 255, 255, 0.14)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              color: '#ffffff',
              borderRadius: '6px',
              padding: '4px 8px',
              marginRight: '12px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              zIndex: 2
            }}
          >
            {tickerPaused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
          </button>
        </div>
      )}

      {/* Hero Section (compact so first screen surfaces key CTAs + next event/activities) */}
      <section
        aria-label="IEEE KEC Student Branch Hero Banner"
        aria-roledescription="carousel"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        onKeyDown={(e) => {
          if (heroImages.length <= 1) return;
          if (e.key === 'ArrowLeft') setCurrentBgIndex((prev) => (prev - 1 + heroImages.length) % heroImages.length);
          if (e.key === 'ArrowRight') setCurrentBgIndex((prev) => (prev + 1) % heroImages.length);
        }}
        style={{
          position: 'relative',
          padding: '48px 0 54px',
          color: '#ffffff',
          textAlign: 'center',
          overflow: 'hidden',
          backgroundColor: '#0f172a'
        }}
      >
        {/* Carousel Background Images with smooth transition */}
        {heroImages.map((img, idx) => (
          <div
            key={idx}
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: `url("${img}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: idx === currentBgIndex ? 1 : 0,
              transition: 'opacity 1.2s ease-in-out',
              zIndex: 0
            }}
          />
        ))}
        {/* Consistent dark readability scrim */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.82) 0%, rgba(15, 76, 92, 0.72) 55%, rgba(15, 23, 42, 0.85) 100%)',
            zIndex: 1
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="hero-emblems-row" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '14px',
            flexWrap: 'wrap',
            marginBottom: '18px'
          }}>
            <img 
              src="/assets/ieee_logo_white.png" 
              alt="IEEE Kongu Engineering College Student Branch emblem" 
              style={{ 
                height: '66px', 
                display: 'block',
                filter: 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.6))'
              }} 
            />
            <span style={{
              padding: '5px 14px',
              backgroundColor: 'rgba(45, 185, 163, 0.22)',
              border: '1px solid rgba(45, 185, 163, 0.55)',
              color: '#e0f2fe',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '700',
              letterSpacing: '0.6px',
              textTransform: 'uppercase'
            }}>
              Branch Code: {BRANCH_INFO.branchCode} • {BRANCH_INFO.section}
            </span>
          </div>

          <h1 style={{
            fontSize: 'clamp(24px, 3.2vw, 40px)',
            lineHeight: '1.22',
            color: '#ffffff',
            marginBottom: '12px',
            fontWeight: '800',
            maxWidth: '900px',
            marginInline: 'auto',
            letterSpacing: '0.4px',
            textShadow: '0 2px 12px rgba(0, 0, 0, 0.65)',
            fontFamily: 'var(--font-sans)'
          }}>
            IEEE Student Branch — Kongu Engineering College
          </h1>

          <p style={{
            fontSize: '15.5px',
            color: '#e2e8f0',
            maxWidth: '680px',
            margin: '0 auto 24px',
            lineHeight: '1.6'
          }}>
            Technical workshops, student research, 6 specialized IEEE chapters, and campus innovation at Perundurai, Erode.
          </p>

          {/* Primary & Secondary Calls to Action */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <RouterLink
              to="/request/membership"
              style={{
                background: 'var(--gradient-cyber)',
                border: '1.5px solid rgba(255, 255, 255, 0.35)',
                color: '#ffffff',
                fontWeight: '700',
                padding: '12px 26px',
                borderRadius: '30px',
                fontSize: '14.5px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.25s ease',
                boxShadow: '0 4px 16px rgba(0, 0, 0, 0.28)'
              }}
              className="hero-btn-hover"
            >
              Register for Membership <ArrowRight size={15} aria-hidden="true" />
            </RouterLink>
            <RouterLink
              to="/events/upcoming"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                backdropFilter: 'blur(10px)',
                border: '1.5px solid rgba(255, 255, 255, 0.45)',
                color: '#ffffff',
                fontWeight: '700',
                padding: '12px 24px',
                borderRadius: '30px',
                fontSize: '14.5px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.25s ease'
              }}
              className="hero-btn-hover"
            >
              <Calendar size={15} aria-hidden="true" /> Upcoming Events
            </RouterLink>
            <RouterLink
              to="/events/past"
              style={{
                backgroundColor: 'rgba(15, 23, 42, 0.55)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                color: '#f1f5f9',
                fontWeight: '600',
                padding: '12px 22px',
                borderRadius: '30px',
                fontSize: '14px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.25s ease'
              }}
              className="hero-btn-hover"
            >
              Past Activities
            </RouterLink>
          </div>

          {/* Accessible Hero Slide Controls */}
          {heroImages.length > 1 && (
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', alignItems: 'center', marginTop: '24px' }}>
              <button
                type="button"
                onClick={() => setCurrentBgIndex((prev) => (prev - 1 + heroImages.length) % heroImages.length)}
                aria-label="Previous campus banner image"
                style={{
                  background: 'rgba(255,255,255,0.16)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: '#ffffff',
                  borderRadius: '50%',
                  width: '28px',
                  height: '28px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <ChevronLeft size={14} aria-hidden="true" />
              </button>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {heroImages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentBgIndex(idx)}
                    style={{
                      width: idx === currentBgIndex ? '22px' : '10px',
                      height: '10px',
                      borderRadius: '999px',
                      border: 'none',
                      backgroundColor: idx === currentBgIndex ? '#ffffff' : 'rgba(255, 255, 255, 0.45)',
                      cursor: 'pointer',
                      padding: 0,
                      transition: 'all 0.3s ease'
                    }}
                    className="hero-dot"
                    aria-label={`Show campus banner slide ${idx + 1} of ${heroImages.length}`}
                    aria-current={idx === currentBgIndex ? 'true' : undefined}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCurrentBgIndex((prev) => (prev + 1) % heroImages.length)}
                aria-label="Next campus banner image"
                style={{
                  background: 'rgba(255,255,255,0.16)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: '#ffffff',
                  borderRadius: '50%',
                  width: '28px',
                  height: '28px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <style>{`
          .hero-btn-hover:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.35) !important;
          }
          .hero-dot:hover {
            background-color: #ffffff !important;
          }
        `}</style>
      </section>

      {/* =========================================================================
          ABOVE-THE-FOLD QUICK ACCESS: NEXT EVENT, RECENT ACTIVITY & MEMBERSHIP
      ========================================================================= */}
      <section aria-label="Quick access to events and membership" style={{ backgroundColor: 'var(--bg-light)', padding: '28px 0 36px', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            {/* Card 1: Next Upcoming Event */}
            <div className="card" style={{ padding: '24px', borderTop: '4px solid var(--secondary)', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--secondary)', backgroundColor: 'rgba(var(--secondary-rgb), 0.1)', padding: '4px 10px', borderRadius: '14px' }}>
                    Next Event
                  </span>
                  <Calendar size={16} aria-hidden="true" style={{ color: 'var(--secondary)' }} />
                </div>
                {!eventsLoaded ? (
                  <p style={{ color: '#475569', fontSize: '13.5px', margin: '10px 0' }}>Checking upcoming schedule...</p>
                ) : nextUpcomingEvent ? (
                  <>
                    <h2 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px', lineHeight: '1.35' }}>
                      {nextUpcomingEvent.title}
                    </h2>
                    <p style={{ fontSize: '13px', color: '#475569', marginBottom: '6px' }}>
                      <strong>Date:</strong> {nextUpcomingEvent.date}
                      {nextUpcomingEvent.venue || nextUpcomingEvent.location ? ` • ${nextUpcomingEvent.venue || nextUpcomingEvent.location}` : ''}
                    </p>
                    {(nextUpcomingEvent.description || nextUpcomingEvent.desc) && (
                      <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.5', marginBottom: '14px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {nextUpcomingEvent.description || nextUpcomingEvent.desc}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <h2 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px' }}>
                      No Upcoming Event Scheduled Yet
                    </h2>
                    <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.55', marginBottom: '14px' }}>
                      New workshops and chapter sessions will be listed as soon as dates are finalized.
                    </p>
                  </>
                )}
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginTop: 'auto', paddingTop: '8px' }}>
                {nextUpcomingEvent && sanitizeRegistrationLink(nextUpcomingEvent.link) ? (
                  <a
                    href={sanitizeRegistrationLink(nextUpcomingEvent.link)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--secondary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    Register Now <ArrowRight size={14} aria-hidden="true" />
                  </a>
                ) : (
                  <RouterLink to="/events/upcoming" style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--secondary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    View Upcoming Events <ArrowRight size={14} aria-hidden="true" />
                  </RouterLink>
                )}
              </div>
            </div>

            {/* Card 2: Recent Activity */}
            <div className="card" style={{ padding: '24px', borderTop: '4px solid var(--accent)', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.8px', color: '#0f766e', backgroundColor: '#ccfbf1', padding: '4px 10px', borderRadius: '14px' }}>
                    Recent Activity
                  </span>
                  <Flame size={16} aria-hidden="true" style={{ color: '#0f766e' }} />
                </div>
                {!eventsLoaded ? (
                  <p style={{ color: '#475569', fontSize: '13.5px', margin: '10px 0' }}>Loading recent branch activity...</p>
                ) : recentPastEvent ? (
                  <>
                    <h2 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px', lineHeight: '1.35' }}>
                      {recentPastEvent.title}
                    </h2>
                    <p style={{ fontSize: '13px', color: '#475569', marginBottom: '6px' }}>
                      <strong>Held:</strong> {recentPastEvent.date}
                      {recentPastEvent.venue || recentPastEvent.location ? ` • ${recentPastEvent.venue || recentPastEvent.location}` : ''}
                    </p>
                    <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.5', marginBottom: '14px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {recentPastEvent.highlights || recentPastEvent.description || recentPastEvent.desc}
                    </p>
                  </>
                ) : (
                  <>
                    <h2 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px' }}>
                      Branch Activities & Media
                    </h2>
                    <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.55', marginBottom: '14px' }}>
                      Explore our society newsletters, technical gallery albums, and student research papers.
                    </p>
                  </>
                )}
              </div>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', marginTop: 'auto', paddingTop: '8px' }}>
                <RouterLink to="/events/past" style={{ fontSize: '13.5px', fontWeight: '700', color: '#0f766e', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Past Events Archive <ArrowRight size={14} aria-hidden="true" />
                </RouterLink>
                <RouterLink to="/media/newsletters" style={{ fontSize: '13px', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>
                  Newsletters →
                </RouterLink>
              </div>
            </div>

            {/* Card 3: Membership Registration */}
            <div className="card" style={{ padding: '24px', borderTop: '4px solid var(--primary)', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', gap: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--primary)', backgroundColor: 'rgba(var(--primary-rgb), 0.08)', padding: '4px 10px', borderRadius: '14px' }}>
                    Membership
                  </span>
                  <Users size={16} aria-hidden="true" style={{ color: 'var(--primary)' }} />
                </div>
                <h2 style={{ fontSize: '17px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px', lineHeight: '1.35' }}>
                  Join KEC IEEE Student Branch
                </h2>
                <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.55', marginBottom: '14px' }}>
                  Open to Kongu Engineering College students across all departments. Configured fee: <strong>{membershipFee}</strong> (verify current cycle tariff on the registration page).
                </p>
              </div>
              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center', marginTop: 'auto', paddingTop: '8px' }}>
                <RouterLink to="/request/membership" style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--primary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Apply Online <ArrowRight size={14} aria-hidden="true" />
                </RouterLink>
                <RouterLink to="/request/forms" style={{ fontSize: '13px', fontWeight: '600', color: '#475569', textDecoration: 'none' }}>
                  All Request Forms →
                </RouterLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          ABOUT IEEE GLOBAL SECTION
      ========================================================================= */}
      <section className="section-padding scroll-reveal" style={{ backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span style={{
              padding: '6px 16px',
              backgroundColor: 'rgba(var(--secondary-rgb), 0.08)',
              color: 'var(--secondary)',
              border: '1px solid rgba(var(--secondary-rgb), 0.2)',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              display: 'inline-block',
              marginBottom: '10px'
            }}>
              Global Organization
            </span>
            <h2 className="font-serif" style={{ fontSize: '32px', color: 'var(--primary)', fontWeight: '800', marginBottom: '8px' }}>
              About IEEE (Global)
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '15px', maxWidth: '650px', margin: '0 auto' }}>
              Institute of Electrical and Electronics Engineers — Advancing Technology for Humanity across 160+ Countries.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px', alignItems: 'stretch' }}>
            {/* Overview Card */}
            <div className="card" style={{ padding: '36px', borderTop: '4px solid var(--secondary)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <h3 style={{ fontSize: '22px', marginBottom: '16px', color: 'var(--primary)', fontWeight: '800' }}>
                What is IEEE?
              </h3>
              <p style={{ marginBottom: '14px', color: 'var(--text-muted)', fontSize: '14.5px', lineHeight: '1.7' }}>
                IEEE is the world's largest technical professional organization dedicated to advancing technology for the benefit of humanity.
              </p>
              <p style={{ marginBottom: '14px', color: 'var(--text-muted)', fontSize: '14.5px', lineHeight: '1.7' }}>
                Through its highly cited publications, global conferences, technology standards, and professional & educational activities, IEEE is the trusted voice across aerospace, computer science, telecommunications, biomedical engineering, and electric power.
              </p>
              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '12px' }}>
                <div style={{ padding: '10px 16px', background: 'var(--bg-light)', borderRadius: '10px', borderLeft: '3px solid var(--secondary)' }}>
                  <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--primary)', display: 'block' }}>420,000+</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Global Members</span>
                </div>
                <div style={{ padding: '10px 16px', background: 'var(--bg-light)', borderRadius: '10px', borderLeft: '3px solid #06b6d4' }}>
                  <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--primary)', display: 'block' }}>160+</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Countries</span>
                </div>
                <div style={{ padding: '10px 16px', background: 'var(--bg-light)', borderRadius: '10px', borderLeft: '3px solid #10b981' }}>
                  <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--primary)', display: 'block' }}>1,800+</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Conferences Annually</span>
                </div>
              </div>
            </div>

            {/* Vision & Mission Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="card" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'flex-start', borderLeft: '4px solid var(--secondary)' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'rgba(var(--secondary-rgb), 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Target size={22} style={{ color: 'var(--secondary)' }} />
                </div>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '750', color: 'var(--primary)', marginBottom: '6px' }}>Core Vision</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', lineHeight: '1.6', margin: 0 }}>
                    IEEE will be essential to the global technical community and universally recognized for the contributions of technology in improving global human conditions.
                  </p>
                </div>
              </div>

              <div className="card" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'flex-start', borderLeft: '4px solid #06b6d4' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'rgba(6, 182, 212, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Compass size={22} style={{ color: '#06b6d4' }} />
                </div>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '750', color: 'var(--primary)', marginBottom: '6px' }}>Core Mission</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', lineHeight: '1.6', margin: 0 }}>
                    To foster technological innovation and excellence for the benefit of humanity through educational initiatives, standards, and community engagement.
                  </p>
                </div>
              </div>

              <div className="card" style={{ padding: '24px', display: 'flex', gap: '16px', alignItems: 'flex-start', borderLeft: '4px solid #10b981' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Globe size={22} style={{ color: '#10b981' }} />
                </div>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '750', color: 'var(--primary)', marginBottom: '6px' }}>Global Influence</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', lineHeight: '1.6', margin: 0 }}>
                    Home to more than 4.5 million research documents in IEEE Xplore, driving wireless standards like Wi-Fi (802.11) and foundational tech worldwide.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          ABOUT KEC IEEE STUDENT BRANCH SECTION
      ========================================================================= */}
      <section className="section-padding scroll-reveal" style={{ backgroundColor: 'var(--bg-light)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '40px',
            alignItems: 'center',
            marginBottom: '48px'
          }}>
            {/* Left Column: Text */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <span style={{
                padding: '6px 16px',
                backgroundColor: 'rgba(var(--secondary-rgb), 0.08)',
                color: 'var(--secondary)',
                border: '1px solid rgba(var(--secondary-rgb), 0.2)',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                display: 'inline-block',
                alignSelf: 'flex-start'
              }}>
                Student Branch Code: 30041
              </span>
              <h2 className="font-serif" style={{ fontSize: '32px', color: 'var(--primary)', fontWeight: '800' }}>
                About KEC IEEE Student Branch
              </h2>
              <p style={{ fontSize: '15px', lineHeight: '1.7', color: 'var(--text-muted)' }}>
                The <strong>KEC IEEE Student Branch</strong> (IEEE KEC SB) at Kongu Engineering College was chartered under the IEEE Madras Section to build a world-class center of technical learning and professional excellence.
              </p>
              <p style={{ fontSize: '15px', lineHeight: '1.7', color: 'var(--text-muted)' }}>
                We host 6 active society chapters (APS, Computer Society, WIE, RAS, PES, ComSoc) along with specialized student committees. Our members organize international conferences, hackathons, robotics bootcamps, and philanthropic community outreach programs.
              </p>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '8px' }}>
                <RouterLink
                  to="/request/membership"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: 'var(--secondary)',
                    color: '#ffffff',
                    fontWeight: '700',
                    padding: '12px 28px',
                    borderRadius: '25px',
                    fontSize: '14px',
                    textDecoration: 'none',
                    boxShadow: '0 4px 15px rgba(var(--secondary-rgb), 0.25)'
                  }}
                >
                  Join KEC IEEE SB Today <ArrowRight size={14} />
                </RouterLink>
                <RouterLink
                  to="/execomm"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: '#ffffff',
                    color: 'var(--primary)',
                    fontWeight: '700',
                    padding: '12px 28px',
                    borderRadius: '25px',
                    fontSize: '14px',
                    textDecoration: 'none',
                    border: '1px solid var(--border-subtle)'
                  }}
                >
                  View Executive Committee
                </RouterLink>
              </div>
            </div>

            {/* Right Column: Campus Image */}
            <div style={{ textAlign: 'center', position: 'relative' }}>
              <img 
                src={aboutImage} 
                alt="KEC IEEE Student Branch Campus" 
                style={{ 
                  width: '100%', 
                  maxHeight: '380px', 
                  objectFit: 'cover', 
                  borderRadius: '20px',
                  boxShadow: 'var(--shadow-lg)',
                  border: '2px solid rgba(255, 255, 255, 0.8)'
                }} 
              />
              <div style={{
                position: 'absolute',
                bottom: '16px',
                left: '16px',
                right: '16px',
                background: 'rgba(15, 23, 42, 0.85)',
                backdropFilter: 'blur(10px)',
                borderRadius: '12px',
                padding: '12px 20px',
                color: '#ffffff',
                textAlign: 'left',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <span style={{ fontSize: '13px', fontWeight: '700', display: 'block' }}>Autonomous Green Campus</span>
                  <span style={{ fontSize: '11px', color: '#94a3b8' }}>Perundurai, Erode, Tamil Nadu</span>
                </div>
                <span style={{ fontSize: '12px', fontWeight: '800', color: '#38bdf8', background: 'rgba(56, 189, 248, 0.15)', padding: '4px 10px', borderRadius: '8px' }}>NAAC A++</span>
              </div>
            </div>
          </div>

          {/* Core Impact Pillars */}
          <div style={{ marginTop: '30px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', color: 'var(--primary)', textAlign: 'center', marginBottom: '24px' }}>
              Our Core Impact Pillars
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
              {[
                { icon: Cpu, title: "Technical Growth", desc: "Hands-on experience with cutting edge AI, IoT, RF Antennas, and VLSI systems via practical bootcamps.", color: "var(--secondary)" },
                { icon: Target, title: "Leadership Excellence", desc: "Lead real project teams, head operational committees, and manage university-wide technical symposiums.", color: "#06b6d4" },
                { icon: BookOpen, title: "Research & Publishing", desc: "Direct seed funding and faculty mentorship to present papers at IEEE indexed conferences and journals.", color: "#10b981" },
                { icon: Users, title: "Global Peer Network", desc: "Direct channels to connect with international researchers, industry stalwarts, and IEEE Madras Section peers.", color: "#8b5cf6" },
              ].map(({ icon: Icon, title, desc, color }, idx) => (
                <div key={idx} className="card" style={{ padding: '24px', borderTop: `3px solid ${color}`, borderRadius: '14px', backgroundColor: '#ffffff' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                    <Icon size={22} style={{ color }} />
                  </div>
                  <h4 style={{ fontSize: '16px', fontWeight: '750', color: 'var(--primary)', marginBottom: '8px' }}>{title}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          WHY JOIN IEEE PERKS SECTION
      ========================================================================= */}
      <section className="section-padding scroll-reveal" style={{ backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span style={{
              padding: '6px 16px',
              backgroundColor: 'rgba(var(--secondary-rgb), 0.08)',
              color: 'var(--secondary)',
              border: '1px solid rgba(var(--secondary-rgb), 0.2)',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              display: 'inline-block',
              marginBottom: '10px'
            }}>
              Member Advantages
            </span>
            <h2 className="font-serif" style={{ fontSize: '32px', color: 'var(--primary)', fontWeight: '800', marginBottom: '8px' }}>
              Why Join KEC IEEE SB?
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '15px', maxWidth: '600px', margin: '0 auto' }}>
              Being part of IEEE KEC SB unlocks resources, international exposure, and professional recognition.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
            {[
              { title: "Global Technical Network", desc: "Access a worldwide community of professionals, engineers, and scientists across 160+ countries.", icon: Globe, color: "var(--secondary)" },
              { title: "IEEE Xplore Digital Access", desc: "Access millions of peer-reviewed research papers, journals, and tech publications with deep student subsidies.", icon: BookOpen, color: "#06b6d4" },
              { title: "Leadership & Steering Roles", desc: "Build team management, event execution, and administrative leadership skills early in your college career.", icon: Shield, color: "#f59e0b" },
              { title: "International Hackathons", desc: "Participate in global competitions like IEEEXtreme, regional congresses, and international design summits.", icon: Sparkles, color: "#10b981" },
              { title: "Hands-on Bootcamps", desc: "Enjoy free or discounted entries to advanced bootcamps in AI, Antenna Simulation, Cloud, and Embedded systems.", icon: Cpu, color: "#ec4899" },
              { title: "Career & Placement Edge", desc: "Distinguish your profile for core placements, higher studies, and prestigious research fellowship applications.", icon: Award, color: "#8b5cf6" }
            ].map(({ title, desc, icon: Icon, color }, idx) => (
              <div key={idx} className="card" style={{ padding: '24px', borderRadius: '16px', borderTop: `3px solid ${color}`, display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '10px', backgroundColor: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={20} style={{ color }} />
                </div>
                <div>
                  <h4 style={{ fontSize: '15.5px', fontWeight: '750', color: 'var(--primary)', marginBottom: '6px' }}>{title}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: '1.6', margin: 0 }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Direct CTA */}
          <div style={{ textAlign: 'center', marginTop: '36px' }}>
            <RouterLink
              to="/request/membership"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'var(--secondary)',
                color: '#ffffff',
                fontWeight: '700',
                padding: '14px 36px',
                borderRadius: '30px',
                fontSize: '15px',
                textDecoration: 'none',
                boxShadow: '0 4px 15px rgba(var(--secondary-rgb), 0.3)'
              }}
            >
              Register for Membership Online <ArrowRight size={16} />
            </RouterLink>
          </div>
        </div>
      </section>

      {/* Society Quick Access Section */}
      <section id="societies-section" className="section-padding scroll-reveal" style={{ backgroundColor: 'var(--bg-light)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '32px', marginBottom: '12px', fontWeight: '800', color: 'var(--primary)' }}>Society Quick Access</h2>
            <div style={{ width: '60px', height: '3px', backgroundColor: 'var(--secondary)', margin: '0 auto 16px' }}></div>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', marginInline: 'auto' }}>
              Quick access to our specialized technical societies and affinity chapters.
            </p>
          </div>
          <div className="society-grid">
            {societiesList.map((soc) => {
              let key = '';
              const nameLower = soc.name.toLowerCase();
              if (nameLower.includes('antennas') || nameLower.includes('propagation') || nameLower.includes('aps')) key = 'ap-s';
              else if (nameLower.includes('computer')) key = 'computer-society';
              else if (nameLower.includes('women') || nameLower.includes('wie')) key = 'wie';
              else if (nameLower.includes('robotics') || nameLower.includes('ras')) key = 'ras';
              else if (nameLower.includes('power') || nameLower.includes('pes')) key = 'pes';
              else if (nameLower.includes('communications') || nameLower.includes('comsoc')) key = 'comsoc';

              const themeColor = soc.theme?.primary || 'var(--secondary)';
              
              // Choose appropriate icon
              let socIcon = <BookOpen size={24} />;
              if (key === 'ap-s') socIcon = <MessageSquare size={24} />;
              else if (key === 'computer-society') socIcon = <Award size={24} />;
              else if (key === 'wie') socIcon = <Users size={24} />;
              else if (key === 'ras') socIcon = <Award size={24} />;
              else if (key === 'pes') socIcon = <Zap size={24} />;
              else if (key === 'comsoc') socIcon = <Globe size={24} />;

              return (
                <div key={key} className="card society-card-hover" style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  backgroundColor: '#ffffff',
                  borderTop: `4px solid ${themeColor}`,
                  borderLeft: `1px solid rgba(${hexToRgb(themeColor)}, 0.15)`,
                  borderRight: `1px solid rgba(${hexToRgb(themeColor)}, 0.15)`,
                  borderBottom: `1px solid rgba(${hexToRgb(themeColor)}, 0.15)`,
                  borderRadius: '16px',
                  padding: '28px',
                  transition: 'all 0.3s ease',
                  height: '100%'
                }}>
                  <div>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '10px',
                      backgroundColor: `rgba(${hexToRgb(themeColor)}, 0.08)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: themeColor,
                      marginBottom: '20px'
                    }}>
                      {socIcon}
                    </div>
                    <h3 style={{ fontSize: '17px', fontWeight: '800', marginBottom: '8px', color: 'var(--primary)' }}>
                      {soc.name}
                    </h3>
                    <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '24px', margin: '0' }}>
                      {soc.tagline || soc.description}
                    </p>
                  </div>
                  <RouterLink to={`/execomm/${key}`} style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    color: themeColor,
                    fontWeight: '700',
                    fontSize: '13.5px',
                    textDecoration: 'none',
                    marginTop: 'auto'
                  }}>
                    View Roster & Milestones <ArrowRight size={14} />
                  </RouterLink>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Impact In Numbers Section */}
      <section className="section-padding scroll-reveal" style={{ backgroundColor: '#ffffff', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h2 style={{ fontSize: '32px', marginBottom: '12px', fontWeight: '800', color: 'var(--primary)' }}>Our Impact in Numbers</h2>
            <div style={{ width: '60px', height: '3px', backgroundColor: 'var(--secondary)', margin: '0 auto 14px' }}></div>
            <p style={{ color: '#475569', maxWidth: '620px', marginInline: 'auto', marginBottom: '6px' }}>
              Consistent branch-wide figures shared across our portal.
            </p>
            <p style={{ fontSize: '12.5px', color: '#475569', fontWeight: '600' }}>
              {siteStats.asOfLabel}
            </p>
          </div>
          <div className="home-stats-grid">
            {impactStats.map((stat, idx) => {
              const { icon, color, bgColor } = getStatIconAndColor(stat.label, idx);
              return (
                <div key={stat.id || idx} className="stat-card-hover home-stat-item">
                  <div className="home-stat-icon-wrapper" aria-hidden="true" style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '12px',
                    backgroundColor: bgColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: color,
                    boxShadow: `inset 0 0 10px rgba(${color === '#0F4C5C' ? '15, 76, 92' : '0, 0, 0'}, 0.02)`
                  }}>
                    {icon}
                  </div>
                  <div>
                    <div className="home-stat-value" style={{ fontSize: '28px', fontWeight: '800', color: 'var(--primary)', lineHeight: '1.2' }}>
                      <AnimatedCounter value={stat.value} />
                    </div>
                    <div className="home-stat-label" style={{ fontSize: '14px', color: '#475569', fontWeight: '600' }}>{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Tabs Section (Adaptive Content) */}
      <section className="section-padding scroll-reveal" style={{ backgroundColor: 'var(--bg-light)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '32px', marginBottom: '12px' }}>Operational Keystones</h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', marginInline: 'auto' }}>
              Learn more about the foundation, trust, and engineering bodies that drive IEEE activities at Kongu Engineering College.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '40px',
            alignItems: 'center'
          }}>
            {/* Left Column: YouTube Video */}
            <div style={{ width: '100%' }}>
              <div className="video-frame-container" style={{
                position: 'relative',
                paddingBottom: '56.25%', // 16:9 aspect ratio
                height: 0,
                borderRadius: '16px',
                border: '6px solid #ffffff',
                boxShadow: '0 20px 40px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.04)',
                overflow: 'hidden',
                backgroundColor: '#0f172a'
              }}>
                <iframe
                  src={formatEmbedUrl(keystonesVideoUrl)}
                  title="IEEE KEC SB Promotional Video"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 'none'
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>

            {/* Right Column: Mission / Vision Tabs & Content */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Tab Navigation */}
              <div role="tablist" aria-label="Mission and Vision" style={{
                display: 'flex',
                gap: '12px',
                borderBottom: '2px solid var(--border-subtle)',
                paddingBottom: '16px'
              }}>
                {[
                  { id: 'mission', label: 'Mission' },
                  { id: 'vision', label: 'Vision' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={activeTab === tab.id}
                    aria-controls={`tabpanel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      padding: '10px 24px',
                      fontSize: '14px',
                      fontWeight: '600',
                      borderRadius: '30px',
                      border: 'none',
                      cursor: 'pointer',
                      background: activeTab === tab.id ? 'var(--gradient-cyber)' : '#ffffff',
                      color: activeTab === tab.id ? '#ffffff' : '#475569',
                      boxShadow: activeTab === tab.id ? '0 4px 12px rgba(6, 182, 212, 0.35)' : 'var(--shadow-sm)',
                      transition: 'var(--transition-fast)'
                    }}
                    className="tab-hover"
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content Card */}
              <div
                key={activeTab}
                role="tabpanel"
                id={`tabpanel-${activeTab}`}
                aria-labelledby={`tab-${activeTab}`}
                className="card animate-fade-in"
                style={{ 
                  padding: '36px', 
                  minHeight: '220px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'center',
                  margin: 0,
                  border: '1px solid var(--border-subtle)'
                }}
              >
                <h3 style={{ fontSize: '20px', marginBottom: '12px', color: 'var(--primary)', borderLeft: '4px solid var(--secondary)', paddingLeft: '12px', fontWeight: '800' }}>
                  {tabContent[activeTab].title}
                </h3>
                <div style={{ color: 'var(--text-dark)' }}>
                  {tabContent[activeTab].content}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Member Testimonials Section */}
      <section className="section-padding scroll-reveal" style={{ backgroundColor: 'var(--bg-light)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '44px' }}>
            <h2 style={{ fontSize: '32px', marginBottom: '12px', fontWeight: '800', color: 'var(--primary)' }}>Member Voices</h2>
            <div style={{ width: '60px', height: '3px', backgroundColor: 'var(--secondary)', margin: '0 auto 12px' }}></div>
            <p style={{ color: '#475569', fontSize: '14.5px', maxWidth: '580px', marginInline: 'auto' }}>
              Verified experiences shared by KEC IEEE Student Branch members and alumni.
            </p>
          </div>

          <div
            style={{ position: 'relative', maxWidth: '800px', margin: '0 auto', padding: testimonials.length > 1 ? '0 40px' : '0' }}
            role="region"
            aria-roledescription={testimonials.length > 0 ? 'carousel' : undefined}
            aria-label="Member testimonials"
            onKeyDown={(e) => {
              if (testimonials.length <= 1) return;
              if (e.key === 'ArrowLeft') setCurrentTestimonialIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length);
              if (e.key === 'ArrowRight') setCurrentTestimonialIdx((prev) => (prev + 1) % testimonials.length);
            }}
          >
            {testimonials.length > 0 ? (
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
                  minHeight: '220px',
                  justifyContent: 'center'
                }}>
                  <Quote size={40} aria-hidden="true" style={{ color: 'rgba(var(--secondary-rgb), 0.2)', marginBottom: '16px' }} />
                  <p style={{
                    fontSize: '16px',
                    lineHeight: '1.7',
                    color: 'var(--text-dark)',
                    fontStyle: 'italic',
                    marginBottom: '20px',
                    fontWeight: '500'
                  }}>
                    "{testimonials[currentTestimonialIdx].text}"
                  </p>
                  <div>
                    <h4 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--primary)' }}>
                      {testimonials[currentTestimonialIdx].author}
                    </h4>
                    <span style={{ fontSize: '12.5px', color: '#475569', fontWeight: '600' }}>
                      {testimonials[currentTestimonialIdx].role}
                    </span>
                  </div>
                </div>

                {/* Carousel Navigation Buttons */}
                {testimonials.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setCurrentTestimonialIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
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
                      title="Previous testimonial"
                      aria-label="Previous member testimonial"
                    >
                      <ChevronLeft size={20} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentTestimonialIdx((prev) => (prev + 1) % testimonials.length)}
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
                      title="Next testimonial"
                      aria-label="Next member testimonial"
                    >
                      <ChevronRight size={20} aria-hidden="true" />
                    </button>

                    {/* Dots indicator */}
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '24px' }}>
                      {testimonials.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCurrentTestimonialIdx(idx)}
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            border: 'none',
                            backgroundColor: idx === currentTestimonialIdx ? 'var(--secondary)' : 'rgba(var(--secondary-rgb), 0.25)',
                            cursor: 'pointer',
                            padding: 0,
                            transition: 'all 0.3s ease'
                          }}
                          aria-label={`Go to testimonial ${idx + 1} of ${testimonials.length}`}
                          aria-current={idx === currentTestimonialIdx ? 'true' : undefined}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="card" style={{ padding: '36px 28px', textAlign: 'center', backgroundColor: '#ffffff', border: '1px solid var(--border-subtle)' }}>
                <MessageSquare size={32} aria-hidden="true" style={{ color: 'var(--secondary)', marginBottom: '12px', opacity: 0.75 }} />
                <h3 style={{ fontSize: '18px', fontWeight: '750', color: 'var(--primary)', marginBottom: '8px' }}>
                  Verified Member Stories Coming Soon
                </h3>
                <p style={{ fontSize: '14px', color: '#475569', lineHeight: '1.6', maxWidth: '520px', margin: '0 auto 18px' }}>
                  Attributed testimonials from KEC IEEE Student Branch members and alumni will appear here once reviewed and approved by the editorial board.
                </p>
                <RouterLink to="/contact" style={{ fontSize: '13.5px', fontWeight: '700', color: 'var(--secondary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  Share Your Branch Story <ArrowRight size={14} aria-hidden="true" />
                </RouterLink>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Flagship Events Section */}
      <section style={{ backgroundColor: '#ffffff', padding: '40px 0 80px', overflow: 'hidden' }} className="scroll-reveal">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h2 style={{ fontSize: '32px', marginBottom: '12px' }}>Event Highlights</h2>
              <p style={{ color: '#475569' }}>Catch up with our featured workshops, conferences, and chapter initiatives.</p>
            </div>
            <RouterLink to="/events/past" className="btn btn-outline" style={{ display: 'flex', gap: '8px', padding: '10px 20px', fontSize: '14px' }}>
              View All Events <ArrowRight size={16} aria-hidden="true" />
            </RouterLink>
          </div>

          {highlights.length > 0 ? (
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label="Event highlights"
              onKeyDown={(e) => {
                if (highlights.length <= 1) return;
                if (e.key === 'ArrowLeft') handlePrevSlide();
                if (e.key === 'ArrowRight') handleNextSlide();
              }}
              style={{ position: 'relative', width: '100%', margin: '0 auto', paddingBottom: '20px' }}
            >
              {/* Navigation Arrows */}
              {highlights.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevSlide}
                    className="event-slider-arrow left"
                    title="Previous Slide"
                    aria-label="Previous highlighted event"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={handleNextSlide}
                    className="event-slider-arrow right"
                    title="Next Slide"
                    aria-label="Next highlighted event"
                  >
                    ›
                  </button>
                </>
              )}

              {/* Carousel Track */}
              <div className="event-slider-track">
                {[...Array(Math.min(3, highlights.length))].map((_, offset) => {
                  if (highlights.length === 0) return null;
                  
                  let itemIndex;
                  if (highlights.length === 1) {
                    itemIndex = 0;
                  } else {
                    itemIndex = (carouselIndex + offset - 1 + highlights.length) % highlights.length;
                  }
                  
                  const evt = highlights[itemIndex];
                  const isCenter = offset === 1 || highlights.length === 1;
                  
                  if (!evt) return null;
                  const isPastEvt = isEventCompleted(evt.date, evt);
                  
                  return (
                    <div
                      key={`${evt._id || evt.id || itemIndex}-${offset}`}
                      className={`event-slide-card ${isCenter ? 'center' : 'side'}`}
                      onClick={() => {
                        if (!isCenter && highlights.length > 1) {
                          setCarouselIndex(itemIndex);
                          resetAutoplay();
                        }
                      }}
                      style={{
                        backgroundColor: '#ffffff',
                        border: isCenter ? '2px solid var(--border-focus)' : '1px solid var(--border-subtle)',
                        boxShadow: isCenter ? '0 20px 45px rgba(var(--secondary-rgb), 0.22)' : 'var(--shadow-sm)'
                      }}
                    >
                      {/* Cover Image or pre-defined Gradient Theme */}
                      <div className="event-slide-cover">
                        {evt.highlightImage || evt.banner ? (
                          <img src={evt.highlightImage || evt.banner} alt={`${evt.title} cover image`} className="event-slide-cover-img" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                        ) : (
                          <div className="event-slide-cover-gradient" style={{
                            background: THEME_GRADIENTS[evt.highlightTheme] || THEME_GRADIENTS['Purple']
                          }}>
                            <div className="event-slide-cover-circle" />
                            {getEventIcon(evt.tag)}
                          </div>
                        )}

                        {/* Event Category Tag */}
                        {evt.tag && (
                          <span className="event-card-badge">
                            {evt.tag}
                          </span>
                        )}
                      </div>

                      {/* Content Section */}
                      <div className="event-slide-content">
                        <div>
                          <div className="event-slide-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <span style={{ fontSize: '12px', color: '#475569', fontWeight: '600' }}>{evt.date}</span>
                            <span style={{
                              fontSize: '10px',
                              fontWeight: '750',
                              color: isPastEvt ? '#334155' : '#0369a1',
                              backgroundColor: isPastEvt ? '#f1f5f9' : '#e0f2fe',
                              border: `1px solid ${isPastEvt ? '#cbd5e1' : '#bae6fd'}`,
                              padding: '2px 8px',
                              borderRadius: '20px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px'
                            }}>
                              {isPastEvt ? 'Completed' : 'Upcoming'}
                            </span>
                          </div>
                          
                          <h3 className="event-slide-title">
                            {evt.title}
                          </h3>
                          
                          {isCenter && (
                            <p className="event-slide-snippet" style={{ marginTop: '8px' }}>
                              {evt.highlightDescription || evt.desc || evt.description}
                            </p>
                          )}
                        </div>

                        {isCenter && (
                          <RouterLink to={isPastEvt ? '/events/past' : '/events/upcoming'} className="event-slide-link">
                            {isPastEvt ? 'View Event Archive →' : 'View Event Details →'}
                          </RouterLink>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Carousel Indicators (Dots) */}
              {highlights.length > 1 && (
                <div className="event-slider-dots">
                  {highlights.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleDotClick(idx)}
                      className={`event-slider-dot ${carouselIndex === idx ? 'active' : ''}`}
                      aria-label={`Go to highlighted event ${idx + 1} of ${highlights.length}`}
                      aria-current={carouselIndex === idx ? 'true' : undefined}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '44px 20px', color: '#475569', backgroundColor: '#ffffff' }}>
              <p style={{ fontSize: '15.5px', fontWeight: '600', marginBottom: '12px' }}>
                No highlighted events are currently listed.
              </p>
              <RouterLink to="/events/upcoming" style={{ color: 'var(--secondary)', fontWeight: '700', textDecoration: 'none' }}>
                Browse Events Calendar →
              </RouterLink>
            </div>
          )}
        </div>
      </section>

      {/* Concise About This Website Portal Section */}
      <section className="section-padding scroll-reveal" style={{ backgroundColor: 'var(--bg-light)', borderTop: '1px solid var(--border-subtle)', padding: '56px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <span style={{
              padding: '5px 14px',
              backgroundColor: 'rgba(var(--secondary-rgb), 0.1)',
              color: 'var(--secondary)',
              borderRadius: '20px',
              fontSize: '11.5px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              display: 'inline-block',
              marginBottom: '10px'
            }}>
              Portal Overview
            </span>
            <h2 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--primary)', marginBottom: '10px' }}>
              {PORTAL_ABOUT_INFO.title}
            </h2>
            <p style={{ color: '#475569', maxWidth: '720px', marginInline: 'auto', fontSize: '14.5px', lineHeight: '1.65' }}>
              {PORTAL_ABOUT_INFO.purpose}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            <div className="card" style={{ padding: '24px', backgroundColor: '#ffffff', borderTop: '3px solid var(--primary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <Users size={18} aria-hidden="true" style={{ color: 'var(--primary)' }} />
                <h3 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--primary)', margin: 0 }}>Intended Users</h3>
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', color: '#475569', fontSize: '13.5px', lineHeight: '1.65' }}>
                {PORTAL_ABOUT_INFO.intendedUsers.map((u, idx) => (
                  <li key={idx} style={{ marginBottom: '6px' }}>{u}</li>
                ))}
              </ul>
            </div>

            <div className="card" style={{ padding: '24px', backgroundColor: '#ffffff', borderTop: '3px solid var(--secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <Layers size={18} aria-hidden="true" style={{ color: 'var(--secondary)' }} />
                <h3 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--primary)', margin: 0 }}>Key Features</h3>
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', color: '#475569', fontSize: '13.5px', lineHeight: '1.65' }}>
                {PORTAL_ABOUT_INFO.features.map((f, idx) => (
                  <li key={idx} style={{ marginBottom: '6px' }}>{f}</li>
                ))}
              </ul>
            </div>

            <div className="card" style={{ padding: '24px', backgroundColor: '#ffffff', borderTop: '3px solid var(--accent)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <Info size={18} aria-hidden="true" style={{ color: 'var(--accent)' }} />
                <h3 style={{ fontSize: '16px', fontWeight: '800', color: 'var(--primary)', margin: 0 }}>Built With</h3>
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', color: '#475569', fontSize: '13.5px', lineHeight: '1.65' }}>
                {PORTAL_ABOUT_INFO.technologies.map((t, idx) => (
                  <li key={idx} style={{ marginBottom: '6px' }}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Visit Us Map Section */}
      <section className="section-padding" style={{ backgroundColor: 'var(--bg-light)', borderTop: '1px solid var(--border-subtle)', padding: '60px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '30px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px' }}>Visit Us</h2>
            <div style={{ width: '60px', height: '3px', backgroundColor: 'var(--secondary)', margin: '0 auto 16px' }}></div>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', marginInline: 'auto' }}>
              Find us on Google Maps or drop by the Kongu Engineering College campus.
            </p>
          </div>
          
          <div style={{
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-md)',
            border: '1px solid var(--border-subtle)',
            backgroundColor: '#ffffff',
            padding: '12px',
            maxWidth: '1000px',
            margin: '0 auto'
          }}>
            <iframe
              src="https://maps.google.com/maps?q=Kongu%20Engineering%20College,%20Perundurai,%20Erode,%20Tamil%20Nadu&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="350"
              style={{ border: 0, display: 'block', borderRadius: '8px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Kongu Engineering College Map"
            />
          </div>
        </div>
      </section>



      <style>{`
        .video-frame-container {
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .video-frame-container:hover {
          transform: translateY(-4px);
          box-shadow: 0 30px 60px rgba(15, 23, 42, 0.18), 0 0 25px rgba(var(--secondary-rgb), 0.15) !important;
        }
        .tab-hover:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(var(--secondary-rgb), 0.2) !important;
        }
        .stat-card-hover:hover {
          transform: translateY(-4px);
          border-color: rgba(var(--secondary-rgb), 0.3) !important;
          box-shadow: var(--shadow-md) !important;
        }
        .home-stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .home-stat-item {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 24px 20px;
          border-radius: 16px;
          background-color: #ffffff;
          border: 1px solid var(--border-subtle);
          box-shadow: var(--shadow-sm);
          transition: all 0.3s ease;
          cursor: pointer;
        }
        @media (max-width: 1024px) {
          .home-stats-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 24px;
          }
        }
        @media (max-width: 480px) {
          .home-stats-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }
          .home-stat-item {
            padding: 12px 10px;
            gap: 8px;
            border-radius: 12px;
          }
          .home-stat-icon-wrapper {
            width: 40px !important;
            height: 40px !important;
            border-radius: 8px !important;
          }
          .home-stat-icon-wrapper svg {
            width: 20px !important;
            height: 20px !important;
          }
          .home-stat-value {
            font-size: 20px !important;
          }
          .home-stat-label {
            font-size: 11px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Home;
