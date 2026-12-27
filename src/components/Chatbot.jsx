import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, X, User, Sparkles, RotateCcw, ArrowRight } from 'lucide-react';
import API from '../services/api';
import { isValidDatabaseEvent, isEventCompleted, isAnnouncementActive } from '../utils/dbHelpers';

const SparkBotEmblem = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="sparkCoreGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="50%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id="sparkRingGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#67e8f9" />
        <stop offset="100%" stopColor="#a78bfa" />
      </linearGradient>
    </defs>
    <polygon points="20,2 35,10.5 35,29.5 20,38 5,29.5 5,10.5" fill="url(#sparkCoreGrad)" stroke="url(#sparkRingGrad)" strokeWidth="2" strokeLinejoin="round" />
    <line x1="20" y1="5" x2="20" y2="9.5" stroke="#67e8f9" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="20" cy="4.5" r="2" fill="#2dd4bf" />
    <rect x="10.5" y="13.5" width="19" height="12" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />
    <circle cx="15.8" cy="19.5" r="2.1" fill="#38bdf8" />
    <circle cx="24.2" cy="19.5" r="2.1" fill="#a78bfa" />
    <circle cx="16.4" cy="18.9" r="0.7" fill="#ffffff" />
    <circle cx="24.8" cy="18.9" r="0.7" fill="#ffffff" />
    <path d="M15.5 29.5H24.5" stroke="#67e8f9" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="12" cy="29.5" r="1.2" fill="#2dd4bf" />
    <circle cx="28" cy="29.5" r="1.2" fill="#a78bfa" />
  </svg>
);

const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning!';
  if (hour < 17) return 'Good Afternoon!';
  return 'Good Evening!';
};

const Chatbot = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const buildInitialMessages = () => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return [
      {
        id: 1,
        sender: 'bot',
        text: `### ${getTimeGreeting()} Welcome to IEEE KEC Student Branch\n\nI am **SPARK**, your IEEE KEC Student Branch assistant. How can I help you today?`,
        time: now
      },
      {
        id: 2,
        sender: 'bot',
        text: `You can type any question below or tap a quick topic:\n\n• **Membership & Benefits** — How to join IEEE KEC SB\n• **6 Technical Societies** — CS, APS, WIE, RAS, PES, ComSoc\n• **Events & Achievements** — Upcoming events, past highlights & awards\n• **People & Research** — ExeCom leaders, committees, KEC SRC & documents`,
        actions: [
          { label: 'About IEEE KEC SB', path: '/about/ieee-kec-sb' },
          { label: 'Upcoming Events', path: '/events/upcoming' }
        ],
        time: now
      }
    ];
  };

  const [messages, setMessages] = useState(buildInitialMessages);
  const messagesContainerRef = useRef(null);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [liveData, setLiveData] = useState({
    loaded: false,
    events: [],
    announcements: [],
    team: [],
    teamCount: 0,
    facultyCount: 0,
    studentCount: 0,
    researchPapers: [],
    researchCount: 0,
    achievements: [],
    gallery: [],
    newsletters: [],
    stats: { members: '45', events: '75+', awards: '18+', papers: '3' },
    contact: {
      email: 'ieeekec24@gmail.com',
      phone: '+91 4294 226555',
      instagram: 'https://www.instagram.com/ieee.kec?lqvp=cXp4NWdmMnhoaGdp',
      linkedin: 'https://www.linkedin.com/company/ieee-kec-sb/'
    }
  });
  const messagesEndRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    const loadLiveKnowledge = async () => {
      try {
        const [evRes, annRes, teamRes, resRes, achRes, galRes, nlRes, setRes] = await Promise.all([
          fetch(`${API}/events`).catch(() => null),
          fetch(`${API}/announcements`).catch(() => null),
          fetch(`${API}/team`).catch(() => null),
          fetch(`${API}/research`).catch(() => null),
          fetch(`${API}/achievements`).catch(() => null),
          fetch(`${API}/gallery`).catch(() => null),
          fetch(`${API}/newsletters`).catch(() => null),
          fetch(`${API}/settings`).catch(() => null)
        ]);

        const next = {
          loaded: true,
          events: [],
          announcements: [],
          team: [],
          teamCount: 0,
          facultyCount: 0,
          studentCount: 0,
          researchPapers: [],
          researchCount: 0,
          achievements: [],
          gallery: [],
          newsletters: [],
          stats: { members: '45', events: '75+', awards: '18+', papers: '3' },
          contact: {
            email: 'ieeekec24@gmail.com',
            phone: '+91 4294 226555',
            instagram: 'https://www.instagram.com/ieee.kec?lqvp=cXp4NWdmMnhoaGdp',
            linkedin: 'https://www.linkedin.com/company/ieee-kec-sb/'
          }
        };

        if (evRes && evRes.ok) {
          const evData = await evRes.json();
          next.events = (Array.isArray(evData) ? evData : []).filter(isValidDatabaseEvent);
        }
        if (annRes && annRes.ok) {
          const annData = await annRes.json();
          next.announcements = (Array.isArray(annData) ? annData : []).filter(isAnnouncementActive);
        }
        if (teamRes && teamRes.ok) {
          const teamData = await teamRes.json();
          const activeTeam = (Array.isArray(teamData) ? teamData : []).filter((m) => m.isActive !== false);
          next.team = activeTeam;
          next.teamCount = activeTeam.length;
          next.facultyCount = activeTeam.filter((m) => (m.type || '').toLowerCase() === 'faculty').length;
          next.studentCount = activeTeam.filter((m) => (m.type || '').toLowerCase() !== 'faculty').length;
        }
        if (resRes && resRes.ok) {
          const rData = await resRes.json();
          next.researchPapers = Array.isArray(rData) ? rData : [];
          next.researchCount = next.researchPapers.length;
        }
        if (achRes && achRes.ok) {
          const aData = await achRes.json();
          next.achievements = Array.isArray(aData) ? aData : [];
        }
        if (galRes && galRes.ok) {
          const gData = await galRes.json();
          next.gallery = Array.isArray(gData) ? gData : [];
        }
        if (nlRes && nlRes.ok) {
          const nData = await nlRes.json();
          next.newsletters = Array.isArray(nData) ? nData : [];
        }
        if (setRes && setRes.ok) {
          const settings = await setRes.json();
          if (Array.isArray(settings)) {
            const getVal = (...keys) => {
              for (const k of keys) {
                const s = settings.find((item) => item.key === k);
                if (s && s.value !== undefined && s.value !== null && s.value !== '') return s.value;
              }
              return '';
            };
            next.stats = {
              members: getVal('ieee_member_count', 'memberCount') || '45',
              events: getVal('ieee_events_count', 'eventsCount') || '75+',
              awards: getVal('ieee_awards_count', 'awardsCount') || '18+',
              papers: getVal('ieee_papers_count', 'papersCount') || '3'
            };
            const chrome = getVal('ieee_site_chrome_v1');
            if (chrome && typeof chrome === 'object') {
              next.contact = {
                email: chrome.email || next.contact.email,
                phone: chrome.phone || next.contact.phone,
                instagram: chrome.instagramUrl || next.contact.instagram,
                linkedin: chrome.linkedinUrl || next.contact.linkedin
              };
            }
          }
        }

        if (mounted) setLiveData(next);
      } catch {
        // Keep graceful offline/fallback state
      }
    };
    loadLiveKnowledge();
    return () => { mounted = false; };
  }, []);

  const quickReplies = [
    { text: 'How to Join', query: 'how to join', tint: '#0284c7', bg: '#eff6ff', border: '#bae6fd' },
    { text: '6 Societies', query: 'societies', tint: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
    { text: 'Upcoming Events', query: 'events', tint: '#0d9488', bg: '#f0fdfa', border: '#99f6e4' },
    { text: 'Achievements', query: 'achievements', tint: '#d97706', bg: '#fffbeb', border: '#fde68a' },
    { text: 'ExeCom Team', query: 'execomm', tint: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
    { text: 'Research & SRC', query: 'research', tint: '#059669', bg: '#ecfdf5', border: '#a7f3d0' },
    { text: 'Newsletters & Gallery', query: 'newsletters and gallery', tint: '#db2777', bg: '#fdf2f8', border: '#fbcfe8' },
    { text: 'Documents', query: 'documents', tint: '#4f46e5', bg: '#eef2ff', border: '#c7d2fe' },
    { text: 'Contact Details', query: 'contact', tint: '#0369a1', bg: '#f0f9ff', border: '#bae6fd' }
  ];

  const clearChat = () => {
    setMessages(buildInitialMessages());
  };

  // Clean inline formatter supporting **bold**, *italic*, and [label](url) with zero stray stars
  const renderInline = (line) => {
    const tokens = [];
    let keyIdx = 0;
    const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        tokens.push(line.slice(lastIndex, match.index));
      }
      const part = match[0];
      if (part.startsWith('**') && part.endsWith('**')) {
        tokens.push(<strong key={keyIdx++} style={{ fontWeight: 700, color: 'inherit' }}>{part.slice(2, -2)}</strong>);
      } else if (part.startsWith('*') && part.endsWith('*')) {
        tokens.push(<em key={keyIdx++} style={{ fontStyle: 'italic' }}>{part.slice(1, -1)}</em>);
      } else if (part.startsWith('[')) {
        const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
          const [, label, href] = linkMatch;
          if (href.startsWith('/')) {
            tokens.push(
              <button
                key={keyIdx++}
                type="button"
                onClick={() => { navigate(href); setIsOpen(false); }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#0284c7',
                  fontWeight: 600,
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  fontSize: 'inherit',
                  fontFamily: 'inherit'
                }}
              >
                {label}
              </button>
            );
          } else {
            tokens.push(
              <a
                key={keyIdx++}
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                style={{ color: '#0284c7', fontWeight: 600, textDecoration: 'underline' }}
              >
                {label}
              </a>
            );
          }
        }
      }
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < line.length) {
      tokens.push(line.slice(lastIndex));
    }
    return tokens;
  };

  const renderFormattedText = (text, isUser) => {
    const lines = (text || '').split('\n');
    return lines.map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={i} style={{ height: '6px' }} />;
      if (trimmed.startsWith('### ')) {
        return (
          <div key={i} style={{
            fontSize: '13.5px',
            fontWeight: 700,
            color: isUser ? '#ffffff' : '#0f172a',
            marginBottom: '6px',
            paddingBottom: '5px',
            borderBottom: isUser ? 'none' : '1px solid #e2e8f0'
          }}>
            {renderInline(trimmed.slice(4))}
          </div>
        );
      }
      if (/^(\d+\.|•|-)\s+/.test(trimmed)) {
        const bulletMatch = trimmed.match(/^(\d+\.|•|-)\s+(.*)$/);
        return (
          <div key={i} style={{ display: 'flex', gap: '7px', alignItems: 'flex-start', marginBottom: '4px', paddingLeft: '2px' }}>
            <span style={{ color: isUser ? '#bae6fd' : '#0284c7', fontWeight: 700, flexShrink: 0 }}>
              {bulletMatch[1] === '-' ? '•' : bulletMatch[1]}
            </span>
            <span style={{ flex: 1 }}>{renderInline(bulletMatch[2])}</span>
          </div>
        );
      }
      return (
        <div key={i} style={{ marginBottom: '4px' }}>
          {renderInline(trimmed)}
        </div>
      );
    });
  };

  const getKnowledgeResponse = (query) => {
    const q = query.toLowerCase().trim();

    // 1. Live person search across ExeCom team
    if (liveData.team.length > 0 && q.length >= 3) {
      const matchedMembers = liveData.team.filter((m) =>
        (m.name || '').toLowerCase().includes(q)
      );
      if (matchedMembers.length > 0 && matchedMembers.length <= 4) {
        const memberLines = matchedMembers.map((m) =>
          `• **${m.name}** — ${m.position || m.role || 'Member'}${m.society ? ` (${m.society})` : ''}${m.email ? ` • [${m.email}](mailto:${m.email})` : ''}`
        ).join('\n');
        return {
          text: `### ExeCom Profile Match\n\n${memberLines}`,
          actions: [
            { label: 'Faculty Roster', path: '/execomm/faculties' },
            { label: 'Student Leaders', path: '/execomm/students' }
          ]
        };
      }
    }

    // 2. Specific Society Queries
    const societyDetails = [
      { keys: ['computer society', 'ieee cs', 'cs society'], title: 'IEEE Computer Society (CS)', path: '/societies/computer-society', desc: 'Focuses on AI/ML, full-stack development, competitive programming, and national hackathons like CodeSprint.' },
      { keys: ['aps', 'antenna', 'propagation', 'rf', 'microwave'], title: 'IEEE Antennas & Propagation Society (APS)', path: '/societies/ap-s', desc: 'Focuses on RF design, microstrip patch antennas, 5G/6G arrays, and HFSS electromagnetic simulation.' },
      { keys: ['wie', 'women in engineering', 'women'], title: 'IEEE Women in Engineering (WIE)', path: '/societies/wie', desc: 'Empowers women engineers through leadership workshops, coding bootcamps, outreach, and inclusive tech summits.' },
      { keys: ['ras', 'robotics', 'automation', 'ros'], title: 'IEEE Robotics & Automation Society (RAS)', path: '/societies/ras', desc: 'Builds autonomous bots, embedded IoT controllers, ROS pipelines, and hardware automation prototypes.' },
      { keys: ['pes', 'power', 'energy', 'smart grid', 'solar'], title: 'IEEE Power & Energy Society (PES)', path: '/societies/pes', desc: 'Explores smart grids, EV charging, renewable solar/wind systems, and sustainable energy engineering.' },
      { keys: ['comsoc', 'communication', 'wireless', '5g', '6g'], title: 'IEEE Communications Society (ComSoc)', path: '/societies/comsoc', desc: 'Covers 5G/6G wireless systems, optical networks, SDR, and satellite communication research.' }
    ];
    for (const soc of societyDetails) {
      if (soc.keys.some((k) => q.includes(k))) {
        return {
          text: `### ${soc.title}\n\n${soc.desc}\n\n• **Portal Page:** [${soc.title}](${soc.path})`,
          actions: [
            { label: `Open ${soc.title.split('(')[0].trim()}`, path: soc.path },
            { label: 'Contact Team', path: '/contact' }
          ]
        };
      }
    }

    // 3. Overview of all 6 Societies
    if (q.includes('societ') || q.includes('chapter') || q.includes('branch')) {
      return {
        text: `### KEC IEEE SB Technical Societies (6 Active)

1. **Computer Society (CS)** — AI/ML, algorithms & hackathons
2. **Antennas & Propagation (APS)** — RF, microstrip antennas & HFSS
3. **Women in Engineering (WIE)** — Technical leadership & outreach
4. **Robotics & Automation (RAS)** — Robotics, ROS, IoT & embedded systems
5. **Power & Energy (PES)** — Smart grids, EVs & renewable power
6. **Communications Society (ComSoc)** — 5G/6G, optical & satellite comms`,
        actions: [
          { label: 'Explore Computer Society', path: '/societies/computer-society' },
          { label: 'Explore WIE', path: '/societies/wie' }
        ]
      };
    }

    // 4. How to Join / Membership / Benefits
    if (q.includes('join') || q.includes('register') || q.includes('membership') || q.includes('admission') || q.includes('enroll') || q.includes('fee') || q.includes('payment') || q.includes('upi')) {
      return {
        text: `### Joining IEEE KEC SB (Branch Code: 30041)

**How to Enroll:**
1. Reach out to our Student Branch office bearers via the [Contact Page](/contact) or email [${liveData.contact.email}](mailto:${liveData.contact.email})
2. Share your name, department, year, and preferred IEEE technical society
3. Our team will guide you through official IEEE membership enrollment and branch onboarding

**Member Benefits:**
• Access to **IEEE Xplore Digital Library** & technical journals
• Discounted registration for workshops, hackathons & conferences
• Leadership roles in Student Chapters & Operational Committees
• Seed funding & patent support via **KEC SRC**`,
        actions: [
          { label: 'Contact Branch Team', path: '/contact' },
          { label: 'About IEEE KEC SB', path: '/about/ieee-kec-sb' }
        ]
      };
    }

    // 5. Events & Announcements
    if (q.includes('event') || q.includes('workshop') || q.includes('hackathon') || q.includes('past') || q.includes('upcoming') || q.includes('symposium') || q.includes('bootcamp') || q.includes('announcement') || q.includes('news') || q.includes('notice')) {
      const upcoming = liveData.events.filter((e) => !isEventCompleted(e.date, e.isUpcoming));
      const past = liveData.events.filter((e) => isEventCompleted(e.date, e.isUpcoming));
      const upcomingLines = upcoming.length > 0
        ? upcoming.slice(0, 4).map((e) => `• **${e.title}** (${e.date}${e.venue ? ` • ${e.venue}` : ''})`).join('\n')
        : '• No upcoming events are currently scheduled. Check back soon!';
      const annLines = liveData.announcements.length > 0
        ? `\n\n**Active Announcements:**\n${liveData.announcements.slice(0, 3).map((a) => `• ${a.title}`).join('\n')}`
        : '';
      return {
        text: `### Events & Announcements\n\n**Upcoming Events (${upcoming.length}):**\n${upcomingLines}\n\n**Past Events Archive:** ${past.length} completed events recorded.${annLines}`,
        actions: [
          { label: 'Upcoming Events', path: '/events/upcoming' },
          { label: 'Past Events', path: '/events/past' }
        ]
      };
    }

    // 6. Achievements & Awards
    if (q.includes('achiev') || q.includes('award') || q.includes('prize') || q.includes('winner') || q.includes('breakthrough') || q.includes('recognition')) {
      const topAch = liveData.achievements.slice(0, 3).map((a) => `• **${a.title}** (${a.category || 'Award'})`).join('\n');
      return {
        text: `### Branch Achievements & Awards\n\n• **Total National & Section Awards:** **${liveData.stats.awards}**\n${topAch ? `\n**Recent Highlights:**\n${topAch}` : '\nExplore our student breakthroughs and branch recognitions on the Achievements page.'}`,
        actions: [
          { label: 'View Achievements', path: '/achievements' }
        ]
      };
    }

    // 7. Newsletters & Photo Gallery & Media
    if (q.includes('newsletter') || q.includes('bulletin') || q.includes('gallery') || q.includes('photo') || q.includes('image') || q.includes('media') || q.includes('video')) {
      const nlText = liveData.newsletters.length > 0
        ? `• **Newsletters Published:** ${liveData.newsletters.length} issue(s) available to read`
        : '• **Newsletters:** Browse quarterly student branch bulletins';
      const galText = liveData.gallery.length > 0
        ? `• **Photo Albums:** ${liveData.gallery.length} event & society albums`
        : '• **Photo Gallery:** Society and campus event highlights';
      return {
        text: `### Media Center, Gallery & Newsletters\n\n${galText}\n${nlText}\n• **Videos & Highlights:** Featured campus technical highlights in [Media Center](/media)`,
        actions: [
          { label: 'Open Media Center', path: '/media' }
        ]
      };
    }

    // 8. ExeCom / Leadership
    if (q.includes('execomm') || q.includes('execom') || q.includes('member') || q.includes('chairman') || q.includes('secretary') || q.includes('faculty') || q.includes('counselor') || q.includes('head') || q.includes('lead') || q.includes('office bearer')) {
      return {
        text: `### Executive Committee (ExeCom)\n\n• **Faculty Advisors:** ${liveData.facultyCount || '12'} faculty coordinators guiding our 6 societies\n• **Student Office Bearers:** ${liveData.studentCount || 'Active'} student leaders managing branch operations\n\nYou can also type any office bearer's name here to look up their role and contact!`,
        actions: [
          { label: 'Faculty ExeCom', path: '/execomm/faculties' },
          { label: 'Student ExeCom', path: '/execomm/students' }
        ]
      };
    }

    // 9. Operational Committees & Volunteering
    if (q.includes('committee') || q.includes('volunteer') || q.includes('team') || q.includes('operational')) {
      return {
        text: `### Operational Committees\n\nOur operational teams manage **Technical Workshops**, **Editorial & Design**, **Public Relations**, **Event Management**, and **Web & Media**.\n\nInterested in volunteering? Reach out to our team on the Contact page or meet our student leads.`,
        actions: [
          { label: 'View Committees', path: '/committees' },
          { label: 'Contact Us', path: '/contact' }
        ]
      };
    }

    // 10. Research / KEC SRC / Papers
    if (q.includes('src') || q.includes('research') || q.includes('paper') || q.includes('publish') || q.includes('patent') || q.includes('fund') || q.includes('project')) {
      return {
        text: `### Research & KEC Students Research Cell (SRC)\n\n• **Published Papers:** ${liveData.researchCount || liveData.stats.papers} student research paper(s) indexed\n• **Seed Funding:** Grants for hardware & software prototypes\n• **Patent Assistance:** Guidance for filing original IP\n• **Conference Sponsorship:** Support for peer-reviewed paper presentations`,
        actions: [
          { label: 'KEC SRC Details', path: '/about/kec-src' },
          { label: 'Research in Media', path: '/media' }
        ]
      };
    }

    // 11. Documents Repository
    if (q.includes('document') || q.includes('bylaw') || q.includes('template') || q.includes('download')) {
      return {
        text: `### Documents Repository\n\nBrowse official branch bylaws, templates, and downloadable resources at [/documents](/documents).`,
        actions: [
          { label: 'Documents Repository', path: '/documents' }
        ]
      };
    }

    // 12. About IEEE Global, KVITT, KEC & Stats
    if (q.includes('about') || q.includes('ieee global') || q.includes('kvitt') || q.includes('trust') || q.includes('college') || q.includes('kongu') || q.includes('kec') || q.includes('code') || q.includes('section') || q.includes('stat')) {
      return {
        text: `### About IEEE KEC Student Branch\n\n• **Student Branch Code:** **30041** (IEEE Madras Section, Region 10)\n• **Institution:** Kongu Engineering College (Autonomous), Perundurai, Erode\n• **Live Metrics:** **${liveData.stats.members}** Active Members • **${liveData.stats.events}** Yearly Events • **${liveData.stats.awards}** National Awards • **${liveData.stats.papers}** Research Papers`,
        actions: [
          { label: 'About IEEE KEC SB', path: '/about/ieee-kec-sb' },
          { label: 'About IEEE Global', path: '/about/ieee-global' }
        ]
      };
    }

    // 13. Contact Details
    if (q.includes('contact') || q.includes('email') || q.includes('mail') || q.includes('phone') || q.includes('call') || q.includes('address') || q.includes('location') || q.includes('reach') || q.includes('insta') || q.includes('linkedin') || q.includes('youtube')) {
      return {
        text: `### Contact & Social Channels\n\n• **Email:** [${liveData.contact.email}](mailto:${liveData.contact.email})\n• **Phone:** [${liveData.contact.phone}](tel:${liveData.contact.phone.replace(/\s+/g, '')})\n• **Instagram:** [@ieee.kec](${liveData.contact.instagram})\n• **LinkedIn:** [IEEE KEC SB](${liveData.contact.linkedin})\n• **Office:** IEEE Student Branch, Kongu Engineering College, Perundurai, Erode - 638060`,
        actions: [
          { label: 'Open Contact Page', path: '/contact' }
        ]
      };
    }

    // 14. Greetings / Thanks
    if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('vanakkam') || q.includes('good morning') || q.includes('good afternoon') || q.includes('good evening')) {
      return {
        text: `### ${getTimeGreeting()} Welcome to IEEE KEC SB\n\nI'm **SPARK** — ask me anything about **membership**, **our 6 societies**, **upcoming events**, **achievements**, **ExeCom leaders**, **documents**, or **contact details**.`,
        actions: [
          { label: 'Upcoming Events', path: '/events/upcoming' },
          { label: 'About IEEE KEC SB', path: '/about/ieee-kec-sb' }
        ]
      };
    }

    if (q.includes('thank')) {
      return {
        text: `You're welcome! Let me know if you need help finding any event, society, document, or contact detail.`
      };
    }

    // Clean Fallback (no stray stars/apostrophes)
    return {
      text: `### How Can I Help?\n\nI didn't find an exact match for "${query}", but here are topics I can answer right away:\n\n1. **Membership & Benefits** — Ask how to join\n2. **6 Technical Societies** — Ask about CS, APS, WIE, RAS, PES, or ComSoc\n3. **Events & Notices** — Ask for upcoming or past events\n4. **ExeCom & Committees** — Ask about leaders or type a name\n5. **Achievements, Gallery & Newsletters** — Ask for awards or media\n6. **Research, Documents & Contact** — Ask about KEC SRC, documents, or contact`,
      actions: [
        { label: 'Explore Events', path: '/events/upcoming' },
        { label: 'Contact Us', path: '/contact' }
      ]
    };
  };

  const handleSend = (text) => {
    if (!text.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const result = getKnowledgeResponse(text);
      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: result.text,
        actions: result.actions || [],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 320);
  };

  useEffect(() => {
    if (!isOpen) return;
    if (messages.length <= 2 && !isTyping) {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = 0;
      }
      return;
    }
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  return (
    <div style={{ zIndex: 9999, position: 'relative' }}>
      {/* Fixed Floating Trigger Button — "SPARK" below scroll-to-top arrow */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close SPARK' : 'Open SPARK'}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          height: '52px',
          padding: isOpen ? '0' : '0 16px 0 10px',
          width: isOpen ? '52px' : 'auto',
          borderRadius: '999px',
          background: 'linear-gradient(135deg, #0f172a 0%, #0369a1 50%, #4f46e5 100%)',
          color: '#ffffff',
          border: '1.5px solid rgba(125, 211, 252, 0.65)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          cursor: 'pointer',
          boxShadow: '0 10px 28px rgba(2, 132, 199, 0.42)',
          transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
        className={`chatbot-trigger ${isOpen ? 'active' : ''}`}
        title="SPARK"
      >
        {isOpen ? (
          <X size={22} />
        ) : (
          <>
            <SparkBotEmblem size={32} />
            <span style={{ fontSize: '14px', fontWeight: 800, letterSpacing: '0.7px', whiteSpace: 'nowrap' }}>
              SPARK
            </span>
          </>
        )}
      </button>

      {/* Chat Window Panel */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: '88px',
            right: '24px',
            width: '420px',
            height: '580px',
            maxHeight: 'calc(100vh - 110px)',
            maxWidth: 'calc(100vw - 24px)',
            backgroundColor: '#ffffff',
            borderRadius: '20px',
            boxShadow: '0 24px 54px rgba(15, 23, 42, 0.28)',
            border: '1px solid #cbd5e1',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: 'chat-slide-up 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          }}
          className="chatbot-window"
        >
          {/* Vibrant Colorful Header Panel */}
          <div style={{
            padding: '13px 16px',
            background: 'linear-gradient(135deg, #0f172a 0%, #0369a1 45%, #0284c7 75%, #4f46e5 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
            flexShrink: 0
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <SparkBotEmblem size={36} />
                <span style={{
                  position: 'absolute',
                  bottom: '0px',
                  right: '0px',
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  backgroundColor: '#22c55e',
                  border: '2px solid #0f172a'
                }} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: '#ffffff', lineHeight: 1.2, letterSpacing: '0.6px' }}>
                  SPARK
                </h4>
                <span style={{ fontSize: '11px', color: '#e0f2fe', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  <Sparkles size={10} style={{ color: '#67e8f9' }} />
                  {liveData.loaded ? 'Online • Live Portal Sync' : 'Online & Ready'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <button
                type="button"
                onClick={clearChat}
                title="Reset conversation"
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  padding: '7px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center'
                }}
                className="chat-header-btn"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  border: 'none',
                  color: '#ffffff',
                  cursor: 'pointer',
                  padding: '7px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center'
                }}
                className="chat-header-btn"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages Listing Box */}
          <div
            ref={messagesContainerRef}
            style={{
            flex: '1 1 0',
            minHeight: 0,
            overflowY: 'auto',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)'
          }} className="chat-messages-container">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    justifyContent: isUser ? 'flex-end' : 'flex-start',
                    alignItems: 'flex-start',
                    gap: '8px'
                  }}
                >
                  {!isUser && (
                    <div style={{ flexShrink: 0, marginTop: '2px' }}>
                      <SparkBotEmblem size={28} />
                    </div>
                  )}
                  <div style={{ maxWidth: '84%' }}>
                    <div style={{
                      padding: '11px 14px',
                      borderRadius: isUser ? '16px 16px 3px 16px' : '16px 16px 16px 3px',
                      background: isUser ? 'linear-gradient(135deg, #0284c7 0%, #4f46e5 100%)' : '#ffffff',
                      color: isUser ? '#ffffff' : '#1e293b',
                      fontSize: '13px',
                      lineHeight: '1.55',
                      boxShadow: isUser ? '0 4px 12px rgba(79, 70, 229, 0.25)' : '0 2px 10px rgba(15, 23, 42, 0.06)',
                      border: isUser ? 'none' : '1px solid #e2e8f0',
                      borderLeft: isUser ? 'none' : '3px solid #0284c7',
                      textAlign: 'left',
                      hyphens: 'none'
                    }}>
                      {renderFormattedText(msg.text, isUser)}
                      {!isUser && msg.actions && msg.actions.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                          {msg.actions.map((act, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => { navigate(act.path); setIsOpen(false); }}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '5px 10px',
                                borderRadius: '999px',
                                backgroundColor: '#eff6ff',
                                border: '1px solid #bfdbfe',
                                color: '#0369a1',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                cursor: 'pointer'
                              }}
                              className="chat-action-pill"
                            >
                              <span>{act.label}</span>
                              <ArrowRight size={11} />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <span style={{
                      fontSize: '10px',
                      color: '#64748b',
                      marginTop: '4px',
                      display: 'block',
                      textAlign: isUser ? 'right' : 'left'
                    }}>
                      {msg.time}
                    </span>
                  </div>
                  {isUser && (
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #e0e7ff, #dbeafe)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#4f46e5',
                      flexShrink: 0,
                      marginTop: '2px'
                    }}>
                      <User size={14} />
                    </div>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', gap: '8px' }}>
                <SparkBotEmblem size={28} />
                <div style={{
                  padding: '10px 14px',
                  borderRadius: '14px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  gap: '4px',
                  alignItems: 'center'
                }}>
                  <span className="typing-dot" />
                  <span className="typing-dot" style={{ animationDelay: '0.2s' }} />
                  <span className="typing-dot" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Colorful Quick Suggestion Chips — 100% visible wrapped grid */}
          <div style={{
            padding: '10px 12px',
            backgroundColor: '#ffffff',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
            flexShrink: 0
          }} className="quick-replies-bar">
            {quickReplies.map((reply, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(reply.query)}
                style={{
                  padding: '5px 10px',
                  borderRadius: '999px',
                  backgroundColor: reply.bg,
                  border: `1px solid ${reply.border}`,
                  color: reply.tint,
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                className="quick-chip-btn"
              >
                {reply.text}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputValue);
            }}
            style={{
              padding: '10px 12px',
              backgroundColor: '#ffffff',
              borderTop: '1px solid #f1f5f9',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexShrink: 0
            }}
          >
            <input
              type="text"
              placeholder="Ask SPARK anything..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              style={{
                flexGrow: 1,
                padding: '9px 14px',
                borderRadius: '999px',
                border: '1px solid #cbd5e1',
                fontSize: '13px',
                outline: 'none',
                backgroundColor: '#f8fafc',
                color: '#0f172a'
              }}
              className="chat-input-focus"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              aria-label="Send message"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: inputValue.trim() ? 'linear-gradient(135deg, #0284c7, #4f46e5)' : '#cbd5e1',
                color: '#ffffff',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: inputValue.trim() ? 'pointer' : 'default',
                transition: 'all 0.2s ease',
                flexShrink: 0
              }}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      <style>{`
        .chatbot-trigger:hover {
          transform: translateY(-2px) scale(1.03);
          box-shadow: 0 14px 34px rgba(79, 70, 229, 0.48) !important;
        }
        .chat-header-btn:hover {
          background-color: rgba(255, 255, 255, 0.22) !important;
        }
        .chat-action-pill:hover {
          background-color: #0284c7 !important;
          border-color: #0284c7 !important;
          color: #ffffff !important;
        }
        .quick-chip-btn:hover {
          background: linear-gradient(135deg, #0284c7, #4f46e5) !important;
          color: #ffffff !important;
          border-color: transparent !important;
          transform: translateY(-1px);
        }
        .chat-input-focus:focus {
          border-color: #0284c7 !important;
          background-color: #ffffff !important;
        }
        .typing-dot {
          width: 6px;
          height: 6px;
          background-color: #0284c7;
          border-radius: 50%;
          animation: typing 1.4s infinite ease-in-out both;
        }
        @keyframes typing {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        @keyframes chat-slide-up {
          from { opacity: 0; transform: translateY(16px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
};

export default Chatbot;
