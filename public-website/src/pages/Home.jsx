import React, { useState, useEffect, useRef } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import API from '../services/api';
import { isValidDatabaseEvent, isAnnouncementActive } from '../utils/dbHelpers';
import { Award, BookOpen, Calendar, Users, ArrowRight, ShieldCheck, Flame, Zap, ChevronLeft, ChevronRight, Quote, MessageSquare, Globe, Target, Compass, Landmark, Cpu, Heart, CheckCircle2, Sparkles, Shield } from 'lucide-react';
import { societiesData } from '../data/societiesData';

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

  // Dynamic state hooks for admin-editable components
  const [heroImages, setHeroImages] = useState(['/assets/kec_gate.jpg', '/assets/kec_itpark.jpg', '/assets/kec_admin.jpg']);
  const [aboutImage, setAboutImage] = useState('/assets/kec_gate.jpg');
  const [keystonesVideoUrl, setKeystonesVideoUrl] = useState('https://youtu.be/_90Hd1qMDGM');
  const [impactStats, setImpactStats] = useState([
    { id: 1, value: "45+", label: "Active Members" },
    { id: 2, value: "75+", label: "Technical Events Organized" },
    { id: 3, value: "18+", label: "National Awards" },
    { id: 4, value: "3+", label: "Research Publications" },
    { id: 5, value: "20+", label: "Workshops Conducted" },
    { id: 6, value: "10+", label: "Industry Collaborations" }
  ]);
  const [testimonials, setTestimonials] = useState([
    { id: 1, text: "IEEE helped me improve my leadership skills and technical confidence through hands-on event organization.", author: "Student Member", role: "KEC IEEE SB" },
    { id: 2, text: "The networking opportunities and workshops provided valuable industry exposure and practical knowledge.", author: "IEEE Alumni", role: "KEC IEEE SB" },
    { id: 3, text: "Being part of IEEE motivated me to explore research, innovation, and professional development beyond academics.", author: "IEEE Graduate", role: "KEC IEEE SB" }
  ]);
  const [memberCount, setMemberCount] = useState('45');
  const [eventsCount, setEventsCount] = useState('75+');
  const [awardsCount, setAwardsCount] = useState('18+');
  const [papersCount, setPapersCount] = useState('15');

  const [currentTestimonialIdx, setCurrentTestimonialIdx] = useState(0);

  const [societiesList, setSocietiesList] = useState([]);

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
    // Check localStorage first for instant client synchronization with Admin Panel
    const localMember = localStorage.getItem('ieee_member_count');
    if (localMember) setMemberCount(localMember);
    const localEvents = localStorage.getItem('ieee_events_count');
    if (localEvents) setEventsCount(localEvents);
    const localAwards = localStorage.getItem('ieee_awards_count');
    if (localAwards) setAwardsCount(localAwards);
    const localPapers = localStorage.getItem('ieee_papers_count');
    if (localPapers) setPapersCount(localPapers);
    const localMission = localStorage.getItem('ieee_mission') || localStorage.getItem('ieee_mission_statement');
    if (localMission) setMission(localMission);
    const localVision = localStorage.getItem('ieee_vision') || localStorage.getItem('ieee_vision_statement');
    if (localVision) setVision(localVision);
    const localHero = localStorage.getItem('ieee_hero_images');
    if (localHero) {
      try { setHeroImages(typeof localHero === 'string' ? JSON.parse(localHero) : localHero); } catch(e){}
    }
    const localNotices = localStorage.getItem('ieee_ticker_notices');
    if (localNotices) {
      try { setTickerNotices(typeof localNotices === 'string' ? JSON.parse(localNotices) : localNotices); } catch(e){}
    }

    const fetchStats = async () => {
      try {
        const [settingsRes, announcementsRes] = await Promise.all([
          fetch(`${API}/settings`),
          fetch(`${API}/announcements`).catch(() => null)
        ]);

        let mergedNotices = [];

        if (announcementsRes && announcementsRes.ok) {
          const annData = await announcementsRes.json();
          if (Array.isArray(annData)) {
            mergedNotices = annData
              .filter(isAnnouncementActive)
              .map(a => a.title || a.content || '')
              .filter(Boolean);
          }
        }

        if (settingsRes.ok) {
          const settings = await settingsRes.json();
          const getVal = (...keys) => {
            for (const key of keys) {
              const s = settings.find(item => item.key === key);
              if (s && s.value !== undefined && s.value !== null && s.value !== '') return s.value;
            }
            return null;
          };

          const mCount = getVal('ieee_member_count', 'memberCount');
          if (mCount) setMemberCount(mCount);

          const eCount = getVal('ieee_events_count', 'eventsCount');
          if (eCount) setEventsCount(eCount);

          const aCount = getVal('ieee_awards_count', 'awardsCount');
          if (aCount) setAwardsCount(aCount);

          const pCount = getVal('ieee_papers_count', 'papersCount');
          if (pCount) setPapersCount(pCount);

          const m = getVal('ieee_mission', 'mission');
          if (m) setMission(m);

          const v = getVal('ieee_vision', 'vision');
          if (v) setVision(v);

          const hImgs = getVal('ieee_hero_images', 'heroImages');
          if (hImgs) {
            try { setHeroImages(typeof hImgs === 'string' ? JSON.parse(hImgs) : hImgs); } catch(e){}
          }

          const aImg = getVal('ieee_about_image', 'aboutImage');
          if (aImg) setAboutImage(aImg);

          const kVid = getVal('ieee_keystones_video_url_v2', 'keystonesVideoUrl');
          if (kVid) setKeystonesVideoUrl(kVid);

          const iStats = getVal('ieee_impact_stats', 'impactStats');
          if (iStats) {
            try { setImpactStats(typeof iStats === 'string' ? JSON.parse(iStats) : iStats); } catch(e){}
          }

          const tmonials = getVal('ieee_testimonials', 'testimonials');
          if (tmonials) {
            try { setTestimonials(typeof tmonials === 'string' ? JSON.parse(tmonials) : tmonials); } catch(e){}
          }

          const notices = getVal('ieee_ticker_notices');
          if (notices) {
            try {
              const parsedNotices = typeof notices === 'string' ? JSON.parse(notices) : notices;
              if (Array.isArray(parsedNotices)) {
                parsedNotices.forEach(n => {
                  const text = typeof n === 'string' ? n : (isAnnouncementActive(n) ? (n.text || n.title || '') : '');
                  if (text && !mergedNotices.includes(text)) mergedNotices.push(text);
                });
              }
            } catch(e){}
          }
        }

        if (mergedNotices.length > 0) {
          setTickerNotices(mergedNotices);
        }
      } catch (err) {
        console.error('Failed to load stats and announcements', err);
      }
    };
    fetchStats();

    const handleStorageChange = () => {
      const lm = localStorage.getItem('ieee_member_count');
      if (lm) setMemberCount(lm);
      const le = localStorage.getItem('ieee_events_count');
      if (le) setEventsCount(le);
      const la = localStorage.getItem('ieee_awards_count');
      if (la) setAwardsCount(la);
      const lp = localStorage.getItem('ieee_papers_count');
      if (lp) setPapersCount(lp);
      const lmis = localStorage.getItem('ieee_mission') || localStorage.getItem('ieee_mission_statement');
      if (lmis) setMission(lmis);
      const lvis = localStorage.getItem('ieee_vision') || localStorage.getItem('ieee_vision_statement');
      if (lvis) setVision(lvis);
      const lhero = localStorage.getItem('ieee_hero_images');
      if (lhero) {
        try { setHeroImages(typeof lhero === 'string' ? JSON.parse(lhero) : lhero); } catch(e){}
      }
      const lnotices = localStorage.getItem('ieee_ticker_notices');
      if (lnotices) {
        try { setTickerNotices(typeof lnotices === 'string' ? JSON.parse(lnotices) : lnotices); } catch(e){}
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const [mission, setMission] = useState("To cultivate a culture of innovation, foster teamwork, and enhance student capability in research and design through seminars, hands-on workshops, student-led projects, and professional networking.");
  const [vision, setVision] = useState("To build a world-class center of technical learning and professional excellence that empowers young minds to create engineering solutions for a sustainable and technologically advanced society.");
  const [tickerNotices, setTickerNotices] = useState([
    "IEEE KEC Student Branch membership drive 2026 is now live! Sign up today.",
    "KEC Student Branch recognized as one of the most active branches in the Madras Section.",
    "Register for 'CodeSprint 2026' - National level Hackathon organized by KEC IEEE Computer Society.",
    "Guest Lecture on 'AI & Edge Computing' scheduled for June 15, 2026."
  ]);

  const stats = [
    { icon: <Users size={32} style={{ color: 'var(--secondary)' }} />, value: memberCount, label: 'Active Members' },
    { icon: <Calendar size={32} style={{ color: 'var(--accent-cyan)' }} />, value: eventsCount, label: 'Events Yearly' },
    { icon: <Award size={32} style={{ color: '#f59e0b' }} />, value: awardsCount, label: 'National Awards' },
    { icon: <BookOpen size={32} style={{ color: 'var(--accent)' }} />, value: papersCount, label: 'Research Papers & Projects' },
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

  const isEventCompleted = (dateStr) => {
    try {
      const today = new Date("2026-06-04");
      let normalized = dateStr;
      if (normalized.includes('-')) {
        const parts = normalized.split('-');
        const yearMatch = normalized.match(/\d{4}/);
        const year = yearMatch ? yearMatch[0] : "2026";
        const dayMatch = parts[1].match(/\d+/);
        const monthMatch = normalized.match(/[a-zA-Z]+/);
        if (dayMatch && monthMatch) {
          normalized = `${monthMatch[0]} ${dayMatch[0]}, ${year}`;
        }
      } else {
        const words = normalized.trim().split(/\s+/);
        if (words.length === 2) {
          normalized = `${words[0]} 28, ${words[1]}`;
        }
      }
      const parsedDate = new Date(normalized);
      return parsedDate < today;
    } catch (e) {
      return false;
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
    if (t.includes('sps') || t.includes('signal') || t.includes('iot')) return <Zap size={44} color="#ffffff" style={{ opacity: 0.9, zIndex: 1 }} />;
    if (t.includes('wie') || t.includes('women') || t.includes('group')) return <Users size={44} color="#ffffff" style={{ opacity: 0.9, zIndex: 1 }} />;
    if (t.includes('conference') || t.includes('symposium') || t.includes('award')) return <Award size={44} color="#ffffff" style={{ opacity: 0.9, zIndex: 1 }} />;
    if (t.includes('workshop') || t.includes('bootcamp') || t.includes('hands')) return <BookOpen size={44} color="#ffffff" style={{ opacity: 0.9, zIndex: 1 }} />;
    if (t.includes('hackathon') || t.includes('code')) return <Flame size={44} color="#ffffff" style={{ opacity: 0.9, zIndex: 1 }} />;
    if (t.includes('lecture') || t.includes('seminar') || t.includes('talk')) return <MessageSquare size={44} color="#ffffff" style={{ opacity: 0.9, zIndex: 1 }} />;
    return <Calendar size={44} color="#ffffff" style={{ opacity: 0.9, zIndex: 1 }} />;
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
    const fetchHighlights = async () => {
      try {
        const response = await fetch(`${API}/events`);
        if (response.ok) {
          const data = await response.json();
          const rawEvents = Array.isArray(data) ? data : (data.events || []);
          const eventsList = rawEvents.filter(isValidDatabaseEvent);

          let filtered = eventsList.filter(evt => evt.isHighlighted);
          
          if (filtered.length === 0) {
            filtered = eventsList.slice(0, 3).map((evt, idx) => ({
              ...evt,
              isHighlighted: true,
              highlightOrder: idx + 1,
              highlightDescription: evt.highlightDescription || evt.desc || '',
              highlightTheme: idx === 0 ? 'Purple' : idx === 1 ? 'Cyan' : 'IEEE Blue'
            }));
          }
          
          filtered.sort((a, b) => (a.highlightOrder || 0) - (b.highlightOrder || 0));
          setHighlights(filtered);
        }
      } catch (err) {
        console.error("Failed to fetch highlighted events:", err);
      }
    };
    
    fetchHighlights();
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
      {/* Custom notice marquee */}
      <div className="ticker-wrap">
        <div className="ticker-viewport">
          <div className="ticker">
            {tickerNotices.map((notice, idx) => (
              <span key={idx} className="ticker-item">
                <Sparkles size={13} style={{ color: '#0284c7', flexShrink: 0 }} aria-hidden="true" />
                {notice}
              </span>
            ))}
            {/* Double map for continuous marquee loop */}
            {tickerNotices.map((notice, idx) => (
              <span key={`dup-${idx}`} className="ticker-item" aria-hidden="true">
                <Sparkles size={13} style={{ color: '#0284c7', flexShrink: 0 }} aria-hidden="true" />
                {notice}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="home-hero" style={{
        position: 'relative',
        padding: '100px 0 120px',
        color: '#ffffff',
        textAlign: 'center',
        overflow: 'hidden'
      }}>
        {/* Carousel Background Images with smooth transition */}
        {heroImages.map((img, idx) => (
          <div
            key={idx}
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
              transform: idx === currentBgIndex ? 'scale(1.04)' : 'scale(1)',
              transition: 'opacity 1.5s ease-in-out, transform 6s ease-out',
              zIndex: 0
            }}
          />
        ))}

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          
          {/* Centered Row with IEEE Logo */}
          <div className="hero-emblems-row" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '36px'
          }}>
            <img 
              src="/assets/ieee_logo_white.png" 
              alt="IEEE Logo" 
              style={{ 
                height: '110px', 
                display: 'block',
                filter: 'drop-shadow(0 4px 16px rgba(0, 0, 0, 0.75))'
              }} 
            />
          </div>

          {/* Centered Large Bold Title */}
          <h1 style={{
            fontSize: 'calc(20px + 1.5vw)',
            lineHeight: '1.3',
            color: '#ffffff',
            marginBottom: '36px',
            fontWeight: '800',
            maxWidth: '1200px',
            marginInline: 'auto',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            textShadow: '0 2px 12px rgba(0, 0, 0, 0.95), 0 4px 30px rgba(0, 0, 0, 0.95)',
            fontFamily: 'var(--font-sans)'
          }}>
            IEEE Student Branch
            <br />
            Kongu Engineering College
          </h1>

          {/* Centered Join button */}
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '16px' }}>
            <RouterLink
              to="/request/membership"
              style={{
                backgroundColor: 'rgba(var(--secondary-rgb), 0.3)',
                backdropFilter: 'blur(12px)',
                border: '1.5px solid rgba(255, 255, 255, 0.4)',
                color: '#ffffff',
                fontWeight: '700',
                padding: '14px 36px',
                borderRadius: '30px',
                fontSize: '15px',
                textDecoration: 'none',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.25)'
              }}
              className="hero-btn-hover"
            >
              Join KEC IEEE SB
            </RouterLink>
          </div>

          {/* Slide indicator dots */}
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '40px' }}>
            {heroImages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentBgIndex(idx)}
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: idx === currentBgIndex ? '#ffffff' : 'rgba(255, 255, 255, 0.4)',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'all 0.3s ease'
                }}
                className="hero-dot"
                title={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        <style>{`
          .home-hero {
            isolation: isolate;
          }
          .hero-btn-hover:hover {
            background-color: rgba(var(--secondary-rgb), 0.62) !important;
            border-color: rgba(255, 255, 255, 0.75) !important;
            transform: translateY(-2px);
            box-shadow: 0 10px 28px rgba(var(--secondary-rgb), 0.42) !important;
          }
          .hero-dot:hover {
            background-color: #ffffff !important;
            transform: scale(1.2);
          }
          @media (max-width: 768px) {
            .hero-emblems-row {
              gap: 16px !important;
            }
          }
        `}</style>
      </section>

      {/* =========================================================================
          ABOUT IEEE GLOBAL SECTION
      ========================================================================= */}
      <section className="section-padding scroll-reveal" style={{ backgroundColor: 'rgba(255, 255, 255, 0.34)', borderBottom: '1px solid var(--border-subtle)' }}>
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
              About IEEE Global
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
      <section className="section-padding scroll-reveal" style={{ backgroundColor: 'transparent', borderBottom: '1px solid var(--border-subtle)' }}>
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
      <section className="section-padding scroll-reveal" style={{ backgroundColor: 'rgba(255, 255, 255, 0.34)', borderBottom: '1px solid var(--border-subtle)' }}>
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
      <section id="societies-section" className="section-padding scroll-reveal" style={{ backgroundColor: 'transparent', borderBottom: '1px solid var(--border-subtle)' }}>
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
      <section className="section-padding scroll-reveal" style={{ backgroundColor: 'rgba(255, 255, 255, 0.34)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '32px', marginBottom: '12px', fontWeight: '800', color: 'var(--primary)' }}>Our Impact in Numbers</h2>
            <div style={{ width: '60px', height: '3px', backgroundColor: 'var(--secondary)', margin: '0 auto 16px' }}></div>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', marginInline: 'auto' }}>
              Discover our accomplishments and active role in driving technical education.
            </p>
          </div>
          <div className="home-stats-grid">
            {impactStats.map((stat, idx) => {
              const { icon, color, bgColor } = getStatIconAndColor(stat.label, idx);
              return (
                <div key={stat.id || idx} className="stat-card-hover home-stat-item">
                  <div className="home-stat-icon-wrapper" style={{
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
                    <div className="home-stat-label" style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: '500' }}>{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Tabs Section (Adaptive Content) */}
      <section className="section-padding scroll-reveal" style={{ backgroundColor: 'transparent' }}>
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
              <div style={{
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
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      padding: '10px 24px',
                      fontSize: '14px',
                      fontWeight: '600',
                      borderRadius: '30px',
                      border: 'none',
                      cursor: 'pointer',
                      background: activeTab === tab.id ? 'var(--gradient-cyber)' : '#ffffff',
                      color: activeTab === tab.id ? '#ffffff' : 'var(--text-muted)',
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
              <div className="card ieee-card-animated animate-fade-in" style={{
                key: activeTab,
                padding: '28px 32px',
                height: 'auto',
                margin: 0,
                border: '1px solid var(--border-subtle)',
                borderTop: '4px solid var(--accent-blue)'
              }}>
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
      <section className="section-padding scroll-reveal" style={{ backgroundColor: 'transparent', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '44px' }}>
            <h2 style={{ fontSize: '32px', marginBottom: '12px', fontWeight: '800', color: 'var(--primary)' }}>What Our Members Say</h2>
            <div style={{ width: '60px', height: '3px', backgroundColor: 'var(--secondary)', margin: '0 auto' }}></div>
          </div>

          <div style={{ position: 'relative', maxWidth: '800px', margin: '0 auto', padding: '0 40px' }}>
            {testimonials.length > 0 && (
              <div className="card ieee-card-animated" style={{
                position: 'relative',
                padding: '32px 36px',
                borderRadius: '16px',
                backgroundColor: '#ffffff',
                border: '1px solid var(--border-subtle)',
                borderTop: '4px solid var(--accent-violet)',
                boxShadow: 'var(--shadow-md)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                height: 'auto'
              }}>
                <Quote size={40} style={{ color: 'rgba(var(--secondary-rgb), 0.15)', marginBottom: '16px' }} />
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
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
                    {testimonials[currentTestimonialIdx].role}
                  </span>
                </div>
              </div>
            )}

            {/* Carousel Navigation Buttons */}
            {testimonials.length > 1 && (
              <>
                <button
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
                >
                  <ChevronLeft size={20} />
                </button>
                <button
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
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}

            {/* Dots indicator */}
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '24px' }}>
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentTestimonialIdx(idx)}
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    border: 'none',
                    backgroundColor: idx === currentTestimonialIdx ? 'var(--secondary)' : 'rgba(var(--secondary-rgb), 0.2)',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'all 0.3s ease'
                  }}
                  title={`Go to testimonial ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Events Section */}
      <section style={{ backgroundColor: 'rgba(255, 255, 255, 0.34)', padding: '40px 0 80px', overflow: 'hidden' }} className="scroll-reveal">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h2 style={{ fontSize: '32px', marginBottom: '12px' }}>Event Highlights</h2>
              <p style={{ color: 'var(--text-muted)' }}>Catch up with our flagship initiatives and activities.</p>
            </div>
            <RouterLink to="/events/past" className="btn btn-outline" style={{ display: 'flex', gap: '8px', padding: '10px 20px', fontSize: '14px' }}>
              View All Events <ArrowRight size={16} />
            </RouterLink>
          </div>

          {highlights.length > 0 ? (
            <div style={{ position: 'relative', width: '100%', margin: '0 auto', paddingBottom: '20px' }}>
              {/* Navigation Arrows */}
              {highlights.length > 1 && (
                <>
                  <button
                    onClick={handlePrevSlide}
                    className="event-slider-arrow left"
                    title="Previous Slide"
                  >
                    ‹
                  </button>
                  <button
                    onClick={handleNextSlide}
                    className="event-slider-arrow right"
                    title="Next Slide"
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
                  
                  return (
                    <div
                      key={`${evt.id}-${offset}`}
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
                        {evt.highlightImage ? (
                          <img src={evt.highlightImage} alt={evt.title} className="event-slide-cover-img" />
                        ) : (
                          <div className="event-slide-cover-gradient" style={{
                            background: THEME_GRADIENTS[evt.highlightTheme] || THEME_GRADIENTS['Purple']
                          }}>
                            <div className="event-slide-cover-circle" />
                            {getEventIcon(evt.tag)}
                          </div>
                        )}

                        {/* Event Category Tag */}
                        <span className="event-card-badge">
                          {evt.tag}
                        </span>
                      </div>

                      {/* Content Section */}
                      <div className="event-slide-content">
                        <div>
                          {/* Date & Completed status */}
                          <div className="event-slide-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', fontWeight: '500' }}>{evt.date}</span>
                            <span style={{
                              fontSize: '10px',
                              fontWeight: '750',
                              color: '#166534',
                              backgroundColor: '#f0fdf4',
                              border: '1px solid #bbf7d0',
                              padding: '2px 8px',
                              borderRadius: '20px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px'
                            }}>
                              Completed
                            </span>
                          </div>
                          
                          <h3 className="event-slide-title">
                            {evt.title}
                          </h3>
                          
                          {isCenter && (
                            <p className="event-slide-snippet" style={{ marginTop: '8px' }}>
                              {evt.highlightDescription || evt.desc}
                            </p>
                          )}
                        </div>

                        {isCenter && (
                          <RouterLink to="/events/past" className="event-slide-link">
                            Learn more →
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
                      onClick={() => handleDotClick(idx)}
                      className={`event-slider-dot ${carouselIndex === idx ? 'active' : ''}`}
                      title={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              <p style={{ fontSize: '16px', fontWeight: '600' }}>No highlighted events found.</p>
            </div>
          )}
        </div>
      </section>

      {/* Visit Us Map Section */}
      <section className="section-padding" style={{ backgroundColor: 'transparent', borderTop: '1px solid var(--border-subtle)', padding: '60px 0' }}>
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
          grid-template-columns: repeat(4, 1fr);
          gap: 30px;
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
