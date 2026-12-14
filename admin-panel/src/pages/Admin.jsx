import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Unlock, LogOut, Check, Trash2, Edit3, Plus, Image as ImageIcon, BarChart3, Database, X, Calendar, Award, Users, Target, Settings, Link as LinkIcon, AlertCircle, FileText, Compass, Layers, Save, RefreshCw, MessageSquare, ArrowUp, ArrowDown, Flame, Bell, ChevronDown, ChevronUp, ChevronRight, Menu, Home as HomeIcon, Folder, Eye, EyeOff, CheckCircle2, RotateCcw, UploadCloud, ExternalLink, BookOpen, Download, MapPin, Lightbulb, Palette, Star, User, Paperclip, Search, Globe, Sliders } from 'lucide-react';
import API from '../services/api';
import './Admin.css';
import { apsData } from '../data/aps';
import { computerSocietyData } from '../data/computerSociety';
import { wieData } from '../data/wie';
import { rasData } from '../data/ras';
import { pesData } from '../data/pes';
import { comsocData } from '../data/comsoc';
import { defaultSyncFiles, WORD_MIME } from '../data/defaultDocuments';

const resolveAsset = (path) => {
  if (!path) return '';
  if (typeof path !== 'string') return '';
  if (path.startsWith('data:') || path.startsWith('http://') || path.startsWith('https://') || path.startsWith('blob:')) {
    return path;
  }
  let clean = path.replace(/^\/admin\//, '').replace(/^\//, '');
  if (!clean.startsWith('assets/') && !clean.includes('/') && (clean.endsWith('.png') || clean.endsWith('.jpg') || clean.endsWith('.jpeg') || clean.endsWith('.svg') || clean.endsWith('.webp'))) {
    clean = 'assets/' + clean;
  }
  const base = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || '/';
  return base.endsWith('/') ? `${base}${clean}` : `${base}/${clean}`;
};

const AvatarThumb = ({ src, name, size = 40, onClick, title, style = {} }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolved = resolveAsset(src);
  const initials = (name || '?')
    .replace(/^Dr\.\s*|^Mr\.\s*|^Mrs\.\s*|^Ms\.\s*|^Prof\.\s*/i, '')
    .trim()
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || '?';

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  if (!src || imgFailed || !resolved) {
    return (
      <div
        onClick={onClick}
        title={title || name}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '8px',
          background: 'linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%)',
          border: '1px solid #bfdbfe',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#1d4ed8',
          fontWeight: '700',
          fontSize: size > 45 ? '16px' : (size < 36 ? '11px' : '13px'),
          cursor: onClick ? 'pointer' : 'default',
          userSelect: 'none',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          margin: '0 auto',
          flexShrink: 0,
          ...style
        }}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt=""
      onError={(e) => {
        if (!e.target.dataset.triedFallback) {
          e.target.dataset.triedFallback = 'true';
          if (e.target.src.includes('/admin/assets/')) {
            e.target.src = e.target.src.replace('/admin/assets/', '/assets/');
            return;
          } else if (!e.target.src.includes('/admin/assets/')) {
            const loc = window.location.pathname;
            if (loc.startsWith('/admin')) {
              e.target.src = '/admin' + e.target.getAttribute('src');
              return;
            }
          }
        }
        setImgFailed(true);
      }}
      onClick={onClick}
      title={title || 'Click to preview photo'}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '8px',
        objectFit: 'cover',
        cursor: onClick ? 'pointer' : 'default',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        border: '1px solid #e2e8f0',
        margin: '0 auto',
        display: 'block',
        flexShrink: 0,
        ...style
      }}
    />
  );
};

const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new window.Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        // Compress as JPEG with 0.7 quality to conserve localStorage
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

const Admin = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [selectedPreviewImage, setSelectedPreviewImage] = useState(null);
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState('stats'); // 'stats' | 'events' | 'achievements' | 'execomm' | 'committees' | 'gallery' | 'researchpapers' | 'news' | 'branches' | 'highlighted_events'
  
  // Dashboard Navigation & Layout States
  const [sidebarOpen, setSidebarOpen] = useState(
    () => (typeof window === 'undefined' ? true : window.innerWidth > 768)
  );
  const [expandedGroups, setExpandedGroups] = useState({
    config: true,
    roster: false,
    events_media: false,
    pages: false,
    resources: false
  });
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Roster Synced', desc: 'Execomm SB Leaders and Faculty records synchronized with public portal.', time: '5m ago', read: false },
    { id: 2, title: 'Security PIN Active', desc: 'Confidential admin settings protected with SHA-256 secure hash.', time: '1h ago', read: false },
    { id: 3, title: 'Database Connected', desc: 'MongoDB Atlas cluster connected and serving live data.', time: '3h ago', read: false },
    { id: 4, title: 'Site Overview Published', desc: 'Home statistics counters and marquee tickers updated.', time: '1d ago', read: true },
  ]);
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [inboxSection, setInboxSection] = useState('contact'); // 'contact' | 'join' | 'feedback' | 'newsletter'
  const [dbContacts, setDbContacts] = useState([]);
  const [dbJoins, setDbJoins] = useState([]);
  const [dbFeedbacks, setDbFeedbacks] = useState([]);
  const [dbSubscribers, setDbSubscribers] = useState([]);
  const [inboxLoading, setInboxLoading] = useState(false);
  const [inboxError, setInboxError] = useState('');
  const [globalSearch, setGlobalSearch] = useState('');
  const [siteChrome, setSiteChrome] = useState({
    brandName: 'IEEE KEC SB',
    branchCode: '30041',
    logoUrl: '/assets/kec_ieee_emblem.jpg',
    tagline: 'Fostering innovation, developing technical skillsets, and establishing professional leadership amongst the students of Kongu Engineering College.',
    linkedinUrl: 'https://www.linkedin.com/company/ieee-kec-sb/',
    instagramUrl: 'https://www.instagram.com/ieee.kec?lqvp=cXp4NWdmMnhoaGdp',
    youtubeUrl: 'https://youtube.com/@ieeekecsb',
    address: 'IEEE Student Branch,\nKongu Engineering College Campus,\nPerundurai, Erode - 638060,\nTamil Nadu, India.',
    phone: '+91 4294 226555',
    email: 'ieeekec24@gmail.com',
    copyright: ''
  });
  const [chromeSaved, setChromeSaved] = useState(false);
  const [allSettingsList, setAllSettingsList] = useState([]);
  const [settingsFilter, setSettingsFilter] = useState('');
  const [editingSettingKey, setEditingSettingKey] = useState(null);
  const [editingSettingVal, setEditingSettingVal] = useState('');
  const [newSettingKey, setNewSettingKey] = useState('');
  const [newSettingVal, setNewSettingVal] = useState('');
  const [dbStatus, setDbStatus] = useState('checking'); // 'checking' | 'connected' | 'saving' | 'offline'
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const checkDbHealth = async () => {
    setDbStatus((prev) => (prev === 'connected' ? 'connected' : 'checking'));
    try {
      const res = await fetch(`${API}/health`);
      if (res.ok) {
        const data = await res.json();
        setDbStatus(data && data.dbConnected ? 'connected' : 'offline');
        if (data && data.dbConnected) setLastSyncedAt(new Date());
      } else {
        setDbStatus('offline');
      }
    } catch {
      setDbStatus('offline');
    }
  };

  useEffect(() => {
    checkDbHealth();
    const timer = setInterval(checkDbHealth, 30000);
    return () => clearInterval(timer);
  }, []);

  const toggleGroup = (groupId) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };
  
  // Highlighted Events State Hooks
  const [highlightDescription, setHighlightDescription] = useState('');
  const [highlightImage, setHighlightImage] = useState(null);
  const [highlightTheme, setHighlightTheme] = useState('Purple');
  const [isEventHighlighted, setIsEventHighlighted] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [editingHighlightEventId, setEditingHighlightEventId] = useState(null);

  // Execomm Society Branches Management States
  const [selectedBranchKey, setSelectedBranchKey] = useState('ap-s');
  const [branchData, setBranchData] = useState(null);
  const [branchSubTab, setBranchSubTab] = useState('general'); // 'general' | 'about' | 'faculty-leadership' | 'rosters' | 'gallery-contact'
  const [branchSaved, setBranchSaved] = useState(false);

  // Registration States
  const [isRegistering, setIsRegistering] = useState(false);
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  // Stats / Site Settings State
  const [memberCount, setMemberCount] = useState('45');
  const [eventsCount, setEventsCount] = useState('75+');
  const [awardsCount, setAwardsCount] = useState('18+');
  const [papersCount, setPapersCount] = useState('15');
  const [mission, setMission] = useState('');
  const [vision, setVision] = useState('');
  const [tickerNoticesText, setTickerNoticesText] = useState('');
  const [statsSaved, setStatsSaved] = useState(false);
  const [accessPin, setAccessPin] = useState('');
  const [isPinEnabled, setIsPinEnabled] = useState(true);

  // New Media Content States
  const [aboutImage, setAboutImage] = useState('/assets/kec_itpark.jpg');
  const [keystonesVideoUrl, setKeystonesVideoUrl] = useState('https://www.youtube.com/embed/dQw4w9WgXcQ');
  const [heroImages, setHeroImages] = useState([]);
  const [newHeroImageUrl, setNewHeroImageUrl] = useState('');

  // Impact Statistics States
  const [impactStats, setImpactStats] = useState([]);
  const [editingImpactId, setEditingImpactId] = useState(null);
  const [impactValueInput, setImpactValueInput] = useState('');
  const [impactLabelInput, setImpactLabelInput] = useState('');
  const [newImpactValue, setNewImpactValue] = useState('');
  const [newImpactLabel, setNewImpactLabel] = useState('');

  // Testimonials States
  const [testimonials, setTestimonials] = useState([]);
  const [editingTestimonialId, setEditingTestimonialId] = useState(null);
  const [testimonialTextInput, setTestimonialTextInput] = useState('');
  const [testimonialAuthorInput, setTestimonialAuthorInput] = useState('');
  const [testimonialRoleInput, setTestimonialRoleInput] = useState('');
  const [newTestimonialText, setNewTestimonialText] = useState('');
  const [newTestimonialAuthor, setNewTestimonialAuthor] = useState('');
  const [newTestimonialRole, setNewTestimonialRole] = useState('');

  // Documents States
  const [driveFolderUrl, setDriveFolderUrl] = useState('https://drive.google.com/drive/folders/1mdrfLwOWprcKEB5PbK6BhWgv1MrrSE-m');
  const [documents, setDocuments] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [validationMessage, setValidationMessage] = useState('');
  const [isLinkValid, setIsLinkValid] = useState(null);

  // Inline Edit Document
  const [editingDocId, setEditingDocId] = useState(null);
  const [docTitleInput, setDocTitleInput] = useState('');
  const [docCategoryInput, setDocCategoryInput] = useState('');
  const [docDescInput, setDocDescInput] = useState('');
  const [docConfidentialInput, setDocConfidentialInput] = useState(false);

  // Media Videos States
  const [mediaVideos, setMediaVideos] = useState([]);
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoDesc, setNewVideoDesc] = useState('');
  const [editingVideoIndex, setEditingVideoIndex] = useState(null);
  const [videoTitleInput, setVideoTitleInput] = useState('');
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [videoDescInput, setVideoDescInput] = useState('');

  // Gallery CRUD State
  const [galleryItems, setGalleryItems] = useState([]);

  // Events CRUD State
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);

  // Achievements CRUD State
  const [achievements, setAchievements] = useState([]);

  // Execomm CRUD State
  // Execomm CRUD State
  const [societies, setSocieties] = useState([]);
  const [students, setStudents] = useState([]);
  const [execommSubTab, setExecommSubTab] = useState('faculties'); // 'faculties' | 'students'

  // Modal Form Inputs: Societies (Faculties)
  const [societyName, setSocietyName] = useState('');
  const [fac1Name, setFac1Name] = useState('');
  const [fac1Position, setFac1Position] = useState('');
  const [fac1Phone, setFac1Phone] = useState('');
  const [fac2Name, setFac2Name] = useState('');
  const [fac2Position, setFac2Position] = useState('');
  const [fac2Phone, setFac2Phone] = useState('');

  // Modal Form Inputs: Students
  const [studentName, setStudentName] = useState('');
  const [studentDept, setStudentDept] = useState('');
  const [studentYear, setStudentYear] = useState('');
  const [studentIeeeNumber, setStudentIeeeNumber] = useState('');
  const [studentPosition, setStudentPosition] = useState('');
  const [studentSociety, setStudentSociety] = useState('IEEE KEC SB');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentLinkedin, setStudentLinkedin] = useState('');
  const [fac1Image, setFac1Image] = useState('');
  const [fac2Image, setFac2Image] = useState('');
  const [studentImage, setStudentImage] = useState('');
  const [editingSocietyId, setEditingSocietyId] = useState(null);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editingFacultyId, setEditingFacultyId] = useState(null);
  const [facultyName, setFacultyName] = useState('');
  const [facultyPosition, setFacultyPosition] = useState('');
  const [facultyPhone, setFacultyPhone] = useState('');
  const [facultyEmail, setFacultyEmail] = useState('');
  const [facultyLinkedin, setFacultyLinkedin] = useState('');
  const [facultyImage, setFacultyImage] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [editingGalleryId, setEditingGalleryId] = useState(null);
  const [editingEventId, setEditingEventId] = useState(null);
  const [editingAchievementId, setEditingAchievementId] = useState(null);
  const [editingCommitteeId, setEditingCommitteeId] = useState(null);
  const [editingNewsId, setEditingNewsId] = useState(null);
  const [committees, setCommittees] = useState([]);

  // Custom Page States
  const [aboutKecSb, setAboutKecSb] = useState(null);
  const [contactPage, setContactPage] = useState(null);
  const [eventsStats, setEventsStats] = useState([]);
  const [eventPhilosophy, setEventPhilosophy] = useState(null);
  const [achievementsStats, setAchievementsStats] = useState([]);
  const [successStories, setSuccessStories] = useState([]);
  const [committeesPhilosophy, setCommitteesPhilosophy] = useState(null);
  const [committeesCta, setCommitteesCta] = useState(null);
  const [aboutSaved, setAboutSaved] = useState(false);
  const [contactSaved, setContactSaved] = useState(false);

  // Request Forms Management States
  const [requestForms, setRequestForms] = useState([]);
  const [editingFormId, setEditingFormId] = useState(null);
  const [formNameInput, setFormNameInput] = useState('');
  const [formSlugInput, setFormSlugInput] = useState('');
  const [formUrlInput, setFormUrlInput] = useState('');
  const [formDescInput, setFormDescInput] = useState('');
  const [formActiveInput, setFormActiveInput] = useState(true);
  const [formConfidentialInput, setFormConfidentialInput] = useState(false);
  const [formCategoryInput, setFormCategoryInput] = useState('Membership');
  const [formDisplayOrderInput, setFormDisplayOrderInput] = useState(1);
  const [previewFormUrl, setPreviewFormUrl] = useState('');
  const [requestFormsSubTab, setRequestFormsSubTab] = useState('templates'); // 'templates' | 'submissions'
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);

  // Research Papers CRUD State
  const [researchPapers, setResearchPapers] = useState([]);

  // Modal Control States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' | 'edit'
  const [modalType, setModalType] = useState('gallery'); // 'gallery' | 'event' | 'achievement' | 'member' | 'committee' | 'researchpaper' | 'news'
  const [currentItemId, setCurrentItemId] = useState(null);

  // Modal Form Inputs: Gallery
  const [formTitle, setFormTitle] = useState('');
  const [formCat, setFormCat] = useState('Workshop');
  const [formText, setFormText] = useState('');
  const [formImages, setFormImages] = useState([]);

  // Modal Form Inputs: Events
  const [eventTitle, setEventTitle] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventVenue, setEventVenue] = useState('');
  const [eventTag, setEventTag] = useState('Workshop');
  const [eventIsUpcoming, setEventIsUpcoming] = useState(true);
  const [eventLink, setEventLink] = useState('');
  const [eventHighlights, setEventHighlights] = useState('');
  const [eventShowNewBadge, setEventShowNewBadge] = useState(false);

  // Modal Form Inputs: Achievements
  const [achTitle, setAchTitle] = useState('');
  const [achCategory, setAchCategory] = useState('');
  const [achDesc, setAchDesc] = useState('');
  const [achIconType, setAchIconType] = useState('trophy');



  // Modal Form Inputs: Committees
  const [commName, setCommName] = useState('');
  const [commDesc, setCommDesc] = useState('');
  const [commLead, setCommLead] = useState('');
  const [commCoLead, setCommCoLead] = useState('');
  const [commTeamCount, setCommTeamCount] = useState(10);

  // Modal Form Inputs: Research Papers
  const [paperTitle, setPaperTitle] = useState('');
  const [paperAuthors, setPaperAuthors] = useState('');
  const [paperCategory, setPaperCategory] = useState('IEEE');
  const [paperDesc, setPaperDesc] = useState('');
  const [paperYear, setPaperYear] = useState(new Date().getFullYear().toString());
  const [paperFile, setPaperFile] = useState(null);

  // Modal Form Inputs: News Items
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCat, setNewsCat] = useState('News');
  const [newsSource, setNewsSource] = useState('');
  const [newsDate, setNewsDate] = useState('');
  const [newsSnippet, setNewsSnippet] = useState('');
  const [newsColor, setNewsColor] = useState('#f59e0b');
  const [newsImage, setNewsImage] = useState(null);
  const [newsCoverType, setNewsCoverType] = useState('color'); // 'color' | 'image'

  // News CRUD State
  const [newsItems, setNewsItems] = useState([]);

  // Newsletters CRUD State
  const [newslettersList, setNewslettersList] = useState([]);
  const [newsletterTitle, setNewsletterTitle] = useState('');
  const [newsletterSociety, setNewsletterSociety] = useState('KEC IEEE SB');
  const [newsletterVolume, setNewsletterVolume] = useState('Volume 1 • Issue 1');
  const [newsletterDate, setNewsletterDate] = useState('');
  const [newsletterCover, setNewsletterCover] = useState('');
  const [newsletterEditorial, setNewsletterEditorial] = useState('');
  const [newsletterHighlights, setNewsletterHighlights] = useState('');
  const [newsletterPages, setNewsletterPages] = useState(20);
  const [newsletterEditor, setNewsletterEditor] = useState('Student Branch Editorial Board');
  const [newsletterFileUrl, setNewsletterFileUrl] = useState('');
  const [newsletterFilter, setNewsletterFilter] = useState('All');
  const [newsletterSearch, setNewsletterSearch] = useState('');

  // Predefined defaults
  const defaultAdmins = [
    { email: 'sakthipranavs.24cse@kongu.edu', password: '123456' },
    { email: 'ieeekec24@gmail.com', password: 'admin123' },
    { email: 'ieee@kongu.edu', password: 'admin123' }
  ];

  const defaultGallery = [
    {
      id: 1,
      title: "Sports & Athletics",
      cat: "Campus Life",
      text: "State-level facilities",
      images: ["https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=800&auto=format&fit=max"]
    },
    {
      id: 2,
      title: "Cultural Events",
      cat: "Events",
      text: "Annual tech fest & symposiums",
      images: ["https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=800&auto=format&fit=max"]
    },
    {
      id: 3,
      title: "Learning Spaces",
      cat: "Academic",
      text: "24/7 library access",
      images: ["https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=800&auto=format&fit=max"]
    },
    {
      id: 4,
      title: "Student Clubs",
      cat: "Engagement",
      text: "50+ active clubs",
      images: ["https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800&auto=format&fit=max"]
    },
    {
      id: 5,
      title: "World-Class Hostel Facilities",
      cat: "Living",
      text: "Separate hostels for boys & girls with modern amenities, Wi-Fi, and 24/7 security",
      images: ["https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=1200&auto=format&fit=max"]
    },
    {
      id: 6,
      title: "Transport Facilities",
      cat: "Services",
      text: "Extensive bus network for easy commute",
      images: ["https://images.unsplash.com/photo-1557223562-6c77ef16210f?q=80&w=800&auto=format&fit=max"]
    },
    {
      id: 7,
      title: "Smart Auditoriums",
      cat: "Infrastructure",
      text: "Air-conditioned seminar halls with advanced AV systems",
      images: ["https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800&auto=format&fit=max"]
    },
    {
      id: 8,
      title: "Research Labs",
      cat: "Innovation",
      text: "Advanced centers for computing and hardware testing",
      images: ["https://images.unsplash.com/photo-1507413245164-6160d8298b31?q=80&w=800&auto=format&fit=max"]
    },
    {
      id: 9,
      title: "Green Campus",
      cat: "Environment",
      text: "Solar energy grids and eco-friendly spaces",
      images: ["https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=800&auto=format&fit=max"]
    },
    {
      id: 10,
      title: "Main Campus Gateway",
      cat: "KEC",
      text: "Welcome to Kongu Engineering College autonomous campus",
      images: ["https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=800&auto=format&fit=max"]
    }
  ];

  const defaultUpcomingEvents = [
    {
      id: 1,
      title: "Hands-on Workshop: Flutter Application Development",
      desc: "Learn to build cross-platform mobile applications from scratch. Topics include widgets, state management, and API integration. Open to all branches.",
      date: "June 12, 2026",
      time: "09:00 AM - 04:30 PM",
      venue: "Advanced Computing Lab, KEC",
      tag: "Workshop",
      link: "https://forms.gle/KEC-IEEE-Events-Registration"
    },
    {
      id: 2,
      title: "GreenTech Hackathon 2026",
      desc: "A 24-hour national hackathon challenging student groups to solve sustainability problems using hardware prototypes or intelligent software.",
      date: "June 26-27, 2026",
      time: "Starting 10:00 AM",
      venue: "KEC Technology Business Incubator",
      tag: "Hackathon",
      link: "https://forms.gle/KEC-IEEE-Events-Registration"
    },
    {
      id: 3,
      title: "IEEE Membership Awareness Drive",
      desc: "Learn about the benefits of IEEE student membership, research databases access, grants, societies, and international networking events.",
      date: "July 03, 2026",
      time: "02:00 PM - 04:00 PM",
      venue: "Seminar Hall, CSE Dept, KEC",
      tag: "Seminar",
      link: "https://forms.gle/KEC-IEEE-Events-Registration"
    }
  ];

  const defaultPastEvents = [
    {
      id: 101,
      title: "Workshop on Digital Signal Processing & IoT",
      desc: "A 3-day practical bootcamp focusing on capturing and processing real-time sensor waveforms using ESP32 and DSP filtering algorithms.",
      date: "May 18, 2026",
      venue: "DSP Lab, ECE Dept, KEC",
      tag: "SPS Chapter",
      highlights: "50+ participants built smart ECG filter prototypes.",
      isHighlighted: true,
      highlightOrder: 1,
      highlightDescription: "A 3-day practical bootcamp focusing on capturing and processing real-time sensor waveforms using ESP32 and DSP filtering algorithms. 50+ participants built smart ECG filter prototypes.",
      highlightImage: null,
      highlightTheme: "Purple"
    },
    {
      id: 102,
      title: "WIE CodeQuest: Coding Bootcamp for Girls",
      desc: "A bootcamp dedicated to teaching web building, database structure, and frontend hosting to young female engineers.",
      date: "April 24, 2026",
      venue: "Internet Lab, KEC",
      tag: "WIE Group",
      highlights: "Participated by 80 girls, 5 projects were selected for incubation support.",
      isHighlighted: true,
      highlightOrder: 2,
      highlightDescription: "A bootcamp dedicated to teaching web building, database structure, and frontend hosting to young female engineers. Participated by 80 girls, 5 projects were selected for incubation support.",
      highlightImage: null,
      highlightTheme: "Cyan"
    },
    {
      id: 103,
      title: "National Conference on Computing & Communication (NCCC 2026)",
      desc: "Flagship paper presentation event featuring research papers from student groups across the region, judged by Anna University faculty.",
      date: "March 15, 2026",
      venue: "Maharaja Auditorium, KEC",
      tag: "Conference",
      highlights: "30+ research papers published in local IEEE digital archives.",
      isHighlighted: true,
      highlightOrder: 3,
      highlightDescription: "Flagship paper presentation event featuring research papers from student groups across the region, judged by Anna University faculty. 30+ research papers published in local IEEE digital archives.",
      highlightImage: null,
      highlightTheme: "IEEE Blue"
    },
    {
      id: 104,
      title: "Guest Lecture: Opportunities in Edge AI & TinyML",
      desc: "A seminar on running micro neural-network models directly on resource-constrained microcontrollers.",
      date: "February 12, 2026",
      venue: "Mechanical Dept Seminar Hall, KEC",
      tag: "Guest Lecture",
      highlights: "Delivered by senior R&D engineer from Intel India.",
      isHighlighted: false,
      highlightOrder: 4,
      highlightDescription: "A seminar on running micro neural-network models directly on resource-constrained microcontrollers. Delivered by senior R&D engineer from Intel India.",
      highlightImage: null,
      highlightTheme: "Green"
    }
  ];

  const defaultAchievements = [
    {
      id: 1,
      iconType: 'trophy',
      title: "Best Student Branch Award 2025",
      category: "Section-level Recognition",
      desc: "Recognized as the 'Most Active Student Branch' under the IEEE Madras Section for executing 70+ technical events, community drives, and registering 400+ members in 2025."
    },
    {
      id: 2,
      iconType: 'award',
      title: "First Prize - Anna University Project Expo",
      category: "Student Accomplishment",
      desc: "A team of IEEE KEC final year students won the 1st prize of ₹50,000 for their prototype 'Smart Assistive Glove for Quadriplegic Patients' sponsored by IEEE SPS & KEC SRC."
    },
    {
      id: 3,
      iconType: 'star',
      title: "IEEE SPS Travel Grant Recipient",
      category: "Global Travel Grant",
      desc: "SPS Student Chair Karthik Raja was awarded a full travel and accommodation grant to present his research on edge voice filtering at IEEE ICASSP 2025 in Seoul, South Korea."
    },
    {
      id: 4,
      iconType: 'sparkles',
      title: "Outstanding Student Volunteer Award",
      category: "Individual Recognition",
      desc: "Student Branch Chair Abhishek M. received the Outstanding Volunteer Award from the IEEE Madras Section for his leadership in hosting E-Waste awareness campaigns across Erode."
    }
  ];

  const defaultSocieties = [
    {
      id: 1,
      name: "Computer Society (CS Society)",
      faculty1: { image: "/assets/faculty_male.png", name: "Dr. S. Varadhaganapathy", position: "Society Chairman", phone: "+91 98427 21111", email: "s.varadhaganapathy@kongu.edu", linkedin: "https://linkedin.com/in/s-varadhaganapathy" },
      faculty2: { image: "/assets/faculty_male_1.png", name: "Dr. P. Natesan", position: "Society Vice Chairman", phone: "+91 98427 22222", email: "p.natesan@kongu.edu", linkedin: "https://linkedin.com/in/p-natesan" }
    },
    {
      id: 2,
      name: "Robotics and Automation Society (RAS)",
      faculty1: { image: "/assets/faculty_male_2.png", name: "Dr. R. Murugesan", position: "Society Chairman", phone: "+91 98427 23333", email: "r.murugesan@kongu.edu", linkedin: "https://linkedin.com/in/r-murugesan" },
      faculty2: { image: "/assets/faculty_male_3.png", name: "Mr. S. Albert Alexander", position: "Society Vice Chairman", phone: "+91 98427 24444", email: "s.albert.alexander@kongu.edu", linkedin: "https://linkedin.com/in/s-albert-alexander" }
    },
    {
      id: 3,
      name: "Women in Engineering (WIE)",
      faculty1: { image: "/assets/faculty_female.png", name: "Dr. J. Premalatha", position: "Society Chairman", phone: "+91 98427 25555", email: "j.premalatha@kongu.edu", linkedin: "https://linkedin.com/in/j-premalatha" },
      faculty2: { image: "/assets/faculty_female_1.png", name: "Dr. S. Kalaiselvi", position: "Society Vice Chairman", phone: "+91 98427 26666", email: "s.kalaiselvi@kongu.edu", linkedin: "https://linkedin.com/in/s-kalaiselvi" }
    },
    {
      id: 4,
      name: "Power & Energy Society (PES)",
      faculty1: { image: "/assets/faculty_female_2.png", name: "Dr. N. Nithyadevi", position: "Society Chairman", phone: "+91 98427 27777", email: "n.nithyadevi@kongu.edu", linkedin: "https://linkedin.com/in/n-nithyadevi" },
      faculty2: { image: "/assets/faculty_female_3.png", name: "Dr. A. Sheela", position: "Society Vice Chairman", phone: "+91 98427 28888", email: "a.sheela@kongu.edu", linkedin: "https://linkedin.com/in/a-sheela" }
    },
    {
      id: 5,
      name: "Communications Society (ComSoc)",
      faculty1: { image: "/assets/faculty_male_4.png", name: "Dr. K. Senthil Kumar", position: "Society Chairman", phone: "+91 98427 29999", email: "k.senthil.kumar@kongu.edu", linkedin: "https://linkedin.com/in/k-senthil-kumar" },
      faculty2: { image: "/assets/faculty_male.png", name: "Dr. G. Murugesan", position: "Society Vice Chairman", phone: "+91 98427 20000", email: "g.murugesan@kongu.edu", linkedin: "https://linkedin.com/in/g-murugesan" }
    },
    {
      id: 6,
      name: "AP-S (Antennas and Propagation Society)",
      faculty1: { image: "/assets/faculty_female_4.png", name: "Dr. T. Meeradevi", position: "Society Chairman", phone: "+91 98427 21122", email: "t.meeradevi@kongu.edu", linkedin: "https://linkedin.com/in/t-meeradevi" },
      faculty2: { image: "/assets/faculty_male_1.png", name: "Dr. K. Albert", position: "Society Vice Chairman", phone: "+91 98427 33344", email: "k.albert@kongu.edu", linkedin: "https://linkedin.com/in/k-albert" }
    }
  ];

  const defaultStudents = [
    {
      id: 1,
      name: "Abhishek M.",
      department: "Computer Science and Engineering",
      yearOfStudy: "IV",
      ieeeNumber: "92837482",
      position: "Chairman",
      society: "IEEE KEC SB",
      image: "/assets/student_male.png"
    },
    {
      id: 2,
      name: "Sneha R.",
      department: "Electronics and Communication Engineering",
      yearOfStudy: "IV",
      ieeeNumber: "92837483",
      position: "Vice Chairman",
      society: "IEEE KEC SB",
      image: "/assets/student_female.png"
    },
    {
      id: 3,
      name: "Rajesh Kumar K.",
      department: "Computer Science and Engineering",
      yearOfStudy: "IV",
      ieeeNumber: "92837494",
      position: "Student Branch Chair",
      society: "IEEE KEC SB",
      image: "/assets/student_male_1.png"
    },
    {
      id: 4,
      name: "Karthik Raja V.",
      department: "Electrical and Electronics Engineering",
      yearOfStudy: "IV",
      ieeeNumber: "92837484",
      position: "Society Chairman",
      society: "Computer Society (CS Society)",
      image: "/assets/student_male_1.png"
    },
    {
      id: 5,
      name: "Priyanka S.",
      department: "Information Technology",
      yearOfStudy: "IV",
      ieeeNumber: "92837485",
      position: "Society Vice Chairman",
      society: "Women in Engineering (WIE)",
      image: "/assets/faculty_female_4.png"
    },
    {
      id: 6,
      name: "Manoj Prabhakar S.",
      department: "Mechanical Engineering",
      yearOfStudy: "IV",
      ieeeNumber: "92837495",
      position: "Society Chairman",
      society: "Robotics and Automation Society (RAS)",
      image: "/assets/student_male_2.png"
    },
    {
      id: 7,
      name: "Harish K.",
      department: "Electronics and Instrumentation Engineering",
      yearOfStudy: "III",
      ieeeNumber: "92837486",
      position: "Additional Secretary",
      society: "IEEE KEC SB",
      image: "/assets/student_male_2.png"
    },
    {
      id: 8,
      name: "Deepa N.",
      department: "Electronics and Communication Engineering",
      yearOfStudy: "III",
      ieeeNumber: "92837496",
      position: "Additional Secretary",
      society: "IEEE KEC SB",
      image: "/assets/student_female.png"
    },
    {
      id: 9,
      name: "Vijay Anand R.",
      department: "Information Technology",
      yearOfStudy: "III",
      ieeeNumber: "92837497",
      position: "Additional Secretary",
      society: "IEEE KEC SB",
      image: "/assets/student_male_3.png"
    },
    {
      id: 10,
      name: "Naveen S.",
      department: "Mechanical Engineering",
      yearOfStudy: "III",
      ieeeNumber: "92837487",
      position: "Joint Secretary",
      society: "IEEE KEC SB",
      image: "/assets/student_male_3.png"
    },
    {
      id: 11,
      name: "Keerthana M.",
      department: "Electrical and Electronics Engineering",
      yearOfStudy: "III",
      ieeeNumber: "92837498",
      position: "Joint Secretary",
      society: "IEEE KEC SB",
      image: "/assets/student_female.png"
    },
    {
      id: 12,
      name: "Rahul E.",
      department: "Electronics and Instrumentation Engineering",
      yearOfStudy: "III",
      ieeeNumber: "92837499",
      position: "Joint Secretary",
      society: "IEEE KEC SB",
      image: "/assets/student_male_4.png"
    },
    {
      id: 13,
      name: "Dharini P.",
      department: "Computer Science and Engineering",
      yearOfStudy: "III",
      ieeeNumber: "92837488",
      position: "Web Team Chairman",
      society: "IEEE KEC SB",
      image: "/assets/faculty_female_3.png"
    },
    {
      id: 14,
      name: "Arun Kumar S.",
      department: "Chemical Engineering",
      yearOfStudy: "III",
      ieeeNumber: "92837489",
      position: "Event Team Chairman",
      society: "IEEE KEC SB",
      image: "/assets/student_male_4.png"
    },
    {
      id: 15,
      name: "Sanjay B.",
      department: "Information Technology",
      yearOfStudy: "III",
      ieeeNumber: "92837500",
      position: "Media Team Chairman",
      society: "IEEE KEC SB",
      image: "/assets/student_male_1.png"
    },
    {
      id: 16,
      name: "Divya K.",
      department: "Food Technology",
      yearOfStudy: "II",
      ieeeNumber: "92837490",
      position: "Office Bearer",
      society: "Women in Engineering (WIE)",
      image: "/assets/faculty_female_2.png"
    },
    {
      id: 17,
      name: "Vignesh S.",
      department: "Electrical and Electronics Engineering",
      yearOfStudy: "II",
      ieeeNumber: "92837501",
      position: "Executive Member",
      society: "Power & Energy Society (PES)",
      image: "/assets/student_male.png"
    },
    {
      id: 18,
      name: "Sandhya R.",
      department: "Electronics and Communication Engineering",
      yearOfStudy: "II",
      ieeeNumber: "92837502",
      position: "Executive Member",
      society: "Communications Society (ComSoc)",
      image: "/assets/student_female.png"
    },
    {
      id: 19,
      name: "Kavya R.",
      department: "Electronics and Communication Engineering",
      yearOfStudy: "II",
      ieeeNumber: "92837491",
      position: "Member",
      society: "Robotics and Automation Society (RAS)",
      image: "/assets/faculty_female_1.png"
    },
    {
      id: 20,
      name: "Surya K.",
      department: "Electronics and Communication Engineering",
      yearOfStudy: "II",
      ieeeNumber: "92837503",
      position: "Student Member",
      society: "AP-S (Antennas and Propagation Society)",
      image: "/assets/student_male.png"
    },
    {
      id: 21,
      name: "Shalini D.",
      department: "Computer Science and Engineering",
      yearOfStudy: "II",
      ieeeNumber: "92837504",
      position: "Student Member",
      society: "Computer Society (CS Society)",
      image: "/assets/student_female.png"
    }
  ];

  const defaultCommittees = [
    {
      id: 1,
      name: "Technical Committee",
      desc: "Manages hardware training, coding hackathons, project incubation labs, and website updates.",
      lead: "Manoj Kumar K. (Final ECE)",
      coLead: "Sandhiya R. (Third CSE)",
      teamCount: 15
    },
    {
      id: 2,
      name: "Editorial & Content Committee",
      desc: "In charge of publishing monthly newsletters, event documentations, and press releases.",
      lead: "Abirami S. (Final EEE)",
      coLead: "Gautham V. (Third IT)",
      teamCount: 10
    },
    {
      id: 3,
      name: "Creative & Design Committee",
      desc: "Handles branding assets, designing event posters, UI mockups, and video promos.",
      lead: "Sujith M. (Final Mech)",
      coLead: "Deepa N. (Third EIE)",
      teamCount: 12
    },
    {
      id: 4,
      name: "Public Relations & Publicity Committee",
      desc: "Drives student enrollment, social media marketing, and coordinates section-level announcements.",
      lead: "Vijay R. (Final ECE)",
      coLead: "Haritha P. (Third CSE)",
      teamCount: 14
    },
    {
      id: 5,
      name: "Event Management Committee",
      desc: "Manages logistics, registrations, hospitality for guests, and overall venue setup operations.",
      lead: "Arun Kumar S. (Final Chemical)",
      coLead: "Meena K. (Third EEE)",
      teamCount: 18
    }
  ];

  const defaultResearchPapers = [
    {
      id: 1,
      title: "Smart Assistive Glove for Quadriplegic Patients using IoT",
      authors: "Abhishek M., Sneha R.",
      category: "IEEE",
      desc: "A voice-controlled assistive glove prototype using IoT sensors and machine learning for rehabilitation.",
      year: "2026",
      fileUrl: "paper_001.pdf"
    },
    {
      id: 2,
      title: "Edge Computing for Real-Time ECG Processing",
      authors: "Karthik Raja, Harish K.",
      category: "IEEE",
      desc: "Implementation of digital signal processing algorithms on microcontrollers for cardiac monitoring.",
      year: "2025",
      fileUrl: "paper_002.pdf"
    },
    {
      id: 3,
      title: "GreenTech Solutions for Sustainable Agriculture Automation",
      authors: "Dharini P., Naveen S.",
      category: "Conference",
      desc: "Solar-powered smart irrigation system with AI-based crop monitoring.",
      year: "2025",
      fileUrl: "paper_003.pdf"
    }
  ];

  const defaultNews = [
    {
      id: 1,
      title: "IEEE Student Branch KEC wins Best Branch Laurels",
      cat: "Award",
      source: "Erode Daily",
      date: "Oct 14, 2025",
      snippet: "Kongu Engineering College student branch recognized under Madras Section for outstanding technical contributions and volunteering.",
      color: "#8b5cf6"
    },
    {
      id: 2,
      title: "Students showcase Smart Assistive Device at State Expo",
      cat: "Exhibition",
      source: "Tech Journal",
      date: "Nov 02, 2025",
      snippet: "Sponsored by IEEE SPS and KEC SRC, a student team built a voice-assisted glove prototype for quadriplegic rehabilitation.",
      color: "#06b6d4"
    },
    {
      id: 3,
      title: "National Hackathon on Green Energy hosted by KEC IEEE SB",
      cat: "Hackathon",
      source: "The Campus News",
      date: "Jan 18, 2026",
      snippet: "More than 50 teams from across Southern India participated to pitch solar tracking and smart grid distribution prototypes.",
      color: "#10b981"
    }
  ];

  const defaultNewsletters = [
    {
      id: 1,
      title: "KEC IEEE SB Horizon - Annual Newsletter",
      society: "KEC IEEE SB",
      volume: "Volume 8 • Issue 1",
      date: "January 2026",
      cover: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=max",
      editorial: "A Year of Breakthroughs, Section Awards, and 40+ Flagship Technical Initiatives across Kongu Engineering College.",
      highlights: [
        "IEEE Madras Section Outstanding Branch Recognition",
        "Student Branch Executive Committee 2025-26 Inductions",
        "Decade Gala & Technical Outreach across rural schools",
        "Over 12 student research papers published in IEEE Xplore"
      ],
      pages: 28,
      editor: "Student Branch Editorial Board",
      fileUrl: ""
    },
    {
      id: 2,
      title: "ByteWave - Computer Society Newsletter",
      society: "IEEE Computer Society(CS)",
      volume: "Quarterly Bulletin • Issue 4",
      date: "October 2025",
      cover: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=800&auto=format&fit=max",
      editorial: "Exploring Artificial Intelligence, Open-Source Contributions, and Cloud-Native Innovations.",
      highlights: [
        "HackOverflow 2025 Grand Finale Winning Innovations",
        "Roadmap: Mastering Fullstack Web Development in 2026",
        "Interview with KEC Alumni working at Tier-1 Tech Giants",
        "Hands-on Guide: Docker, Kubernetes & CI/CD Pipelines"
      ],
      pages: 18,
      editor: "CS Society Web & Content Team",
      fileUrl: ""
    },
    {
      id: 3,
      title: "Empower - WIE Affinity Group Newsletter",
      society: "IEEE Women in Engineering",
      volume: "Annual Edition • Vol. 5",
      date: "December 2025",
      cover: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=800&auto=format&fit=max",
      editorial: "Fostering Women in Science, Technology, and Leadership through Mentorship and Peer Support.",
      highlights: [
        "Keynote Reflections: Women Tech Leaders in Semiconductor Design",
        "EmpowerHER Hackathon Winners and Prototype Demos",
        "Mentorship Circles for Junior Year Engineering Women",
        "Community Outreach: Digital Literacy in Rural Perundurai"
      ],
      pages: 22,
      editor: "WIE Student Coordinators",
      fileUrl: ""
    },
    {
      id: 4,
      title: "Spark & Waves - APS Chapter Technical Digest",
      society: "IEEE Antennas & Propagation Society",
      volume: "Technical Monograph • Issue 2",
      date: "November 2025",
      cover: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=max",
      editorial: "Frontiers in Microstrip Antennas, Microwave Circuit Design, and High-Frequency RF Simulation.",
      highlights: [
        "Sub-6 GHz 5G Dual-Band Patch Antenna Design Study",
        "Laboratory Testing on Vector Network Analyzer (VNA)",
        "Student Delegation at IEEE MAPCON Conference",
        "Upcoming RF Hardware Design Competition Announcement"
      ],
      pages: 16,
      editor: "APS Editorial Team",
      fileUrl: ""
    },
    {
      id: 5,
      title: "RoboPulse - RAS & PES Joint Engineering Bulletin",
      society: "IEEE Robotics & Automation Society",
      volume: "Hardware Special • Issue 3",
      date: "August 2025",
      cover: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=800&auto=format&fit=max",
      editorial: "Robotics, Embedded Systems, and Clean Energy Storage Innovations by KEC Student Innovators.",
      highlights: [
        "ROS2 Autonomous Mobile Robot Navigation Case Study",
        "Solar Energy Maximum Power Point Tracking (MPPT) Systems",
        "RoboClash Battlebot Tournament Championship Highlights",
        "EV Battery Thermal Management Hardware Prototype"
      ],
      pages: 20,
      editor: "RAS & PES Technical Committee",
      fileUrl: ""
    },
    {
      id: 6,
      title: "SignalLine - ComSoc Student Chapter Edition",
      society: "IEEE Communications Society",
      volume: "Telecom Review • Issue 1",
      date: "September 2025",
      cover: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=800&auto=format&fit=max",
      editorial: "Broadband, Optical Fiber Communication, and Software Defined Radio Protocols.",
      highlights: [
        "Satellite Telemetry & Ground Station Tracking in KEC",
        "Introduction to GNU Radio and Software Defined Receivers",
        "Optical Time-Domain Reflectometer (OTDR) Workshop",
        "Next Frontiers in 6G and Terahertz Communications"
      ],
      pages: 14,
      editor: "ComSoc Publication Desk",
      fileUrl: ""
    }
  ];

  const defaultMission = "To cultivate a culture of innovation, foster teamwork, and enhance student capability in research and design through seminars, hands-on workshops, student-led projects, and professional networking.";
  const defaultVision = "To build a world-class center of technical learning and professional excellence that empowers young minds to create engineering solutions for a sustainable and technologically advanced society.";
  const defaultTicker = [
    "IEEE KEC Student Branch membership drive 2026 is now live! Sign up today.",
    "KEC Student Branch recognized as one of the most active branches in the Madras Section.",
    "Register for 'CodeSprint 2026' - National level Hackathon organized by KEC IEEE Computer Society.",
    "Guest Lecture on 'AI & Edge Computing' scheduled for June 15, 2026."
  ];

  useEffect(() => {
    // Check if session exists
    const adminSession = sessionStorage.getItem('ieee_admin_session');
    if (adminSession === 'active') {
      setIsLoggedIn(true);
    }

    // Load Overview/Stats & Site Content Values
    setMemberCount(localStorage.getItem('ieee_member_count') || '45');
    setEventsCount(localStorage.getItem('ieee_events_count') || '75+');
    setAwardsCount(localStorage.getItem('ieee_awards_count') || '18+');
    setPapersCount(localStorage.getItem('ieee_papers_count') || '15');
    setMission(localStorage.getItem('ieee_mission') || defaultMission);
    setVision(localStorage.getItem('ieee_vision') || defaultVision);
    setAccessPin(localStorage.getItem('ieee_access_pin') || '1234');
    setIsPinEnabled(localStorage.getItem('ieee_pin_enabled') !== 'false');

    const storedTicker = localStorage.getItem('ieee_ticker_notices');
    if (storedTicker) {
      setTickerNoticesText(JSON.parse(storedTicker).join('\n'));
    } else {
      setTickerNoticesText(defaultTicker.join('\n'));
    }

    // Load Gallery
    const storedGallery = localStorage.getItem('ieee_gallery_items');
    let parsedGallery = storedGallery ? JSON.parse(storedGallery) : null;
    if (!parsedGallery || parsedGallery.length === 0 || !parsedGallery[0].images || parsedGallery[0].title === 'Flutter Bootcamp 2026') {
      localStorage.setItem('ieee_gallery_items', JSON.stringify(defaultGallery));
      parsedGallery = defaultGallery;
    }
    setGalleryItems(parsedGallery);

    // Load Media Videos
    const storedVideos = localStorage.getItem('ieee_media_videos_v2');
    if (storedVideos) {
      setMediaVideos(JSON.parse(storedVideos));
    } else {
      const defaultMediaVideos = [
        {
          title: "IEEE KEC SB Decade Celebration Promo",
          url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
          desc: "An overview reel capturing 10 years of student leadership, technical symposiums, and outreach drives."
        },
        {
          title: "GreenTech Hackathon Pitch Finalists",
          url: "https://youtu.be/8qGIyNu5Qqo",
          desc: "Recap video showcasing student project prototypes and presentation pitches at Perundurai."
        }
      ];
      localStorage.setItem('ieee_media_videos_v2', JSON.stringify(defaultMediaVideos));
      setMediaVideos(defaultMediaVideos);
    }

    // Load Events
    const storedUpcoming = localStorage.getItem('ieee_events_upcoming');
    if (storedUpcoming) {
      setUpcomingEvents(JSON.parse(storedUpcoming));
    } else {
      localStorage.setItem('ieee_events_upcoming', JSON.stringify(defaultUpcomingEvents));
      setUpcomingEvents(defaultUpcomingEvents);
    }

    const storedPast = localStorage.getItem('ieee_events_past');
    if (storedPast) {
      setPastEvents(JSON.parse(storedPast));
    } else {
      localStorage.setItem('ieee_events_past', JSON.stringify(defaultPastEvents));
      setPastEvents(defaultPastEvents);
    }

    // Load Achievements
    const storedAchievements = localStorage.getItem('ieee_achievements');
    if (storedAchievements) {
      setAchievements(JSON.parse(storedAchievements));
    } else {
      localStorage.setItem('ieee_achievements', JSON.stringify(defaultAchievements));
      setAchievements(defaultAchievements);
    }

    // Load Execomm Societies
    const storedSocieties = localStorage.getItem('ieee_execomm_societies_v3');
    if (storedSocieties) {
      setSocieties(JSON.parse(storedSocieties));
    } else {
      localStorage.setItem('ieee_execomm_societies_v3', JSON.stringify(defaultSocieties));
      setSocieties(defaultSocieties);
    }

    // Load Execomm Students
    const storedStudents = localStorage.getItem('ieee_execomm_students_v3');
    if (storedStudents) {
      setStudents(JSON.parse(storedStudents));
    } else {
      localStorage.setItem('ieee_execomm_students_v3', JSON.stringify(defaultStudents));
      setStudents(defaultStudents);
    }

    // Load Committees
    const storedCommittees = localStorage.getItem('ieee_operational_committees');
    if (storedCommittees) {
      setCommittees(JSON.parse(storedCommittees));
    } else {
      localStorage.setItem('ieee_operational_committees', JSON.stringify(defaultCommittees));
      setCommittees(defaultCommittees);
    }

    // Load Research Papers
    const storedPapers = localStorage.getItem('ieee_research_papers');
    if (storedPapers) {
      setResearchPapers(JSON.parse(storedPapers));
    } else {
      localStorage.setItem('ieee_research_papers', JSON.stringify(defaultResearchPapers));
      setResearchPapers(defaultResearchPapers);
      // Set initial papers count
      localStorage.setItem('ieee_papers_count', defaultResearchPapers.length.toString());
      setPapersCount(defaultResearchPapers.length.toString());
    }

    // Load News Items
    const storedNews = localStorage.getItem('ieee_news_items');
    let parsedNews = storedNews ? JSON.parse(storedNews) : null;
    if (!parsedNews || parsedNews.length === 0 || !parsedNews[0].cat) {
      localStorage.setItem('ieee_news_items', JSON.stringify(defaultNews));
      parsedNews = defaultNews;
    }
    setNewsItems(parsedNews);

    // Load Newsletters
    const storedNewsletters = localStorage.getItem('ieee_newsletters_v1');
    let parsedNewsletters = storedNewsletters ? JSON.parse(storedNewsletters) : null;
    if (!parsedNewsletters || parsedNewsletters.length === 0) {
      localStorage.setItem('ieee_newsletters_v1', JSON.stringify(defaultNewsletters));
      parsedNewsletters = defaultNewsletters;
    }
    setNewslettersList(parsedNewsletters);

    // Also fetch remote backend if available
    const fetchRemoteNewsletters = async () => {
      try {
        const res = await fetch(`${API}/newsletters`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            const mapped = data.filter(n => n.isActive !== false).map(n => ({
              id: n._id || n.id,
              title: n.title,
              society: n.society || 'KEC IEEE SB',
              volume: n.volume || 'Volume 1 • Issue 1',
              date: n.date || '2026',
              cover: n.cover || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=max',
              editorial: n.editorial || '',
              highlights: n.highlights && n.highlights.length > 0 ? n.highlights : [
                "Technical contributions under IEEE Madras Section",
                "Full project and research write-up inside"
              ],
              pages: n.pages || 20,
              editor: n.editor || 'Student Branch Editorial Board',
              fileUrl: n.fileUrl || ''
            }));
            setNewslettersList(mapped);
            localStorage.setItem('ieee_newsletters_v1', JSON.stringify(mapped));
          }
        }
      } catch (e) {}
    };
    fetchRemoteNewsletters();

    // Load dynamic media content
    setAboutImage(localStorage.getItem('ieee_about_image') || '/assets/kec_itpark.jpg');
    setKeystonesVideoUrl(localStorage.getItem('ieee_keystones_video_url_v2') || 'https://youtu.be/_90Hd1qMDGM');

    const storedHero = localStorage.getItem('ieee_hero_images');
    if (storedHero) {
      setHeroImages(JSON.parse(storedHero));
    } else {
      const defaultHeroImages = ['/assets/kec_gate.jpg', '/assets/kec_itpark.jpg', '/assets/kec_admin.jpg'];
      localStorage.setItem('ieee_hero_images', JSON.stringify(defaultHeroImages));
      setHeroImages(defaultHeroImages);
    }

    // Load impact stats
    const storedImpact = localStorage.getItem('ieee_impact_stats');
    if (storedImpact) {
      setImpactStats(JSON.parse(storedImpact));
    } else {
      const defaultImpactStats = [
        { id: 1, value: "45+", label: "Active Members" },
        { id: 2, value: "75+", label: "Technical Events Organized" },
        { id: 3, value: "18+", label: "National Awards" },
        { id: 4, value: "3+", label: "Research Publications" },
        { id: 5, value: "20+", label: "Workshops Conducted" },
        { id: 6, value: "10+", label: "Industry Collaborations" }
      ];
      localStorage.setItem('ieee_impact_stats', JSON.stringify(defaultImpactStats));
      setImpactStats(defaultImpactStats);
    }

    // Load testimonials
    const storedTestimonials = localStorage.getItem('ieee_testimonials');
    if (storedTestimonials) {
      setTestimonials(JSON.parse(storedTestimonials));
    } else {
      const defaultTestimonials = [
        { id: 1, text: "IEEE helped me improve my leadership skills and technical confidence through hands-on event organization.", author: "Student Member", role: "KEC IEEE SB" },
        { id: 2, text: "The networking opportunities and workshops provided valuable industry exposure and practical knowledge.", author: "IEEE Alumni", role: "KEC IEEE SB" },
        { id: 3, text: "Being part of IEEE motivated me to explore research, innovation, and professional development beyond academics.", author: "IEEE Graduate", role: "KEC IEEE SB" }
      ];
      localStorage.setItem('ieee_testimonials', JSON.stringify(defaultTestimonials));
      setTestimonials(defaultTestimonials);
    }

    // Load Drive folder and Documents settings
    const storedDriveUrl = localStorage.getItem('ieee_drive_folder_url');
    if (storedDriveUrl) {
      setDriveFolderUrl(storedDriveUrl);
    } else {
      const defaultUrl = 'https://drive.google.com/drive/folders/1mdrfLwOWprcKEB5PbK6BhWgv1MrrSE-m';
      localStorage.setItem('ieee_drive_folder_url', defaultUrl);
      setDriveFolderUrl(defaultUrl);
    }

    const storedDocs = localStorage.getItem('ieee_documents');
    let parsedDocs = [];
    if (storedDocs) {
      parsedDocs = JSON.parse(storedDocs);
    }
    if (!storedDocs || parsedDocs.length === 0) {
      localStorage.setItem('ieee_documents', JSON.stringify(defaultSyncFiles));
      setDocuments(defaultSyncFiles);
    } else {
      setDocuments(parsedDocs);
    }

    // Load Request Forms
    const storedRequestForms = localStorage.getItem('ieee_request_forms');
    const defaultRequestForms = [
      {
        id: 1,
        form_name: "Event Pre-Proposal",
        route_slug: "event-pre-proposal",
        google_form_url: "https://docs.google.com/forms/d/e/1FAIpQLSchXAD6IMgd7yYgQG4wLhIPiDScyktCw_h0NCeP5SiQrfFf7Q/viewform?embedded=true",
        description: "Submit event details, dates, speakers, and budget estimates for verification and approval.",
        category: "Event Management",
        display_order: 1,
        is_active: true,
        updated_at: new Date().toLocaleDateString(),
        updated_by: "Admin"
      },
      {
        id: 2,
        form_name: "Bill Settlement",
        route_slug: "bill-settlement",
        google_form_url: "https://docs.google.com/forms/d/e/1FAIpQLSe4rh67hrSDSVHx58-oBOGbOtNNiqi9R9dX_NyxHNOM1IEUgg/viewform?embedded=true",
        description: "Submit final expense sheets, vouchers, invoice scans, and bank details for event accounts closure.",
        category: "Finance",
        display_order: 2,
        is_active: true,
        updated_at: new Date().toLocaleDateString(),
        updated_by: "Admin"
      },
      {
        id: 3,
        form_name: "Membership",
        route_slug: "membership",
        google_form_url: "",
        description: "Register for IEEE KEC SB membership. Fill in your personal details, department, year, and complete the payment via UPI.",
        category: "Membership",
        display_order: 3,
        is_active: true,
        updated_at: new Date().toLocaleDateString(),
        updated_by: "Admin"
      }
    ];

    if (storedRequestForms) {
      try {
        let parsed = JSON.parse(storedRequestForms);
        let mutated = false;
        parsed = parsed.map(form => {
          let updated = { ...form };
          if (!form.category) {
            mutated = true;
            if (form.route_slug === 'event-pre-proposal') updated.category = 'Event Management';
            else if (form.route_slug === 'bill-settlement') updated.category = 'Finance';
            else if (form.route_slug === 'membership') updated.category = 'Membership';
            else updated.category = 'Administration';
          }
          if (form.display_order === undefined) {
            mutated = true;
            if (form.route_slug === 'event-pre-proposal') updated.display_order = 1;
            else if (form.route_slug === 'bill-settlement') updated.display_order = 2;
            else if (form.route_slug === 'membership') updated.display_order = 3;
            else updated.display_order = 99;
          }
          return updated;
        });
        if (mutated) {
          localStorage.setItem('ieee_request_forms', JSON.stringify(parsed));
        }
        setRequestForms(parsed);
      } catch (e) {
        console.error("Error loading stored request forms", e);
        setRequestForms(defaultRequestForms);
      }
    } else {
      localStorage.setItem('ieee_request_forms', JSON.stringify(defaultRequestForms));
      setRequestForms(defaultRequestForms);
    }

    // Load Request Form Submissions
    const storedSubmissions = localStorage.getItem('ieee_form_submissions');
    if (storedSubmissions) {
      setSubmissions(JSON.parse(storedSubmissions));
    } else {
      localStorage.setItem('ieee_form_submissions', JSON.stringify([]));
      setSubmissions([]);
    }

    // Load About KEC SB data
    const storedAboutSb = localStorage.getItem('ieee_about_kec_sb_v1');
    if (storedAboutSb) {
      setAboutKecSb(JSON.parse(storedAboutSb));
    } else {
      const defaultAboutKecSb = {
        whoWeAre: {
          title: "Who We Are",
          intro: "The IEEE Kongu Engineering College Student Branch (IEEE KEC SB) was established to inspire technical innovation among students and provide them with a platform for professional growth. We regularly organize workshops, hackathons, and guest lectures on cutting-edge technologies.",
          introSecondary: "As part of the IEEE Madras Section, our branch acts as a gateway for students to interact with global researchers, participate in international contests, and access IEEE's vast digital libraries and resources.",
          mission: "To build a world-class center of technical learning and professional excellence that empowers young minds to create engineering solutions for a sustainable and technologically advanced society.",
          vision: "To cultivate a culture of innovation, foster teamwork, and enhance student capability in research and design through seminars, hands-on workshops, student-led projects, and professional networking."
        },
        stats: [
          { label: "Student Members", count: "120+" },
          { label: "Professional Chapters", count: "6" },
          { label: "Events Conducted", count: "80+" },
          { label: "Awards Received", count: "15+" },
          { label: "Years of Impact", count: "10" }
        ],
        impact: [
          { title: "Technical Growth", desc: "Hands-on experience with emerging technologies like AI, IoT, VLSI, and cloud computing through workshops.", icon: "Cpu" },
          { title: "Leadership Development", desc: "Steering roles inside operational committees, planning conferences, and heading volunteer chapters.", icon: "Target" },
          { title: "Community Service", desc: "Promoting digital literacy, energy auditing, and assistive technologies in nearby rural schools.", icon: "Heart" },
          { title: "Professional Networking", desc: "Direct channels to connect with international researchers, industry stalwarts, and Anna University peers.", icon: "Users" },
          { title: "Research Exposure", desc: "Direct funding and mentorship for publishing in indexed journals and presenting at IEEE conferences.", icon: "BookOpen" },
          { title: "Industry Collaboration", desc: "Industrial visits, guest lectures by tech giants, and internships backed by IEEE member associations.", icon: "Globe" }
        ],
        whyJoin: [
          { title: "Global Networking", desc: "Access a massive community of professionals, engineers, and scientists across 160+ countries." },
          { title: "IEEE Resources", desc: "Free/discounted access to IEEE Spectrum, Xplore Digital Library, and academic publications." },
          { title: "Leadership Opportunities", desc: "Build team management, event execution, and administrative leadership skills early in your career." },
          { title: "International Exposure", desc: "Submit papers and participate in international competitions like IEEE Extreme, Congresses, etc." },
          { title: "Technical Workshops", desc: "Free or highly subsidized tickets to advanced hands-on training sessions and hackathons." },
          { title: "Career Development", desc: "Gain edge in placements, graduate school applications, and research fellowship selections." }
        ],
        timeline: [
          { year: "2015", title: "Student Branch Inauguration", desc: "IEEE KEC Student Branch officially established under Madras Section with 35 charter student members." },
          { year: "2018", title: "Society Additions", desc: "Established Computer Society and Women in Engineering affinity groups to cater to specialized domains." },
          { year: "2021", title: "Regional Recognitions", desc: "Awarded the Outstanding Student Branch Award from the IEEE Madras Section for high volunteer activity." },
          { year: "2024", title: "Decade of Impact & Expansion", desc: "Expanded to 6 active technical societies, cross-border hackathons, and over 120 registered active members." }
        ],
        cta: {
          title: "Ready to Shape the Future of Technology?",
          text: "Join the IEEE KEC Student Branch family today. Unlock global networking, resources, and career-defining opportunities.",
          btn1Text: "Become a Member",
          btn1Link: "https://www.ieee.org/membership/join/index.html",
          btn2Text: "Explore Societies",
          btn2Link: "/execomm"
        }
      };
      setAboutKecSb(defaultAboutKecSb);
      localStorage.setItem('ieee_about_kec_sb_v1', JSON.stringify(defaultAboutKecSb));
    }

    // Load Contact Page data
    const storedContactPage = localStorage.getItem('ieee_contact_page_v1');
    if (storedContactPage) {
      setContactPage(JSON.parse(storedContactPage));
    } else {
      const defaultContact = {
        faqs: [
          { q: "How do I become an IEEE KEC Student Member?", a: "You can register through the official IEEE Portal (ieee.org/membership/join) and select Kongu Engineering College as your Student Branch. Keep your IEEE member ID handy to update in our student branch records." },
          { q: "What are the benefits of joining technical societies?", a: "Technical societies (like Computer Society, Power & Energy, or Signal Processing) provide domain-specific newsletters, global competition invites, and highly subsidized entries to specialized hands-on bootcamps." },
          { q: "Can non-IEEE members attend KEC IEEE events?", a: "Yes, most of our general seminars and national hackathons are open to all branches and colleges. However, IEEE members receive discount perks and priority seats in high-demand workshops." },
          { q: "How do I join an operational committee?", a: "Committee recruitments happen twice a year (at the beginning of each semester). Active student members can submit applications specifying their interest areas (Technical, Creative, PR, Editorial)." }
        ],
        officeHours: {
          timings: "Monday - Friday: 04:30 PM - 06:00 PM",
          venue: "IEEE Student Branch Office, EEE Dept (Ground Floor)",
          coordinator: "Dr. A. Albert (Faculty Advisor) / Student Coordinators"
        },
        socials: {
          linkedin: "https://linkedin.com/company/ieee-kec-sb",
          instagram: "https://www.instagram.com/ieee.kec?lqvp=cXp4NWdmMnhoaGdp",
          facebook: "https://facebook.com/ieee.kec.sb",
          twitter: "https://twitter.com/ieee_kec_sb",
          youtube: "https://youtube.com/@ieee.kec"
        }
      };
      setContactPage(defaultContact);
      localStorage.setItem('ieee_contact_page_v1', JSON.stringify(defaultContact));
    }

    // Load Events stats and philosophy
    const storedEventsStats = localStorage.getItem('ieee_events_stats_v1');
    if (storedEventsStats) {
      setEventsStats(JSON.parse(storedEventsStats));
    } else {
      const defaultEventsStats = [
        { label: "Total Events Conducted", count: "80+" },
        { label: "Technical Workshops", count: "45" },
        { label: "Hackathons Conducted", count: "15" },
        { label: "Total Participants", count: "3000+" }
      ];
      setEventsStats(defaultEventsStats);
      localStorage.setItem('ieee_events_stats_v1', JSON.stringify(defaultEventsStats));
    }

    const storedEventsPhilosophy = localStorage.getItem('ieee_events_philosophy_v1');
    if (storedEventsPhilosophy) {
      setEventPhilosophy(JSON.parse(storedEventsPhilosophy));
    } else {
      const defaultPhilosophy = {
        title: "Learn, Create & Collaborate",
        description: "At IEEE KEC SB, our events are designed around practical engineering experience. We bridge the gap between academic theory and active technology deployment through hands-on hackathons, research publications, and peer-to-peer programming."
      };
      setEventPhilosophy(defaultPhilosophy);
      localStorage.setItem('ieee_events_philosophy_v1', JSON.stringify(defaultPhilosophy));
    }

    // Load Achievements stats and success stories
    const storedAchievementsStats = localStorage.getItem('ieee_achievements_stats_v1');
    if (storedAchievementsStats) {
      setAchievementsStats(JSON.parse(storedAchievementsStats));
    } else {
      const defaultAchievementsStats = [
        { label: "Total Section Awards", count: "15+" },
        { label: "Global Travel Grants", count: "3" },
        { label: "Project Expo Prizes", count: "12+" },
        { label: "Indexed Research Papers", count: "25+" }
      ];
      setAchievementsStats(defaultAchievementsStats);
      localStorage.setItem('ieee_achievements_stats_v1', JSON.stringify(defaultAchievementsStats));
    }

    const storedSuccessStories = localStorage.getItem('ieee_success_stories_v1');
    if (storedSuccessStories) {
      setSuccessStories(JSON.parse(storedSuccessStories));
    } else {
      const defaultSuccessStories = [
        {
          title: "From Perundurai to Seoul: A Research Journey",
          category: "Research Highlight",
          story: "Karthik Raja V., a final-year EEE student, developed an embedded edge AI voice filter for local speech waveforms under KEC SRC mentorship. His paper was accepted at the prestigious ICASSP 2025 conference in South Korea, earning him an IEEE travel grant. 'Volunteering at the student branch gave me exposure to global standards,' he shares.",
          media: "Featured in Erode Local Press, March 2025"
        },
        {
          title: "Smart Assistive Glove Wins First Place at Zonal Expo",
          category: "Innovation Success",
          story: "A team of 4 ECE student members designed a glove prototype with flex sensors and text-to-speech firmware to assist quadriplegic users. Backed by seed funding of ₹10,000 from KEC Student Research Cell, the prototype took 1st place among 80 competing colleges. The team is now filing an Indian utility patent.",
          media: "Featured in Daily Express, April 2025"
        }
      ];
      setSuccessStories(defaultSuccessStories);
      localStorage.setItem('ieee_success_stories_v1', JSON.stringify(defaultSuccessStories));
    }

    // Load Committees philosophy and CTA
    const storedCommitteesPhilosophy = localStorage.getItem('ieee_committees_philosophy_v1');
    if (storedCommitteesPhilosophy) {
      setCommitteesPhilosophy(JSON.parse(storedCommitteesPhilosophy));
    } else {
      const defaultPhilosophy = {
        title: "The Spirit of Volunteering",
        text: "Volunteering is at the core of IEEE's mission. At KEC, we believe that real engineering skills are forged by organizing, leading, and serving. Our committees offer students an experimental workspace to practice project management, professional communication, and group dynamics while working on real community initiatives."
      };
      setCommitteesPhilosophy(defaultPhilosophy);
      localStorage.setItem('ieee_committees_philosophy_v1', JSON.stringify(defaultPhilosophy));
    }

    const storedCommitteesCta = localStorage.getItem('ieee_committees_cta_v1');
    if (storedCommitteesCta) {
      setCommitteesCta(JSON.parse(storedCommitteesCta));
    } else {
      const defaultCta = {
        title: "Become an Active Volunteer",
        text: "Want to lead technical events, design state-of-the-art posters, or publish our newsletters? Applications for operational roles are open to all active IEEE student members.",
        btnText: "Apply for Committee Role",
        btnLink: "https://forms.gle/mockvolunteer",
        btnMailText: "Inquire via Email",
        btnMailLink: "mailto:ieeekec24@gmail.com"
      };
      setCommitteesCta(defaultCta);
      localStorage.setItem('ieee_committees_cta_v1', JSON.stringify(defaultCta));
    }
  }, []);

  // Bidirectional MongoDB sync: intercept localStorage.setItem for ieee_* keys and hydrate on mount
  useEffect(() => {
    const EXCLUDED_KEYS = new Set([
      'ieee_registered_admins',
      'ieee_form_submissions',
      'ieee_admin_token',
      'ieee_admin_user',
      'ieee_admin_auth',
      'ieee_admin_email'
    ]);
    const isSyncableKey = (key) => {
      if (!key || !key.startsWith('ieee_')) return false;
      if (EXCLUDED_KEYS.has(key)) return false;
      if (key.startsWith('ieee_admin_') || key.startsWith('ieee_unlocked_')) return false;
      return true;
    };

    const getAuthHeaders = () => {
      const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
      return {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };
    };

    const originalSetItem = window.localStorage.setItem.bind(window.localStorage);
    let hydrationDone = false;

    window.localStorage.setItem = function (key, value) {
      originalSetItem(key, value);
      if (hydrationDone && isSyncableKey(key)) {
        let parsed = value;
        if (typeof value === 'string') {
          try {
            parsed = JSON.parse(value);
          } catch {
            parsed = value;
          }
        }
        setDbStatus('saving');
        fetch(`${API}/settings/${encodeURIComponent(key)}`, {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify({ value: parsed })
        })
          .then((res) => {
            if (res.ok) {
              setDbStatus('connected');
              setLastSyncedAt(new Date());
            } else {
              setDbStatus('offline');
            }
          })
          .catch((err) => {
            console.warn('MongoDB setting sync failed:', key, err);
            setDbStatus('offline');
          });
      }
    };

    const parseVal = (val) => {
      if (typeof val !== 'string') return val;
      try {
        return JSON.parse(val);
      } catch {
        return val;
      }
    };

    const hydrateFromMongo = async () => {
      try {
        const res = await fetch(`${API}/settings`, { headers: getAuthHeaders() });
        if (res.ok) {
          const list = await res.json();
          if (Array.isArray(list)) {
            const map = {};
            list.forEach((item) => {
              if (item && item.key) map[item.key] = item.value;
            });

            Object.entries(map).forEach(([k, v]) => {
              if (isSyncableKey(k) && v !== undefined && v !== null) {
                originalSetItem(k, typeof v === 'string' ? v : JSON.stringify(v));
              }
            });

            if (map.ieee_member_count !== undefined) setMemberCount(String(map.ieee_member_count));
            if (map.ieee_events_count !== undefined) setEventsCount(String(map.ieee_events_count));
            if (map.ieee_awards_count !== undefined) setAwardsCount(String(map.ieee_awards_count));
            if (map.ieee_papers_count !== undefined) setPapersCount(String(map.ieee_papers_count));
            if (map.ieee_mission_statement !== undefined) setMission(String(map.ieee_mission_statement));
            if (map.ieee_vision_statement !== undefined) setVision(String(map.ieee_vision_statement));
            if (map.ieee_about_image !== undefined) setAboutImage(String(map.ieee_about_image));
            if (map.ieee_keystones_video_url !== undefined) setKeystonesVideoUrl(String(map.ieee_keystones_video_url));
            if (map.ieee_hero_images !== undefined) {
              const v = parseVal(map.ieee_hero_images);
              if (Array.isArray(v)) setHeroImages(v);
            }
            if (map.ieee_ticker_notices !== undefined) {
              const v = parseVal(map.ieee_ticker_notices);
              if (Array.isArray(v)) setTickerNoticesText(v.join('\n'));
              else if (typeof v === 'string') setTickerNoticesText(v);
            }
            if (map.ieee_impact_stats !== undefined) {
              const v = parseVal(map.ieee_impact_stats);
              if (Array.isArray(v)) setImpactStats(v);
            }
            if (map.ieee_testimonials_v1 !== undefined) {
              const v = parseVal(map.ieee_testimonials_v1);
              if (Array.isArray(v)) setTestimonials(v);
            }
            if (map.ieee_gallery_items !== undefined) {
              const v = parseVal(map.ieee_gallery_items);
              if (Array.isArray(v)) setGalleryItems(v);
            }
            if (map.ieee_media_videos !== undefined) {
              const v = parseVal(map.ieee_media_videos);
              if (Array.isArray(v)) setMediaVideos(v);
            }
            if (map.ieee_events_upcoming !== undefined) {
              const v = parseVal(map.ieee_events_upcoming);
              if (Array.isArray(v)) setUpcomingEvents(v);
            }
            if (map.ieee_events_past !== undefined) {
              const v = parseVal(map.ieee_events_past);
              if (Array.isArray(v)) setPastEvents(v);
            }
            if (map.ieee_achievements !== undefined) {
              const v = parseVal(map.ieee_achievements);
              if (Array.isArray(v)) setAchievements(v);
            }
            if (map.ieee_execomm_societies_v3 !== undefined) {
              const v = parseVal(map.ieee_execomm_societies_v3);
              if (Array.isArray(v)) setSocieties(v);
            }
            if (map.ieee_execomm_students_v3 !== undefined) {
              const v = parseVal(map.ieee_execomm_students_v3);
              if (Array.isArray(v)) setStudents(v);
            }
            if (map.ieee_operational_committees !== undefined) {
              const v = parseVal(map.ieee_operational_committees);
              if (Array.isArray(v)) setCommittees(v);
            }
            if (map.ieee_about_kec_sb_v1 !== undefined) {
              const v = parseVal(map.ieee_about_kec_sb_v1);
              if (v && typeof v === 'object') setAboutKecSb(v);
            }
            if (map.ieee_contact_page_v1 !== undefined) {
              const v = parseVal(map.ieee_contact_page_v1);
              if (v && typeof v === 'object') setContactPage(v);
            }
            if (map.ieee_events_stats_v1 !== undefined) {
              const v = parseVal(map.ieee_events_stats_v1);
              if (Array.isArray(v)) setEventsStats(v);
            }
            if (map.ieee_event_philosophy_v1 !== undefined) {
              const v = parseVal(map.ieee_event_philosophy_v1);
              if (v && typeof v === 'object') setEventPhilosophy(v);
            }
            if (map.ieee_achievements_stats_v1 !== undefined) {
              const v = parseVal(map.ieee_achievements_stats_v1);
              if (Array.isArray(v)) setAchievementsStats(v);
            }
            if (map.ieee_success_stories_v1 !== undefined) {
              const v = parseVal(map.ieee_success_stories_v1);
              if (Array.isArray(v)) setSuccessStories(v);
            }
            if (map.ieee_committees_philosophy_v1 !== undefined) {
              const v = parseVal(map.ieee_committees_philosophy_v1);
              if (v && typeof v === 'object') setCommitteesPhilosophy(v);
            }
            if (map.ieee_committees_cta_v1 !== undefined) {
              const v = parseVal(map.ieee_committees_cta_v1);
              if (v && typeof v === 'object') setCommitteesCta(v);
            }
            if (map.ieee_documents_v1 !== undefined) {
              const v = parseVal(map.ieee_documents_v1);
              if (Array.isArray(v)) setDocuments(v);
            }
            if (map.ieee_request_forms !== undefined) {
              const v = parseVal(map.ieee_request_forms);
              if (Array.isArray(v)) setRequestForms(v);
            }
            if (map.ieee_research_papers !== undefined) {
              const v = parseVal(map.ieee_research_papers);
              if (Array.isArray(v)) setResearchPapers(v);
            }
            if (map.ieee_news_items !== undefined) {
              const v = parseVal(map.ieee_news_items);
              if (Array.isArray(v)) setNewsItems(v);
            }
            if (map.ieee_site_chrome_v1 !== undefined) {
              const v = parseVal(map.ieee_site_chrome_v1);
              if (v && typeof v === 'object') setSiteChrome((prev) => ({ ...prev, ...v }));
            }
          }
        }
      } catch (err) {
        console.warn('MongoDB settings hydration skipped:', err);
      } finally {
        hydrationDone = true;
      }
    };

    hydrateFromMongo();

    return () => {
      window.localStorage.setItem = originalSetItem;
    };
  }, []);

  // Load current branch details on selected branch key changes
  useEffect(() => {
    const key = selectedBranchKey;
    const storageKey = `ieee_society_data_${key}_v5`;
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      try {
        setBranchData(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    } else {
      // Revert to import falls
      if (key === 'ap-s') setBranchData(JSON.parse(JSON.stringify(apsData)));
      else if (key === 'computer-society') setBranchData(JSON.parse(JSON.stringify(computerSocietyData)));
      else if (key === 'wie') setBranchData(JSON.parse(JSON.stringify(wieData)));
      else if (key === 'ras') setBranchData(JSON.parse(JSON.stringify(rasData)));
      else if (key === 'pes') setBranchData(JSON.parse(JSON.stringify(pesData)));
      else if (key === 'comsoc') setBranchData(JSON.parse(JSON.stringify(comsocData)));
    }
    let active = true;
    fetch(`${API}/settings/${encodeURIComponent(storageKey)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((doc) => {
        if (active && doc && doc.value && typeof doc.value === 'object') {
          setBranchData(doc.value);
        }
      })
      .catch(() => {});
    setBranchSaved(false);
    return () => { active = false; };
  }, [selectedBranchKey]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    // Attempt real backend JWT login first so protected MongoDB routes work
    let backendAuthed = false;
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.token) {
          sessionStorage.setItem('ieee_admin_token', data.token);
          localStorage.setItem('ieee_admin_token', data.token);
          backendAuthed = true;
        }
      }
    } catch (err) {
      console.warn('Backend auth login skipped:', err);
    }

    const storedAdmins = JSON.parse(localStorage.getItem('ieee_registered_admins') || '[]');
    const allAdmins = [...defaultAdmins, ...storedAdmins];

    const matchedAdmin = allAdmins.find(
      (admin) => admin.email.toLowerCase() === email.toLowerCase() && admin.password === password
    );

    if (backendAuthed || matchedAdmin) {
      setIsLoggedIn(true);
      sessionStorage.setItem('ieee_admin_session', 'active');
      setLoginError('');
    } else {
      setLoginError('Invalid Email or Password');
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');

    if (regPassword.length < 6) {
      setRegError('Password must be at least 6 characters long');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError('Passwords do not match');
      return;
    }

    // Fetch existing custom registered admins and check for duplicates
    const storedAdmins = JSON.parse(localStorage.getItem('ieee_registered_admins') || '[]');
    const allAdmins = [...defaultAdmins, ...storedAdmins];

    const exists = allAdmins.some(
      (admin) => admin.email.toLowerCase() === regEmail.toLowerCase()
    );

    if (exists) {
      setRegError('This email is already registered as an admin');
      return;
    }

    // Save newly registered admin
    const newAdmin = { email: regEmail, password: regPassword };
    const updatedAdmins = [...storedAdmins, newAdmin];
    localStorage.setItem('ieee_registered_admins', JSON.stringify(updatedAdmins));

    setRegSuccess('Registration successful! You can now log in.');
    setEmail(regEmail); // Pre-populate the login field for convenience
    setRegEmail('');
    setRegPassword('');
    setRegConfirmPassword('');

    setTimeout(() => {
      setIsRegistering(false);
      setRegSuccess('');
    }, 1500);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    sessionStorage.removeItem('ieee_admin_session');
    sessionStorage.removeItem('ieee_admin_token');
    localStorage.removeItem('ieee_admin_token');
    setEmail('');
    setPassword('');
  };

  const handleSwitchAccount = () => {
    setIsLoggedIn(false);
    sessionStorage.removeItem('ieee_admin_session');
    sessionStorage.removeItem('ieee_admin_token');
    localStorage.removeItem('ieee_admin_token');
    setPassword('');
    setLoginError('');
  };

  const loadDatabaseInbox = async () => {
    const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
    if (!token) {
      setInboxError('Sign out and log in with a database admin account to manage protected inbox submissions.');
      return;
    }
    setInboxLoading(true);
    setInboxError('');
    const headers = { Authorization: `Bearer ${token}` };
    try {
      const [cRes, jRes, fRes, nRes] = await Promise.all([
        fetch(`${API}/contact`, { headers }),
        fetch(`${API}/join`, { headers }),
        fetch(`${API}/feedback`, { headers }),
        fetch(`${API}/newsletter`, { headers })
      ]);
      if (cRes.status === 401 || jRes.status === 401) {
        setInboxError('Your database session expired. Please sign out and log in again.');
        setInboxLoading(false);
        return;
      }
      if (cRes.ok) setDbContacts(await cRes.json());
      if (jRes.ok) setDbJoins(await jRes.json());
      if (fRes.ok) setDbFeedbacks(await fRes.json());
      if (nRes.ok) setDbSubscribers(await nRes.json());
    } catch (err) {
      setInboxError('Unable to reach backend database endpoints.');
    } finally {
      setInboxLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn && activeTab === 'db_inbox') {
      loadDatabaseInbox();
    }
  }, [isLoggedIn, activeTab]);

  const loadAllSettings = async () => {
    const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
    try {
      const res = await fetch(`${API}/settings`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list)) {
          setAllSettingsList(list.sort((a, b) => (a.key || '').localeCompare(b.key || '')));
        }
      }
    } catch (err) {
      console.warn('Unable to load all settings:', err);
    }
  };

  useEffect(() => {
    if (isLoggedIn && activeTab === 'all_settings') {
      loadAllSettings();
    }
  }, [isLoggedIn, activeTab]);

  const handleAddNewFormClick = () => {
    setEditingFormId('new');
    setFormNameInput('');
    setFormSlugInput('');
    setFormUrlInput('');
    setFormDescInput('');
    setFormActiveInput(true);
    setFormConfidentialInput(false);
    setFormCategoryInput('Membership');
    setFormDisplayOrderInput(requestForms.length + 1);
    setPreviewFormUrl('');
  };

  const handleEditFormClick = (form) => {
    setEditingFormId(form.id);
    setFormNameInput(form.form_name);
    setFormSlugInput(form.route_slug);
    setFormUrlInput(form.google_form_url || '');
    setFormDescInput(form.description || '');
    setFormActiveInput(form.is_active);
    setFormConfidentialInput(form.is_confidential || false);
    setFormCategoryInput(form.category || 'Membership');
    setFormDisplayOrderInput(form.display_order !== undefined ? form.display_order : 1);
    setPreviewFormUrl(form.google_form_url || '');
  };

  const handleSaveRequestForm = (e) => {
    e.preventDefault();
    if (!formNameInput.trim() || !formSlugInput.trim()) return;

    // Simple auto-conversion for docs.google.com/forms viewform URLs
    let sanitizedUrl = formUrlInput.trim();
    if (sanitizedUrl && sanitizedUrl.includes('docs.google.com/forms') && !sanitizedUrl.includes('embedded=true')) {
      const viewformIndex = sanitizedUrl.indexOf('/viewform');
      if (viewformIndex !== -1) {
        sanitizedUrl = sanitizedUrl.substring(0, viewformIndex + 9);
      }
      sanitizedUrl += '?embedded=true';
    }

    let updatedForms;
    const cleanSlug = formSlugInput.toLowerCase().replace(/[^a-z0-9_-]/g, '-');

    if (editingFormId === 'new') {
      const newId = Math.max(0, ...requestForms.map(f => typeof f.id === 'number' ? f.id : 0)) + 1;
      const newForm = {
        id: newId,
        form_name: formNameInput.trim(),
        route_slug: cleanSlug,
        google_form_url: sanitizedUrl,
        description: formDescInput.trim(),
        category: formCategoryInput,
        display_order: Number(formDisplayOrderInput),
        is_active: formActiveInput,
        is_confidential: formConfidentialInput,
        updated_at: new Date().toLocaleDateString(),
        updated_by: email || "Admin"
      };
      updatedForms = [...requestForms, newForm];
    } else {
      updatedForms = requestForms.map(form => 
        form.id === editingFormId 
          ? { 
              ...form, 
              form_name: formNameInput.trim(), 
              route_slug: cleanSlug, 
              google_form_url: sanitizedUrl, 
              description: formDescInput.trim(),
              category: formCategoryInput,
              display_order: Number(formDisplayOrderInput),
              is_active: formActiveInput,
              is_confidential: formConfidentialInput,
              updated_at: new Date().toLocaleDateString(),
              updated_by: email || "Admin"
            }
          : form
      );
    }

    setRequestForms(updatedForms);
    localStorage.setItem('ieee_request_forms', JSON.stringify(updatedForms));
    setEditingFormId(null);
    setPreviewFormUrl('');
  };

  const handleDeleteRequestForm = (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this request form template?")) return;
    const updated = requestForms.filter(form => form.id !== id);
    setRequestForms(updated);
    localStorage.setItem('ieee_request_forms', JSON.stringify(updated));
  };

  const handleDeleteSubmission = (id) => {
    if (!window.confirm("Are you sure you want to delete this submission?")) return;
    const updated = submissions.filter(s => s.id !== id);
    setSubmissions(updated);
    localStorage.setItem('ieee_form_submissions', JSON.stringify(updated));
  };

  // Stats & Site Settings Save
  const handleSaveStats = (e) => {
    e.preventDefault();
    localStorage.setItem('ieee_member_count', memberCount);
    localStorage.setItem('ieee_events_count', eventsCount);
    localStorage.setItem('ieee_awards_count', awardsCount);
    localStorage.setItem('ieee_papers_count', papersCount);
    localStorage.setItem('ieee_mission', mission);
    localStorage.setItem('ieee_vision', vision);
    localStorage.setItem('ieee_access_pin', accessPin);
    localStorage.setItem('ieee_pin_enabled', isPinEnabled);
    localStorage.setItem('ieee_about_image', aboutImage);
    localStorage.setItem('ieee_keystones_video_url_v2', keystonesVideoUrl);
    localStorage.setItem('ieee_hero_images', JSON.stringify(heroImages));

    // Convert ticker notices from lines to string array
    const tickerArray = tickerNoticesText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    localStorage.setItem('ieee_ticker_notices', JSON.stringify(tickerArray));

    setStatsSaved(true);
    setTimeout(() => setStatsSaved(false), 3000);
  };



  // Images upload compression
  const handleImagesUpload = async (e) => {
    const files = Array.from(e.target.files);
    const compressedList = [];
    for (let file of files) {
      try {
        const compressed = await compressImage(file);
        compressedList.push(compressed);
      } catch (err) {
        console.error("Error compressing image:", err);
      }
    }
    setFormImages((prev) => [...prev, ...compressedList]);
  };

  const removeFormImage = (index) => {
    setFormImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleNewsImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setNewsImage(compressed);
    } catch (err) {
      console.error("Error compressing news image:", err);
    }
  };

  const handleNewsletterCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setNewsletterCover(compressed);
    } catch (err) {
      console.error("Error compressing newsletter cover:", err);
    }
  };

  const handleDownloadAdminNewsletter = (newsletter, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    let content = `========================================================================\n`;
    content += `         KONGU ENGINEERING COLLEGE IEEE STUDENT BRANCH (KEC IEEE SB)   \n`;
    content += `                         BRANCH CODE: 30041                             \n`;
    content += `                    OFFICIAL STUDENT NEWSLETTER                         \n`;
    content += `========================================================================\n\n`;
    content += `Title:        ${newsletter.title}\n`;
    content += `Society:      ${newsletter.society}\n`;
    content += `Volume/Issue: ${newsletter.volume}\n`;
    content += `Date:         ${newsletter.date}\n`;
    content += `Editor:       ${newsletter.editor}\n`;
    content += `Pages:        ${newsletter.pages} Pages\n\n`;
    content += `Editorial Summary:\n`;
    content += `${newsletter.editorial}\n\n`;
    content += `Key Featured Articles & Highlights:\n`;
    (newsletter.highlights || []).forEach((h, i) => {
      content += `  ${i + 1}. ${h}\n`;
    });
    content += `\n------------------------------------------------------------------------\n`;
    content += `Verified Publication Record | KEC IEEE SB Media & Publication Committee\n`;
    content += `Website: https://ieee-kec.org | Branch Code: 30041\n`;
    content += `========================================================================\n`;

    const blob = new Blob([content], { type: 'text/plain' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    const filename = `${newsletter.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_edition.txt`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  };

  // Generic Open Add Modals
  const openAddModal = (type) => {
    setModalType(type);
    setModalMode('add');
    setCurrentItemId(null);

    if (type === 'gallery') {
      setFormTitle('');
      setFormCat('Workshop');
      setFormText('');
      setFormImages([]);
    } else if (type === 'event') {
      setEventTitle('');
      setEventDesc('');
      setEventDate('');
      setEventTime('');
      setEventVenue('');
      setEventTag('Workshop');
      setEventIsUpcoming(true);
      setEventLink('https://forms.gle/KEC-IEEE-Events-Registration');
      setEventHighlights('');
      setEventShowNewBadge(false);
      setIsEventHighlighted(false);
      setHighlightDescription('');
      setHighlightImage(null);
      setHighlightTheme('Purple');
    } else if (type === 'achievement') {
      setAchTitle('');
      setAchCategory('');
      setAchDesc('');
      setAchIconType('trophy');
    } else if (type === 'society') {
      setSocietyName('');
      setFac1Name('');
      setFac1Position('');
      setFac1Phone('');
      setFac1Image('');
      setFac2Name('');
      setFac2Position('');
      setFac2Phone('');
      setFac2Image('');
    } else if (type === 'student') {
      setStudentName('');
      setStudentDept('');
      setStudentYear('III');
      setStudentIeeeNumber('');
      setStudentPosition('Member');
      setStudentSociety('IEEE KEC SB');
      setStudentImage('');
      setStudentEmail('');
      setStudentPhone('');
      setStudentLinkedin('');
    } else if (type === 'committee') {
      setCommName('');
      setCommDesc('');
      setCommLead('');
      setCommCoLead('');
      setCommTeamCount(10);
    } else if (type === 'researchpaper') {
      setPaperTitle('');
      setPaperAuthors('');
      setPaperCategory('IEEE');
      setPaperDesc('');
      setPaperYear(new Date().getFullYear().toString());
      setPaperFile(null);
    } else if (type === 'news') {
      setNewsTitle('');
      setNewsSource('');
      setNewsDate('');
      setNewsSnippet('');
      setNewsColor('#f59e0b');
      setNewsImage(null);
      setNewsCoverType('color');
    } else if (type === 'newsletter') {
      setNewsletterTitle('');
      setNewsletterSociety('KEC IEEE SB');
      setNewsletterVolume('Volume 1 • Issue 1');
      setNewsletterDate(new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
      setNewsletterCover('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=max');
      setNewsletterEditorial('');
      setNewsletterHighlights('');
      setNewsletterPages(20);
      setNewsletterEditor('Student Branch Editorial Board');
      setNewsletterFileUrl('');
    }
    setIsModalOpen(true);
  };

  // Generic Open Edit Modals
  const openEditModal = (type, item) => {
    setModalType(type);
    setModalMode('edit');
    setCurrentItemId(item.id);

    if (type === 'gallery') {
      setFormTitle(item.title);
      setFormCat(item.cat);
      setFormText(item.text);
      setFormImages(item.images || []);
    } else if (type === 'event') {
      setEventTitle(item.title);
      setEventDesc(item.desc);
      setEventDate(item.date);
      setEventTime(item.time || '');
      setEventVenue(item.venue);
      setEventTag(item.tag);
      const isUpcoming = item.link !== undefined;
      setEventIsUpcoming(isUpcoming);
      setEventLink(item.link || '');
      setEventHighlights(item.highlights || '');
      setEventShowNewBadge(item.showNewBadge || false);
      setIsEventHighlighted(item.isHighlighted || false);
      setHighlightDescription(item.highlightDescription || item.desc || '');
      setHighlightImage(item.highlightImage || null);
      setHighlightTheme(item.highlightTheme || 'Purple');
    } else if (type === 'achievement') {
      setAchTitle(item.title);
      setAchCategory(item.category);
      setAchDesc(item.desc);
      setAchIconType(item.iconType);
    } else if (type === 'society') {
      setSocietyName(item.name || '');
      setFac1Name(item.faculty1?.name || '');
      setFac1Position(item.faculty1?.position || '');
      setFac1Phone(item.faculty1?.phone || '');
      setFac1Image(item.faculty1?.image || '');
      setFac2Name(item.faculty2?.name || '');
      setFac2Position(item.faculty2?.position || '');
      setFac2Phone(item.faculty2?.phone || '');
      setFac2Image(item.faculty2?.image || '');
    } else if (type === 'student') {
      setStudentName(item.name || '');
      setStudentDept(item.department || '');
      setStudentYear(item.yearOfStudy || '');
      setStudentIeeeNumber(item.ieeeNumber || '');
      setStudentPosition(item.position || '');
      setStudentSociety(item.society || 'IEEE KEC SB');
      setStudentImage(item.image || '');
    } else if (type === 'committee') {
      setCommName(item.name);
      setCommDesc(item.desc);
      setCommLead(item.lead);
      setCommCoLead(item.coLead);
      setCommTeamCount(item.teamCount);
    } else if (type === 'researchpaper') {
      setPaperTitle(item.title);
      setPaperAuthors(item.authors);
      setPaperCategory(item.category);
      setPaperDesc(item.desc);
      setPaperYear(item.year);
      setPaperFile(item.fileUrl);
    } else if (type === 'news') {
      setNewsTitle(item.title);
      setNewsSource(item.source);
      setNewsDate(item.date);
      setNewsSnippet(item.snippet);
      setNewsColor(item.color);
      setNewsImage(item.image || null);
      setNewsCoverType(item.image ? 'image' : 'color');
    } else if (type === 'newsletter') {
      setNewsletterTitle(item.title || '');
      setNewsletterSociety(item.society || 'KEC IEEE SB');
      setNewsletterVolume(item.volume || '');
      setNewsletterDate(item.date || '');
      setNewsletterCover(item.cover || '');
      setNewsletterEditorial(item.editorial || '');
      setNewsletterHighlights(Array.isArray(item.highlights) ? item.highlights.join('\n') : (item.highlights || ''));
      setNewsletterPages(item.pages || 20);
      setNewsletterEditor(item.editor || 'Student Branch Editorial Board');
      setNewsletterFileUrl(item.fileUrl || '');
    }
    setIsModalOpen(true);
  };

  // Generic Delete Actions
  const handleDeleteItem = (type, id) => {
    if (!window.confirm(`Are you sure you want to delete this ${type} item?`)) return;

    const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
    const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

    if (type === 'gallery') {
      const targetItem = galleryItems.find(item => item.id === id || item._id === id);
      const updated = galleryItems.filter(item => item.id !== id && item._id !== id);
      setGalleryItems(updated);
      localStorage.setItem('ieee_gallery_items', JSON.stringify(updated));
      if (targetItem && targetItem._id) {
        fetch(`${API}/gallery/${targetItem._id}`, { method: 'DELETE', headers: authHeaders }).catch(() => {});
      }
    } else if (type === 'event') {
      const targetItem = upcomingEvents.find(item => item.id === id || item._id === id) || pastEvents.find(item => item.id === id || item._id === id);
      const updatedUpcoming = upcomingEvents.filter(item => item.id !== id && item._id !== id);
      const updatedPast = pastEvents.filter(item => item.id !== id && item._id !== id);
      setUpcomingEvents(updatedUpcoming);
      setPastEvents(updatedPast);
      localStorage.setItem('ieee_events_upcoming', JSON.stringify(updatedUpcoming));
      localStorage.setItem('ieee_events_past', JSON.stringify(updatedPast));
      if (targetItem && targetItem._id) {
        fetch(`${API}/events/${targetItem._id}`, { method: 'DELETE', headers: authHeaders }).catch(() => {});
      }
    } else if (type === 'achievement') {
      const targetItem = achievements.find(item => item.id === id || item._id === id);
      const updated = achievements.filter(item => item.id !== id && item._id !== id);
      setAchievements(updated);
      localStorage.setItem('ieee_achievements', JSON.stringify(updated));
      if (targetItem) {
        const delId = targetItem._id || targetItem.id;
        fetch(`${API}/achievements/${delId}`, { method: 'DELETE', headers: authHeaders }).catch(() => {});
      }
    } else if (type === 'society') {
      const updated = societies.filter(item => item.id !== id);
      setSocieties(updated);
      localStorage.setItem('ieee_execomm_societies_v3', JSON.stringify(updated));
    } else if (type === 'student') {
      const updated = students.filter(item => item.id !== id);
      setStudents(updated);
      localStorage.setItem('ieee_execomm_students_v3', JSON.stringify(updated));
    } else if (type === 'committee') {
      const updated = committees.filter(item => item.id !== id);
      setCommittees(updated);
      localStorage.setItem('ieee_operational_committees', JSON.stringify(updated));
    } else if (type === 'researchpaper') {
      const targetItem = researchPapers.find(item => item.id === id || item._id === id);
      const updated = researchPapers.filter(item => item.id !== id && item._id !== id);
      setResearchPapers(updated);
      localStorage.setItem('ieee_research_papers', JSON.stringify(updated));
      if (targetItem && targetItem._id) {
        fetch(`${API}/research/${targetItem._id}`, { method: 'DELETE', headers: authHeaders }).catch(() => {});
      }
      
      // Decrement papers count when a paper is deleted
      const currentCount = parseInt(papersCount) || 0;
      const newCount = Math.max(currentCount - 1, 0);
      setPapersCount(newCount.toString());
      localStorage.setItem('ieee_papers_count', newCount.toString());
    } else if (type === 'news') {
      const targetItem = newsItems.find(item => item.id === id || item._id === id);
      const updated = newsItems.filter(item => item.id !== id && item._id !== id);
      setNewsItems(updated);
      localStorage.setItem('ieee_news_items', JSON.stringify(updated));
      if (targetItem && targetItem._id) {
        fetch(`${API}/announcements/${targetItem._id}`, { method: 'DELETE', headers: authHeaders }).catch(() => {});
      }
    } else if (type === 'newsletter') {
      const updated = newslettersList.filter(item => item.id !== id && item._id !== id);
      setNewslettersList(updated);
      localStorage.setItem('ieee_newsletters_v1', JSON.stringify(updated));
      try {
        fetch(`${API}/newsletters/${id}`, { method: 'DELETE' }).catch(() => {});
      } catch (e) {}
    }
  };

  // Generic Save Logic
  const handleSaveItem = async (e) => {
    e.preventDefault();

    const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
    const apiHeaders = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };

    if (modalType === 'gallery') {
      if (!formTitle.trim() || !formText.trim()) return;
      let updated = [];
      const payload = { title: formTitle, category: formCat, description: formText, images: formImages };
      if (modalMode === 'add') {
        const newItem = {
          id: galleryItems.length > 0 ? Math.max(...galleryItems.map(i => Number(i.id) || 0)) + 1 : 1,
          title: formTitle,
          cat: formCat,
          text: formText,
          images: formImages
        };
        try {
          const res = await fetch(`${API}/gallery`, { method: 'POST', headers: apiHeaders, body: JSON.stringify(payload) });
          if (res.ok) {
            const created = await res.json();
            if (created && created._id) newItem._id = created._id;
          }
        } catch (err) { console.warn('Gallery POST skipped:', err); }
        updated = [...galleryItems, newItem];
      } else {
        const existing = galleryItems.find(item => item.id === currentItemId || item._id === currentItemId);
        if (existing && existing._id) {
          fetch(`${API}/gallery/${existing._id}`, { method: 'PUT', headers: apiHeaders, body: JSON.stringify(payload) }).catch(() => {});
        }
        updated = galleryItems.map(item =>
          (item.id === currentItemId || item._id === currentItemId)
            ? { ...item, title: formTitle, cat: formCat, text: formText, images: formImages }
            : item
        );
      }
      setGalleryItems(updated);
      localStorage.setItem('ieee_gallery_items', JSON.stringify(updated));

    } else if (modalType === 'event') {
      if (!eventTitle.trim() || !eventDesc.trim() || !eventDate.trim() || !eventVenue.trim()) return;

      const combinedId = currentItemId || Date.now();
      let updatedUpcoming = [...upcomingEvents];
      let updatedPast = [...pastEvents];

      // Remove existing item from both lists if editing
      if (modalMode === 'edit') {
        updatedUpcoming = updatedUpcoming.filter(e => e.id !== currentItemId);
        updatedPast = updatedPast.filter(e => e.id !== currentItemId);
      }

      if (eventIsUpcoming) {
        const newEvent = {
          id: combinedId,
          title: eventTitle,
          desc: eventDesc,
          date: eventDate,
          time: eventTime,
          venue: eventVenue,
          tag: eventTag,
          link: eventLink,
          showNewBadge: eventShowNewBadge
        };
        updatedUpcoming.push(newEvent);
      } else {
        // Limit check
        if (isEventHighlighted) {
          const currentlyHighlighted = updatedPast.filter(e => e.isHighlighted && e.id !== combinedId);
          if (currentlyHighlighted.length >= 5) {
            alert("A maximum of 5 highlighted events is allowed. Please remove another event from highlights first.");
            return;
          }
        }

        const oldEvent = pastEvents.find(e => e.id === combinedId) || {};
        const nextOrder = oldEvent.highlightOrder !== undefined 
          ? oldEvent.highlightOrder 
          : (pastEvents.filter(e => e.isHighlighted).length + 1);

        const newEvent = {
          id: combinedId,
          title: eventTitle,
          desc: eventDesc,
          date: eventDate,
          venue: eventVenue,
          tag: eventTag,
          highlights: eventHighlights,
          isHighlighted: isEventHighlighted,
          highlightOrder: nextOrder,
          highlightDescription: highlightDescription || eventDesc,
          highlightImage: highlightImage,
          highlightTheme: highlightTheme
        };
        updatedPast.push(newEvent);
      }

      const targetEv = (eventIsUpcoming ? updatedUpcoming : updatedPast).find(ev => ev.id === combinedId || ev._id === combinedId);
      if (targetEv) {
        const evPayload = {
          title: targetEv.title,
          desc: targetEv.desc,
          description: targetEv.desc,
          date: targetEv.date,
          time: targetEv.time,
          venue: targetEv.venue,
          location: targetEv.venue,
          tag: targetEv.tag,
          highlights: targetEv.highlights,
          link: targetEv.link,
          isUpcoming: Boolean(eventIsUpcoming),
          isHighlighted: targetEv.isHighlighted,
          highlightOrder: targetEv.highlightOrder,
          highlightDescription: targetEv.highlightDescription,
          highlightImage: targetEv.highlightImage,
          highlightTheme: targetEv.highlightTheme,
          isPublished: true
        };
        try {
          if (targetEv._id) {
            fetch(`${API}/events/${targetEv._id}`, { method: 'PUT', headers: apiHeaders, body: JSON.stringify(evPayload) }).catch(() => {});
          } else {
            const res = await fetch(`${API}/events`, { method: 'POST', headers: apiHeaders, body: JSON.stringify(evPayload) });
            if (res.ok) {
              const created = await res.json();
              if (created && created._id) targetEv._id = created._id;
            }
          }
        } catch (err) { console.warn('Event DB sync skipped:', err); }
      }

      setUpcomingEvents(updatedUpcoming);
      setPastEvents(updatedPast);
      localStorage.setItem('ieee_events_upcoming', JSON.stringify(updatedUpcoming));
      localStorage.setItem('ieee_events_past', JSON.stringify(updatedPast));

    } else if (modalType === 'achievement') {
      if (!achTitle.trim() || !achCategory.trim() || !achDesc.trim()) return;
      let updated = [];
      const achPayload = { title: achTitle, category: achCategory, desc: achDesc, iconType: achIconType };
      if (modalMode === 'add') {
        const newItem = {
          id: achievements.length > 0 ? Math.max(...achievements.map(i => Number(i.id) || 0)) + 1 : 1,
          ...achPayload
        };
        try {
          const res = await fetch(`${API}/achievements`, { method: 'POST', headers: apiHeaders, body: JSON.stringify(newItem) });
          if (res.ok) {
            const created = await res.json();
            if (created && created._id) newItem._id = created._id;
          }
        } catch (err) { console.warn('Achievement POST skipped:', err); }
        updated = [...achievements, newItem];
      } else {
        const existing = achievements.find(item => item.id === currentItemId || item._id === currentItemId);
        if (existing) {
          const updId = existing._id || existing.id;
          fetch(`${API}/achievements/${updId}`, { method: 'PUT', headers: apiHeaders, body: JSON.stringify(achPayload) }).catch(() => {});
        }
        updated = achievements.map(item =>
          (item.id === currentItemId || item._id === currentItemId)
            ? { ...item, ...achPayload }
            : item
        );
      }
      setAchievements(updated);
      localStorage.setItem('ieee_achievements', JSON.stringify(updated));

    } else if (modalType === 'society') {
      if (!societyName.trim()) return;
      let updated = [];
      if (modalMode === 'add') {
        const newItem = {
          id: societies.length > 0 ? Math.max(...societies.map(i => i.id)) + 1 : 1,
          name: societyName,
          faculty1: { name: fac1Name, position: fac1Position, phone: fac1Phone, image: fac1Image },
          faculty2: { name: fac2Name, position: fac2Position, phone: fac2Phone, image: fac2Image }
        };
        updated = [...societies, newItem];
      } else {
        updated = societies.map(item =>
          item.id === currentItemId
            ? {
                ...item,
                name: societyName,
                faculty1: { name: fac1Name, position: fac1Position, phone: fac1Phone, image: fac1Image },
                faculty2: { name: fac2Name, position: fac2Position, phone: fac2Phone, image: fac2Image }
              }
            : item
        );
      }
      setSocieties(updated);
      localStorage.setItem('ieee_execomm_societies_v3', JSON.stringify(updated));

    } else if (modalType === 'student') {
      if (!studentName.trim() || !studentDept.trim() || !studentYear.trim() || !studentIeeeNumber.trim() || !studentPosition.trim()) return;
      let updated = [];
      if (modalMode === 'add') {
        const newItem = {
          id: students.length > 0 ? Math.max(...students.map(i => i.id)) + 1 : 1,
          name: studentName,
          department: studentDept,
          yearOfStudy: studentYear,
          ieeeNumber: studentIeeeNumber,
          position: studentPosition,
          society: studentSociety,
          image: studentImage,
          email: studentEmail,
          phone: studentPhone,
          linkedin: studentLinkedin
        };
        updated = [...students, newItem];
      } else {
        updated = students.map(item =>
          item.id === currentItemId
            ? {
                ...item,
                name: studentName,
                department: studentDept,
                yearOfStudy: studentYear,
                ieeeNumber: studentIeeeNumber,
                position: studentPosition,
                society: studentSociety,
                image: studentImage,
                email: studentEmail,
                phone: studentPhone,
                linkedin: studentLinkedin
              }
            : item
        );
      }
      setStudents(updated);
      localStorage.setItem('ieee_execomm_students_v3', JSON.stringify(updated));

    } else if (modalType === 'committee') {
      if (!commName.trim() || !commDesc.trim() || !commLead.trim() || !commCoLead.trim()) return;
      let updated = [];
      if (modalMode === 'add') {
        const newItem = {
          id: committees.length > 0 ? Math.max(...committees.map(i => i.id)) + 1 : 1,
          name: commName,
          desc: commDesc,
          lead: commLead,
          coLead: commCoLead,
          teamCount: parseInt(commTeamCount) || 10
        };
        updated = [...committees, newItem];
      } else {
        updated = committees.map(item =>
          item.id === currentItemId
            ? { ...item, name: commName, desc: commDesc, lead: commLead, coLead: commCoLead, teamCount: parseInt(commTeamCount) || 10 }
            : item
        );
      }
      setCommittees(updated);
      localStorage.setItem('ieee_operational_committees', JSON.stringify(updated));

    } else if (modalType === 'researchpaper') {
      if (!paperTitle.trim() || !paperAuthors.trim() || !paperDesc.trim()) return;
      let updated = [];
      if (modalMode === 'add') {
        const newItem = {
          id: researchPapers.length > 0 ? Math.max(...researchPapers.map(i => i.id)) + 1 : 1,
          title: paperTitle,
          authors: paperAuthors,
          category: paperCategory,
          desc: paperDesc,
          year: paperYear,
          fileUrl: paperFile || `paper_${Date.now()}.pdf`
        };
        updated = [...researchPapers, newItem];
        
        // Increment papers count when a new paper is added
        const currentCount = parseInt(papersCount) || 0;
        const newCount = currentCount + 1;
        setPapersCount(newCount.toString());
        localStorage.setItem('ieee_papers_count', newCount.toString());
      } else {
        updated = researchPapers.map(item =>
          item.id === currentItemId
            ? { ...item, title: paperTitle, authors: paperAuthors, category: paperCategory, desc: paperDesc, year: paperYear, fileUrl: paperFile || item.fileUrl }
            : item
        );
      }
      const targetPaper = updated.find(p => p.id === (modalMode === 'add' ? updated[updated.length - 1]?.id : currentItemId));
      if (targetPaper) {
        const paperPayload = {
          title: targetPaper.title,
          authors: targetPaper.authors,
          category: targetPaper.category,
          abstract: targetPaper.desc,
          year: targetPaper.year,
          pdfUrl: targetPaper.fileUrl
        };
        try {
          if (modalMode !== 'add' && targetPaper._id) {
            fetch(`${API}/research/${targetPaper._id}`, { method: 'PUT', headers: apiHeaders, body: JSON.stringify(paperPayload) }).catch(() => {});
          } else {
            const res = await fetch(`${API}/research`, { method: 'POST', headers: apiHeaders, body: JSON.stringify(paperPayload) });
            if (res.ok) {
              const created = await res.json();
              if (created && created._id) targetPaper._id = created._id;
            }
          }
        } catch (err) { console.warn('Research DB sync skipped:', err); }
      }
      setResearchPapers(updated);
      localStorage.setItem('ieee_research_papers', JSON.stringify(updated));
    } else if (modalType === 'news') {
      if (!newsTitle.trim() || !newsSource.trim() || !newsDate.trim() || !newsSnippet.trim()) return;
      let updated = [];
      const newsPayload = {
        title: newsTitle,
        source: newsSource,
        date: newsDate,
        content: newsSnippet,
        snippet: newsSnippet,
        color: newsColor,
        image: newsCoverType === 'image' ? newsImage : null
      };
      if (modalMode === 'add') {
        const newItem = {
          id: newsItems.length > 0 ? Math.max(...newsItems.map(i => Number(i.id) || 0)) + 1 : 1,
          title: newsTitle,
          source: newsSource,
          date: newsDate,
          snippet: newsSnippet,
          color: newsColor,
          image: newsCoverType === 'image' ? newsImage : null
        };
        try {
          const res = await fetch(`${API}/announcements`, { method: 'POST', headers: apiHeaders, body: JSON.stringify(newsPayload) });
          if (res.ok) {
            const created = await res.json();
            if (created && created._id) newItem._id = created._id;
          }
        } catch (err) { console.warn('Announcement POST skipped:', err); }
        updated = [...newsItems, newItem];
      } else {
        const existing = newsItems.find(item => item.id === currentItemId || item._id === currentItemId);
        if (existing && existing._id) {
          fetch(`${API}/announcements/${existing._id}`, { method: 'PUT', headers: apiHeaders, body: JSON.stringify(newsPayload) }).catch(() => {});
        }
        updated = newsItems.map(item =>
          (item.id === currentItemId || item._id === currentItemId)
            ? { ...item, title: newsTitle, source: newsSource, date: newsDate, snippet: newsSnippet, color: newsColor, image: newsCoverType === 'image' ? newsImage : null }
            : item
        );
      }
      setNewsItems(updated);
      localStorage.setItem('ieee_news_items', JSON.stringify(updated));
    } else if (modalType === 'newsletter') {
      if (!newsletterTitle.trim()) {
        alert('Please enter a newsletter title');
        return;
      }
      const rawHighlights = newsletterHighlights
        .split('\n')
        .map(h => h.trim())
        .filter(Boolean);
      
      const payload = {
        title: newsletterTitle.trim(),
        society: newsletterSociety || 'KEC IEEE SB',
        volume: newsletterVolume.trim() || 'Volume 1 • Issue 1',
        date: newsletterDate.trim() || new Date().getFullYear().toString(),
        cover: newsletterCover.trim() || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=max',
        editorial: newsletterEditorial.trim(),
        highlights: rawHighlights.length > 0 ? rawHighlights : ['Technical contributions under IEEE Madras Section'],
        pages: parseInt(newsletterPages) || 20,
        editor: newsletterEditor.trim() || 'Student Branch Editorial Board',
        fileUrl: newsletterFileUrl.trim(),
        isActive: true
      };

      let updated = [];
      if (modalMode === 'add') {
        const newItem = {
          id: Date.now(),
          ...payload
        };
        updated = [newItem, ...newslettersList];
        setNewslettersList(updated);
        localStorage.setItem('ieee_newsletters_v1', JSON.stringify(updated));

        try {
          fetch(`${API}/newsletters`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          }).then(res => res.json()).then(saved => {
            if (saved && (saved._id || saved.id)) {
              setNewslettersList(prev => prev.map(item => item.id === newItem.id ? { ...item, ...saved, id: saved._id || saved.id } : item));
            }
          }).catch(() => {});
        } catch (e) {}
      } else {
        updated = newslettersList.map(item => {
          if (item.id === currentItemId || item._id === currentItemId) {
            return { ...item, ...payload };
          }
          return item;
        });
        setNewslettersList(updated);
        localStorage.setItem('ieee_newsletters_v1', JSON.stringify(updated));

        try {
          fetch(`${API}/newsletters/${currentItemId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          }).catch(() => {});
        } catch (e) {}
      }
    }

    setIsModalOpen(false);
  };

  const startInlineEditSociety = (item) => {
    setSocietyName(item.name || '');
    setFac1Name(item.faculty1?.name || '');
    setFac1Position(item.faculty1?.position || '');
    setFac1Phone(item.faculty1?.phone || '');
    setFac1Image(item.faculty1?.image || '');
    setFac2Name(item.faculty2?.name || '');
    setFac2Position(item.faculty2?.position || '');
    setFac2Phone(item.faculty2?.phone || '');
    setFac2Image(item.faculty2?.image || '');
    setEditingSocietyId(item.id);
  };

  const saveInlineSociety = (id) => {
    if (!societyName.trim()) return;
    const updated = societies.map(item =>
      item.id === id
        ? {
            ...item,
            name: societyName,
            faculty1: { name: fac1Name, position: fac1Position, phone: fac1Phone, image: fac1Image },
            faculty2: { name: fac2Name, position: fac2Position, phone: fac2Phone, image: fac2Image }
          }
        : item
    );
    setSocieties(updated);
    localStorage.setItem('ieee_execomm_societies_v3', JSON.stringify(updated));
    setEditingSocietyId(null);
  };

  const startInlineEditFaculty = (fac) => {
    setFacultyName(fac.name || '');
    setFacultyPosition(fac.position || '');
    setFacultyPhone(fac.phone || '');
    setFacultyEmail(fac.email || '');
    setFacultyLinkedin(fac.linkedin || '');
    setFacultyImage(fac.image || '');
    setEditingFacultyId(fac.id);
  };

  const saveInlineFaculty = (id) => {
    const [socId, facNum] = id.split('_').map(Number);
    const updated = societies.map(item => {
      if (item.id === socId) {
        const updatedFaculty = {
          name: facultyName,
          position: facultyPosition,
          phone: facultyPhone,
          email: facultyEmail,
          linkedin: facultyLinkedin,
          image: facultyImage
        };
        return {
          ...item,
          [facNum === 1 ? 'faculty1' : 'faculty2']: updatedFaculty
        };
      }
      return item;
    });
    setSocieties(updated);
    localStorage.setItem('ieee_execomm_societies_v3', JSON.stringify(updated));
    setEditingFacultyId(null);
  };

  const deleteFaculty = (id) => {
    if (!window.confirm("Are you sure you want to clear/delete this faculty advisor's details?")) return;
    const [socId, facNum] = id.split('_').map(Number);
    const updated = societies.map(item => {
      if (item.id === socId) {
        const emptyFaculty = { name: '', position: '', phone: '', email: '', linkedin: '', image: '' };
        return {
          ...item,
          [facNum === 1 ? 'faculty1' : 'faculty2']: emptyFaculty
        };
      }
      return item;
    });
    setSocieties(updated);
    localStorage.setItem('ieee_execomm_societies_v3', JSON.stringify(updated));
  };

  const startInlineEditStudent = (item) => {
    setStudentName(item.name || '');
    setStudentDept(item.department || '');
    setStudentYear(item.yearOfStudy || '');
    setStudentIeeeNumber(item.ieeeNumber || '');
    setStudentPosition(item.position || '');
    setStudentSociety(item.society || 'IEEE KEC SB');
    setStudentImage(item.image || '');
    setStudentEmail(item.email || '');
    setStudentPhone(item.phone || '');
    setStudentLinkedin(item.linkedin || '');
    setEditingStudentId(item.id);
  };

  const saveInlineStudent = (id) => {
    if (!studentName.trim() || !studentDept.trim() || !studentYear.trim() || !studentIeeeNumber.trim() || !studentPosition.trim()) return;
    const updated = students.map(item =>
      item.id === id
        ? {
            ...item,
            name: studentName,
            department: studentDept,
            yearOfStudy: studentYear,
            ieeeNumber: studentIeeeNumber,
            position: studentPosition,
            society: studentSociety,
            image: studentImage,
            email: studentEmail,
            phone: studentPhone,
            linkedin: studentLinkedin
          }
        : item
    );
    setStudents(updated);
    localStorage.setItem('ieee_execomm_students_v3', JSON.stringify(updated));
    setEditingStudentId(null);
  };

  const startInlineEditGallery = (item) => {
    setFormTitle(item.title);
    setFormCat(item.cat);
    setFormText(item.text);
    setFormImages(item.images || []);
    setEditingGalleryId(item.id);
  };

  const saveInlineGallery = (id) => {
    if (!formTitle.trim() || !formText.trim()) return;
    const updated = galleryItems.map(item =>
      item.id === id
        ? { ...item, title: formTitle, cat: formCat, text: formText, images: formImages }
        : item
    );
    setGalleryItems(updated);
    localStorage.setItem('ieee_gallery_items', JSON.stringify(updated));
    setEditingGalleryId(null);
  };

  const startInlineEditEvent = (item, isUpcoming) => {
    setEventTitle(item.title);
    setEventDesc(item.desc);
    setEventDate(item.date);
    setEventTime(item.time || '');
    setEventVenue(item.venue);
    setEventTag(item.tag);
    setEventIsUpcoming(isUpcoming);
    setEventLink(item.link || '');
    setEventHighlights(item.highlights || '');
    setEditingEventId(item.id);
  };

  const saveInlineEvent = (id) => {
    if (!eventTitle.trim() || !eventDesc.trim() || !eventDate.trim() || !eventVenue.trim()) return;
    if (eventIsUpcoming) {
      const updated = upcomingEvents.map(item =>
        item.id === id
          ? {
              ...item,
              title: eventTitle,
              desc: eventDesc,
              date: eventDate,
              time: eventTime,
              venue: eventVenue,
              tag: eventTag,
              link: eventLink
            }
          : item
      );
      setUpcomingEvents(updated);
      localStorage.setItem('ieee_events_upcoming', JSON.stringify(updated));
    } else {
      const updated = pastEvents.map(item =>
        item.id === id
          ? {
              ...item,
              title: eventTitle,
              desc: eventDesc,
              date: eventDate,
              time: eventTime,
              venue: eventVenue,
              tag: eventTag,
              highlights: eventHighlights
            }
          : item
      );
      setPastEvents(updated);
      localStorage.setItem('ieee_events_past', JSON.stringify(updated));
    }
    setEditingEventId(null);
  };

  const startInlineEditAchievement = (item) => {
    setAchTitle(item.title);
    setAchCategory(item.category);
    setAchDesc(item.desc);
    setAchIconType(item.iconType);
    setEditingAchievementId(item.id);
  };

  const saveInlineAchievement = (id) => {
    if (!achTitle.trim() || !achDesc.trim()) return;
    const updated = achievements.map(item =>
      item.id === id
        ? { ...item, title: achTitle, category: achCategory, desc: achDesc, iconType: achIconType }
        : item
    );
    setAchievements(updated);
    localStorage.setItem('ieee_achievements', JSON.stringify(updated));
    setEditingAchievementId(null);
  };

  const startInlineEditCommittee = (item) => {
    setCommName(item.name);
    setCommDesc(item.desc);
    setCommLead(item.lead);
    setCommCoLead(item.coLead);
    setCommTeamCount(item.teamCount);
    setEditingCommitteeId(item.id);
  };

  const saveInlineCommittee = (id) => {
    if (!commName.trim() || !commDesc.trim() || !commLead.trim()) return;
    const updated = committees.map(item =>
      item.id === id
        ? { ...item, name: commName, desc: commDesc, lead: commLead, coLead: commCoLead, teamCount: commTeamCount }
        : item
    );
    setCommittees(updated);
    localStorage.setItem('ieee_operational_committees', JSON.stringify(updated));
    setEditingCommitteeId(null);
  };

  const startInlineEditNews = (item) => {
    setNewsTitle(item.title);
    setNewsSource(item.source);
    setNewsDate(item.date);
    setNewsSnippet(item.snippet);
    setNewsColor(item.color || '#f59e0b');
    setNewsImage(item.image || null);
    setNewsCoverType(item.image ? 'image' : 'color');
    setNewsCat(item.cat || 'News');
    setEditingNewsId(item.id);
  };

  const saveInlineNews = (id) => {
    if (!newsTitle.trim() || !newsSnippet.trim() || !newsSource.trim()) return;
    const updated = newsItems.map(item =>
      item.id === id
        ? {
            ...item,
            title: newsTitle,
            source: newsSource,
            date: newsDate,
            snippet: newsSnippet,
            color: newsColor,
            image: newsCoverType === 'image' ? newsImage : null,
            cat: newsCat
          }
        : item
    );
    setNewsItems(updated);
    localStorage.setItem('ieee_news_items', JSON.stringify(updated));
    setEditingNewsId(null);
  };

  const startInlineEditResearchPaper = (item) => {
    setPaperTitle(item.title);
    setPaperAuthors(item.authors);
    setPaperDesc(item.desc);
    setPaperCategory(item.category);
    setPaperYear(item.year);
    setPaperFile(item.fileUrl || '');
    setEditingResearchPaperId(item.id);
  };

  const saveInlineResearchPaper = (id) => {
    if (!paperTitle.trim() || !paperAuthors.trim() || !paperDesc.trim()) return;
    const updated = researchPapers.map(item =>
      item.id === id
        ? { ...item, title: paperTitle, authors: paperAuthors, desc: paperDesc, category: paperCategory, year: paperYear, fileUrl: paperFile }
        : item
    );
    setResearchPapers(updated);
    localStorage.setItem('ieee_research_papers', JSON.stringify(updated));
    setEditingResearchPaperId(null);
  };

  // Helper functions for Impact Stats
  const startInlineEditImpact = (item) => {
    setImpactValueInput(item.value || '');
    setImpactLabelInput(item.label || '');
    setEditingImpactId(item.id);
  };

  const saveInlineImpact = (id) => {
    if (!impactValueInput.trim() || !impactLabelInput.trim()) return;
    const updated = impactStats.map(item =>
      item.id === id
        ? { ...item, value: impactValueInput, label: impactLabelInput }
        : item
    );
    setImpactStats(updated);
    localStorage.setItem('ieee_impact_stats', JSON.stringify(updated));
    setEditingImpactId(null);
  };

  const handleDeleteImpact = (id) => {
    if (!window.confirm("Are you sure you want to delete this statistic?")) return;
    const updated = impactStats.filter(item => item.id !== id);
    setImpactStats(updated);
    localStorage.setItem('ieee_impact_stats', JSON.stringify(updated));
  };

  const handleAddImpact = (e) => {
    e.preventDefault();
    if (!newImpactValue.trim() || !newImpactLabel.trim()) return;
    const newItem = {
      id: impactStats.length > 0 ? Math.max(...impactStats.map(i => i.id)) + 1 : 1,
      value: newImpactValue.trim(),
      label: newImpactLabel.trim()
    };
    const updated = [...impactStats, newItem];
    setImpactStats(updated);
    localStorage.setItem('ieee_impact_stats', JSON.stringify(updated));
    setNewImpactValue('');
    setNewImpactLabel('');
  };

  const handleMoveImpactUp = (index) => {
    if (index === 0) return;
    const updated = [...impactStats];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    setImpactStats(updated);
    localStorage.setItem('ieee_impact_stats', JSON.stringify(updated));
  };

  const handleMoveImpactDown = (index) => {
    if (index === impactStats.length - 1) return;
    const updated = [...impactStats];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    setImpactStats(updated);
    localStorage.setItem('ieee_impact_stats', JSON.stringify(updated));
  };

  // Helper functions for Testimonials
  const startInlineEditTestimonial = (item) => {
    setTestimonialTextInput(item.text || '');
    setTestimonialAuthorInput(item.author || '');
    setTestimonialRoleInput(item.role || '');
    setEditingTestimonialId(item.id);
  };

  const saveInlineTestimonial = (id) => {
    if (!testimonialTextInput.trim() || !testimonialAuthorInput.trim() || !testimonialRoleInput.trim()) return;
    const updated = testimonials.map(item =>
      item.id === id
        ? { ...item, text: testimonialTextInput, author: testimonialAuthorInput, role: testimonialRoleInput }
        : item
    );
    setTestimonials(updated);
    localStorage.setItem('ieee_testimonials', JSON.stringify(updated));
    setEditingTestimonialId(null);
  };

  const handleDeleteTestimonial = (id) => {
    if (!window.confirm("Are you sure you want to delete this testimonial?")) return;
    const updated = testimonials.filter(item => item.id !== id);
    setTestimonials(updated);
    localStorage.setItem('ieee_testimonials', JSON.stringify(updated));
  };

  const handleAddTestimonial = (e) => {
    e.preventDefault();
    if (!newTestimonialText.trim() || !newTestimonialAuthor.trim() || !newTestimonialRole.trim()) return;
    const newItem = {
      id: testimonials.length > 0 ? Math.max(...testimonials.map(i => i.id)) + 1 : 1,
      text: newTestimonialText.trim(),
      author: newTestimonialAuthor.trim(),
      role: newTestimonialRole.trim()
    };
    const updated = [...testimonials, newItem];
    setTestimonials(updated);
    localStorage.setItem('ieee_testimonials', JSON.stringify(updated));
    setNewTestimonialText('');
    setNewTestimonialAuthor('');
    setNewTestimonialRole('');
  };

  // Helper functions for Documents Repository
  const getFolderId = (url) => {
    if (!url) return null;
    const match = url.match(/folders\/([a-zA-Z0-9_-]+)/) || url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    return match ? match[1] : null;
  };

  const handleSaveDriveUrl = (e) => {
    e.preventDefault();
    if (!driveFolderUrl.trim()) return;
    localStorage.setItem('ieee_drive_folder_url', driveFolderUrl.trim());
    setSyncMessage('Drive folder link saved successfully!');
    setTimeout(() => setSyncMessage(''), 3000);
  };

  const handleValidateLink = () => {
    setValidationMessage('');
    setIsLinkValid(null);
    
    const folderId = getFolderId(driveFolderUrl);
    if (folderId) {
      setIsLinkValid(true);
      setValidationMessage(`Success: Google Drive folder link is valid (Folder ID: ${folderId}).`);
    } else {
      setIsLinkValid(false);
      setValidationMessage('Error: Invalid Google Drive folder link. Must be in the format: https://drive.google.com/drive/folders/FOLDER_ID');
    }
  };



  const generateMockFiles = (folderId) => {
    return [
      {
        id: `doc_1_${folderId}`,
        name: `Synced_Document_1_${folderId}.docx`,
        title: `Synced Document 1 (${folderId})`,
        mimeType: WORD_MIME,
        size: '1.5 MB',
        uploadDate: new Date().toISOString().split('T')[0],
        category: 'Others',
        description: `Synced from folder ${folderId}`,
        isVisible: true,
        isFeatured: false,
        featuredOrder: 99
      },
      {
        id: `doc_2_${folderId}`,
        name: `Resource_Guide_${folderId}.docx`,
        title: `Resource Guide (${folderId})`,
        mimeType: WORD_MIME,
        size: '2.1 MB',
        uploadDate: new Date().toISOString().split('T')[0],
        category: 'Membership Documents',
        description: `Synced guide for folder ${folderId}`,
        isVisible: true,
        isFeatured: false,
        featuredOrder: 99
      },
      {
        id: `doc_3_${folderId}`,
        name: `Event_Template_${folderId}.docx`,
        title: `Event Template (${folderId})`,
        mimeType: WORD_MIME,
        size: '800 KB',
        uploadDate: new Date().toISOString().split('T')[0],
        category: 'Event Resources',
        description: `Event template from folder ${folderId}`,
        isVisible: true,
        isFeatured: false,
        featuredOrder: 99
      }
    ];
  };

  const handleSyncDocuments = () => {
    setIsSyncing(true);
    setSyncMessage('');
    
    setTimeout(() => {
      const folderId = getFolderId(driveFolderUrl);
      if (!folderId) {
        setSyncMessage('Error: Invalid Google Drive folder link. Please validate link.');
        setIsSyncing(false);
        return;
      }
      
      let sourceFiles = [];
      if (folderId === '1mdrfLwOWprcKEB5PbK6BhWgv1MrrSE-m') {
        sourceFiles = defaultSyncFiles;
      } else {
        sourceFiles = generateMockFiles(folderId);
      }
      
      // Load current documents from localStorage
      const currentDocs = JSON.parse(localStorage.getItem('ieee_documents') || '[]');
      
      // Merge logic: preserve category, description, isVisible, isFeatured, featuredOrder if file exists
      const updatedDocs = sourceFiles.map(syncedFile => {
        const existing = currentDocs.find(d => d.id === syncedFile.id);
        if (existing) {
          return {
            ...syncedFile,
            category: existing.category !== undefined ? existing.category : syncedFile.category,
            description: existing.description !== undefined ? existing.description : syncedFile.description,
            isVisible: existing.isVisible !== undefined ? existing.isVisible : syncedFile.isVisible,
            isFeatured: existing.isFeatured !== undefined ? existing.isFeatured : syncedFile.isFeatured,
            featuredOrder: existing.featuredOrder !== undefined ? existing.featuredOrder : syncedFile.featuredOrder,
            title: existing.title !== undefined ? existing.title : syncedFile.title,
            is_confidential: existing.is_confidential !== undefined ? existing.is_confidential : syncedFile.is_confidential
          };
        }
        return syncedFile;
      });
      
      setDocuments(updatedDocs);
      localStorage.setItem('ieee_documents', JSON.stringify(updatedDocs));
      setIsSyncing(false);
      setSyncMessage(`Successfully synchronized ${updatedDocs.length} documents from Google Drive!`);
    }, 1200);
  };

  const startInlineEditDoc = (doc) => {
    setDocTitleInput(doc.title || '');
    setDocCategoryInput(doc.category || 'Others');
    setDocDescInput(doc.description || '');
    setDocConfidentialInput(doc.is_confidential || false);
    setEditingDocId(doc.id);
  };

  const saveInlineDoc = (id) => {
    if (!docTitleInput.trim()) return;
    const updated = documents.map(d => 
      d.id === id 
        ? { ...d, title: docTitleInput.trim(), category: docCategoryInput, description: docDescInput.trim(), is_confidential: docConfidentialInput } 
        : d
    );
    setDocuments(updated);
    localStorage.setItem('ieee_documents', JSON.stringify(updated));
    setEditingDocId(null);
  };

  const toggleDocVisibility = (id) => {
    const updated = documents.map(d => 
      d.id === id ? { ...d, isVisible: !d.isVisible } : d
    );
    setDocuments(updated);
    localStorage.setItem('ieee_documents', JSON.stringify(updated));
  };

  const toggleDocFeatured = (id) => {
    const updated = documents.map(d => {
      if (d.id === id) {
        const isFeaturedNow = !d.isFeatured;
        let order = d.featuredOrder;
        if (isFeaturedNow) {
          const featured = documents.filter(x => x.isFeatured);
          const maxOrder = featured.length > 0 ? Math.max(...featured.map(x => x.featuredOrder || 0)) : 0;
          order = maxOrder + 1;
        }
        return { ...d, isFeatured: isFeaturedNow, featuredOrder: order };
      }
      return d;
    });
    setDocuments(updated);
    localStorage.setItem('ieee_documents', JSON.stringify(updated));
  };

  const moveDocFeatured = (id, direction) => {
    const featured = documents.filter(d => d.isFeatured).sort((a, b) => a.featuredOrder - b.featuredOrder);
    const index = featured.findIndex(d => d.id === id);
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= featured.length) return;
    
    // Swap orders
    const temp = featured[index].featuredOrder;
    featured[index].featuredOrder = featured[newIndex].featuredOrder;
    featured[newIndex].featuredOrder = temp;
    
    const updated = documents.map(d => {
      const match = featured.find(f => f.id === d.id);
      return match ? { ...d, featuredOrder: match.featuredOrder } : d;
    });
    
    setDocuments(updated);
    localStorage.setItem('ieee_documents', JSON.stringify(updated));
  };

  const toggleAllConfidentialDocs = (makeConfidential) => {
    if (documents.length === 0) {
      alert("No documents in the repository. Connect a Google Drive folder and click 'Sync Documents' to populate first.");
      return;
    }
    const updated = documents.map(d => ({ ...d, is_confidential: makeConfidential }));
    setDocuments(updated);
    localStorage.setItem('ieee_documents', JSON.stringify(updated));
    setSyncMessage(`Successfully marked all ${updated.length} documents as ${makeConfidential ? 'confidential' : 'not confidential'}!`);
    setTimeout(() => setSyncMessage(''), 4000);
  };

  // Helper functions for Media Videos
  const handleAddVideo = (e) => {
    e.preventDefault();
    if (!newVideoTitle.trim() || !newVideoUrl.trim() || !newVideoDesc.trim()) return;
    const newItem = {
      title: newVideoTitle.trim(),
      url: newVideoUrl.trim(),
      desc: newVideoDesc.trim()
    };
    const updated = [...mediaVideos, newItem];
    setMediaVideos(updated);
    localStorage.setItem('ieee_media_videos_v2', JSON.stringify(updated));
    setNewVideoTitle('');
    setNewVideoUrl('');
    setNewVideoDesc('');
  };

  const startInlineEditVideo = (index, item) => {
    setVideoTitleInput(item.title || '');
    setVideoUrlInput(item.url || '');
    setVideoDescInput(item.desc || '');
    setEditingVideoIndex(index);
  };

  const saveInlineVideo = (index) => {
    if (!videoTitleInput.trim() || !videoUrlInput.trim() || !videoDescInput.trim()) return;
    const updated = mediaVideos.map((item, idx) =>
      idx === index
        ? { ...item, title: videoTitleInput.trim(), url: videoUrlInput.trim(), desc: videoDescInput.trim() }
        : item
    );
    setMediaVideos(updated);
    localStorage.setItem('ieee_media_videos_v2', JSON.stringify(updated));
    setEditingVideoIndex(null);
  };

  const handleDeleteVideo = (index) => {
    if (!window.confirm("Are you sure you want to delete this video highlight?")) return;
    const updated = mediaVideos.filter((_, idx) => idx !== index);
    setMediaVideos(updated);
    localStorage.setItem('ieee_media_videos_v2', JSON.stringify(updated));
  };


  if (!isLoggedIn) {
    return (
      <div style={{
        minHeight: '85vh',
        background: 'radial-gradient(circle at 10% 20%, rgba(var(--secondary-rgb), 0.08) 0%, transparent 40%), radial-gradient(circle at 90% 80%, rgba(6, 182, 212, 0.08) 0%, transparent 40%), var(--bg-light)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 20px',
        fontFamily: 'var(--font-sans)'
      }}>
        <div className="card animate-fade-in" style={{
          maxWidth: '440px',
          width: '100%',
          padding: '40px 36px',
          boxShadow: 'var(--shadow-premium)',
          backgroundColor: 'var(--bg-card)',
          backdropFilter: 'blur(20px)',
          borderRadius: '24px',
          border: '1px solid var(--border-subtle)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Subtle glow border effect inside */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: 'var(--gradient-cyber)'
          }} />

          {/* Navigation Toggle for Login/Register */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            gap: '20px', 
            marginBottom: '32px', 
            borderBottom: '1px solid var(--border-subtle)', 
            paddingBottom: '12px' 
          }}>
            <button
              onClick={() => {
                setIsRegistering(false);
                setLoginError('');
                setRegError('');
                setRegSuccess('');
              }}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '15px',
                fontWeight: '700',
                color: !isRegistering ? 'var(--secondary)' : 'var(--text-muted)',
                cursor: 'pointer',
                borderBottom: !isRegistering ? '3px solid var(--secondary)' : '3px solid transparent',
                paddingBottom: '9px',
                transition: 'all 0.2s ease'
              }}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setIsRegistering(true);
                setLoginError('');
                setRegError('');
                setRegSuccess('');
              }}
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '15px',
                fontWeight: '700',
                color: isRegistering ? 'var(--secondary)' : 'var(--text-muted)',
                cursor: 'pointer',
                borderBottom: isRegistering ? '3px solid var(--secondary)' : '3px solid transparent',
                paddingBottom: '9px',
                transition: 'all 0.2s ease'
              }}
            >
              Register
            </button>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'var(--gradient-cyber)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              boxShadow: 'var(--shadow-glow-cyan)'
            }}>
              <Lock size={26} />
            </div>
            <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px', letterSpacing: '-0.5px' }}>
              {isRegistering ? 'Register Admin' : 'Admin Login'}
            </h2>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
              {isRegistering ? 'Create a new admin credential' : 'Authorize to manage branch portal database'}
            </p>
          </div>

          {/* Error & Success Messages */}
          {!isRegistering && loginError && (
            <div style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              color: '#dc2626',
              borderRadius: '10px',
              fontSize: '13.5px',
              fontWeight: '600',
              marginBottom: '20px',
              border: '1px solid rgba(220, 38, 38, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <AlertCircle size={16} /> {loginError}
            </div>
          )}

          {isRegistering && regError && (
            <div style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              color: '#dc2626',
              borderRadius: '10px',
              fontSize: '13.5px',
              fontWeight: '600',
              marginBottom: '20px',
              border: '1px solid rgba(220, 38, 38, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <AlertCircle size={16} /> {regError}
            </div>
          )}

          {isRegistering && regSuccess && (
            <div style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(21, 128, 61, 0.08)',
              color: '#15803d',
              borderRadius: '10px',
              fontSize: '13.5px',
              fontWeight: '600',
              marginBottom: '20px',
              border: '1px solid rgba(21, 128, 61, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Check size={16} /> {regSuccess}
            </div>
          )}

          {/* Conditional Form Render */}
          {!isRegistering ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'var(--primary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.75px' }}>Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@kongu.edu"
                  className="admin-input"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: 'rgba(255, 255, 255, 0.6)',
                    color: 'var(--text-dark)'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'var(--primary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.75px' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="admin-input"
                    style={{
                      width: '100%',
                      padding: '12px 44px 12px 16px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: 'rgba(255, 255, 255, 0.6)',
                      color: 'var(--text-dark)'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '4px'
                    }}
                    title={showLoginPassword ? "Hide password" : "Show password"}
                  >
                    {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                style={{
                  background: 'var(--gradient-cyber)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  marginTop: '10px',
                  boxShadow: 'var(--shadow-md)'
                }}
                className="admin-login-btn"
              >
                Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'var(--primary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.75px' }}>Email Address</label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="e.g. name@kongu.edu"
                  className="admin-input"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '14px',
                    outline: 'none',
                    backgroundColor: 'rgba(255, 255, 255, 0.6)',
                    color: 'var(--text-dark)'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'var(--primary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.75px' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showRegPassword ? "text" : "password"}
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="admin-input"
                    style={{
                      width: '100%',
                      padding: '12px 44px 12px 16px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: 'rgba(255, 255, 255, 0.6)',
                      color: 'var(--text-dark)'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '4px'
                    }}
                    title={showRegPassword ? "Hide password" : "Show password"}
                  >
                    {showRegPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'var(--primary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.75px' }}>Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showRegConfirmPassword ? "text" : "password"}
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="admin-input"
                    style={{
                      width: '100%',
                      padding: '12px 44px 12px 16px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '14px',
                      outline: 'none',
                      backgroundColor: 'rgba(255, 255, 255, 0.6)',
                      color: 'var(--text-dark)'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '4px'
                    }}
                    title={showRegConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showRegConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                style={{
                  background: 'var(--gradient-cyber)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '14px',
                  fontSize: '14px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  marginTop: '10px',
                  boxShadow: 'var(--shadow-md)'
                }}
                className="admin-login-btn"
              >
                Register Admin
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const toggleHighlightStatus = (item) => {
    let updated = [];
    if (item.isHighlighted) {
      // Remove from highlights
      updated = pastEvents.map(evt => {
        if (evt.id === item.id) {
          return { ...evt, isHighlighted: false, highlightOrder: undefined };
        }
        return evt;
      });
      // Recalculate orders for remaining highlighted events
      const highlighted = updated.filter(e => e.isHighlighted).sort((a, b) => a.highlightOrder - b.highlightOrder);
      highlighted.forEach((e, idx) => {
        e.highlightOrder = idx + 1;
      });
    } else {
      // Add to highlights
      const currentCount = pastEvents.filter(e => e.isHighlighted).length;
      if (currentCount >= 5) {
        alert("A maximum of 5 highlighted events is allowed. Please remove another event from highlights first.");
        return;
      }
      updated = pastEvents.map(evt => {
        if (evt.id === item.id) {
          return {
            ...evt,
            isHighlighted: true,
            highlightOrder: currentCount + 1,
            highlightDescription: evt.highlightDescription || evt.desc || '',
            highlightTheme: evt.highlightTheme || 'Purple',
            highlightImage: evt.highlightImage || null
          };
        }
        return evt;
      });
    }
    setPastEvents(updated);
    localStorage.setItem('ieee_events_past', JSON.stringify(updated));
  };

  const moveHighlightItemManual = (index, direction) => {
    const highlighted = pastEvents.filter(e => e.isHighlighted).sort((a, b) => a.highlightOrder - b.highlightOrder);
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= highlighted.length) return;
    
    // Swap orders
    const temp = highlighted[index].highlightOrder;
    highlighted[index].highlightOrder = highlighted[newIndex].highlightOrder;
    highlighted[newIndex].highlightOrder = temp;
    
    // Update pastEvents list
    const updated = pastEvents.map(evt => {
      const hlMatch = highlighted.find(h => h.id === evt.id);
      if (hlMatch) {
        return { ...evt, highlightOrder: hlMatch.highlightOrder };
      }
      return evt;
    });
    
    setPastEvents(updated);
    localStorage.setItem('ieee_events_past', JSON.stringify(updated));
  };

  const saveHighlightDetails = (id, desc, theme, img) => {
    const updated = pastEvents.map(evt => {
      if (evt.id === id) {
        return {
          ...evt,
          highlightDescription: desc,
          highlightTheme: theme,
          highlightImage: img
        };
      }
      return evt;
    });
    setPastEvents(updated);
    localStorage.setItem('ieee_events_past', JSON.stringify(updated));
    setEditingHighlightEventId(null);
  };

  const handleDragStartHighlight = (e, index) => {
    e.dataTransfer.setData('text/plain', index);
    setDraggedIndex(index);
  };

  const handleDragOverHighlight = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    
    const highlighted = pastEvents.filter(evt => evt.isHighlighted).sort((a, b) => a.highlightOrder - b.highlightOrder);
    const draggedItem = highlighted[draggedIndex];
    
    // Reorder
    const temp = [...highlighted];
    temp.splice(draggedIndex, 1);
    temp.splice(index, 0, draggedItem);
    
    // Update indices
    temp.forEach((item, idx) => {
      item.highlightOrder = idx + 1;
    });
    
    setDraggedIndex(index);
    
    // Merge back
    const updated = pastEvents.map(evt => {
      const hlMatch = temp.find(h => h.id === evt.id);
      if (hlMatch) {
        return { ...evt, highlightOrder: hlMatch.highlightOrder };
      }
      return evt;
    });
    
    setPastEvents(updated);
    localStorage.setItem('ieee_events_past', JSON.stringify(updated));
  };

  const handleDragEndHighlight = () => {
    setDraggedIndex(null);
  };

  // Dynamic category tree and tab definitions
  const categoriesList = [
    {
      id: 'config',
      label: 'Site & Stats',
      icon: <BarChart3 size={16} />,
      items: [
        { id: 'stats', label: 'Site Overview', icon: <Settings size={14} /> },
        { id: 'site_chrome', label: 'Header, Footer & Branding', icon: <Globe size={14} /> },
        { id: 'impact_stats', label: 'Impact Numbers', icon: <BarChart3 size={14} /> },
        { id: 'contact_page', label: 'Contact & FAQ Page', icon: <MessageSquare size={14} /> },
        { id: 'all_settings', label: 'All Settings (Raw CRUD)', icon: <Sliders size={14} /> }
      ]
    },
    {
      id: 'roster',
      label: 'Rosters',
      icon: <Users size={16} />,
      items: [
        { id: 'execomm', label: 'Execomm SB Leaders', icon: <Users size={14} /> },
        { id: 'branches', label: 'ExeComm Branches', icon: <Layers size={14} /> },
        { id: 'committees', label: 'Committees', icon: <Target size={14} /> }
      ]
    },
    {
      id: 'events_media',
      label: 'Events & Media',
      icon: <Calendar size={16} />,
      items: [
        { id: 'pictures_hub', label: 'All Website Pictures', icon: <ImageIcon size={14} /> },
        { id: 'events', label: 'Events List', icon: <Calendar size={14} /> },
        { id: 'highlighted_events', label: 'Highlighted Events', icon: <Flame size={14} /> },
        { id: 'gallery', label: 'Photo Gallery', icon: <ImageIcon size={14} /> },
        { id: 'achievements', label: 'Achievements', icon: <Award size={14} /> },
        { id: 'newsletters', label: 'Newsletters & Bulletins', icon: <BookOpen size={14} /> }
      ]
    },
    {
      id: 'pages',
      label: 'Pages Content',
      icon: <Compass size={16} />,
      items: [
        { id: 'about_kec_sb', label: 'About KEC SB Page', icon: <Compass size={14} /> },
        { id: 'testimonials', label: 'Testimonials', icon: <MessageSquare size={14} /> }
      ]
    },
    {
      id: 'resources',
      label: 'Resources & Forms',
      icon: <Folder size={16} />,
      items: [
        { id: 'news', label: 'News Clippings', icon: <FileText size={14} /> },
        { id: 'researchpapers', label: 'Research Papers & Projects', icon: <FileText size={14} /> },
        { id: 'documents', label: 'Documents Repository', icon: <FileText size={14} /> },
        { id: 'request_forms', label: 'Request Forms', icon: <LinkIcon size={14} /> },
        { id: 'db_inbox', label: 'Database Inbox & Leads', icon: <Database size={14} /> }
      ]
    }
  ];

  const currentCategory = categoriesList.find(c => c.items.some(i => i.id === activeTab)) || categoriesList[0];
  const currentTabItem = currentCategory.items.find(i => i.id === activeTab) || { label: 'Site Overview' };

  return (
    <div className="admin-shell">
      {/* LEFT SIDEBAR */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'collapsed'}`}>
        <div className="admin-sidebar-header">
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', width: '100%', padding: '2px' }} title="IEEE KEC SB">
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              overflow: 'hidden',
              padding: '2px',
              background: 'rgba(255, 255, 255, 0.92)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <img 
                src={resolveAsset('/assets/kec_ieee_emblem.jpg')} 
                alt="IEEE KEC SB" 
                onError={(e) => { 
                  e.target.onerror = null; 
                  e.target.src = resolveAsset('/assets/ieee_kec_logo.svg'); 
                }}
                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', transform: 'scale(1.06)', display: 'block' }} 
              />
            </div>
            <span style={{ color: '#ffffff', fontWeight: 800, fontSize: '16.5px', letterSpacing: '0.4px', whiteSpace: 'nowrap' }}>
              IEEE KEC SB
            </span>
          </Link>
        </div>

        <div className="admin-sidebar-search-wrap">
          <input
            type="text"
            className="admin-sidebar-search"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder="Filter sections, pictures..."
            aria-label="Filter admin sections"
          />
        </div>

        <div className="admin-sidebar-body">
          <button 
            type="button" 
            className="admin-nav-home-btn"
            onClick={() => setActiveTab('stats')}
          >
            <HomeIcon size={16} style={{ color: '#38bdf8' }} />
            <span>Website Studio Home</span>
          </button>

          <button
            type="button"
            className={`admin-nav-subitem ${activeTab === 'pictures_hub' ? 'active' : ''}`}
            style={{ marginBottom: '8px', padding: '9px 12px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.2)' }}
            onClick={() => setActiveTab('pictures_hub')}
          >
            <ImageIcon size={15} style={{ color: activeTab === 'pictures_hub' ? '#ffffff' : '#38bdf8' }} />
            <span>All Website Pictures</span>
          </button>

          <div className="admin-nav-section-label">WEBSITE SECTIONS</div>

          {categoriesList.map((cat) => {
            const q = sidebarSearch.trim().toLowerCase();
            const matchingItems = q
              ? cat.items.filter((item) => item.label.toLowerCase().includes(q) || cat.label.toLowerCase().includes(q))
              : cat.items;
            if (q && matchingItems.length === 0) return null;

            const isCatActive = cat.items.some(item => item.id === activeTab);
            const isExpanded = q ? true : (expandedGroups[cat.id] ?? isCatActive);

            return (
              <div key={cat.id} className="admin-nav-group-container">
                <button
                  type="button"
                  className={`admin-nav-group-btn ${isCatActive ? 'active' : ''}`}
                  onClick={() => toggleGroup(cat.id)}
                >
                  <div className="admin-nav-group-left">
                    <span className="admin-nav-group-icon">{cat.icon}</span>
                    <span>{cat.label}</span>
                  </div>
                  <span className="admin-nav-chevron">
                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </span>
                </button>

                {isExpanded && (
                  <div className="admin-nav-sublist">
                    {matchingItems.map((item) => {
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`admin-nav-subitem ${isActive ? 'active' : ''}`}
                          onClick={() => setActiveTab(item.id)}
                        >
                          <span className="admin-nav-dot">•</span>
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="admin-sidebar-footer-card">
          <button
            type="button"
            onClick={checkDbHealth}
            className="admin-sidebar-sync-row"
            style={{ background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', width: '100%' }}
            title="Click to re-check live MongoDB connection"
          >
            <span
              className="admin-sync-dot"
              style={{
                backgroundColor: dbStatus === 'connected' ? '#22c55e' : dbStatus === 'saving' ? '#38bdf8' : dbStatus === 'checking' ? '#f59e0b' : '#ef4444',
                boxShadow: dbStatus === 'connected' ? '0 0 0 3px rgba(34, 197, 94, 0.2)' : dbStatus === 'offline' ? '0 0 0 3px rgba(239, 68, 68, 0.2)' : '0 0 0 3px rgba(56, 189, 248, 0.2)'
              }}
            />
            <span>
              {dbStatus === 'connected' ? 'MongoDB Connected' : dbStatus === 'saving' ? 'Saving to MongoDB...' : dbStatus === 'checking' ? 'Checking MongoDB...' : 'MongoDB Offline (Local)'}
            </span>
          </button>
          <Link to="/" className="admin-sidebar-site-link">
            <span>View Public Website</span>
            <ExternalLink size={13} />
          </Link>
        </div>
      </aside>

      {/* MAIN WRAPPER */}
      <div className="admin-main-wrapper">
        {/* TOP STICKY HEADER */}
        <header className="admin-top-header">
          <div className="admin-header-left">
            <button
              type="button"
              className="admin-hamburger-btn"
              onClick={() => setSidebarOpen(prev => !prev)}
              title="Toggle Navigation Sidebar"
            >
              <Menu size={18} />
            </button>
            <div className="admin-header-title-box">
              <h1>Admin Dashboard</h1>
              <p>Manage and update the IEEE Student Branch website content, records and information.</p>
            </div>
          </div>

          <div className="admin-header-right">
            <button
              type="button"
              onClick={checkDbHealth}
              className="admin-sync-badge"
              style={{
                cursor: 'pointer',
                backgroundColor: dbStatus === 'connected' ? '#f0fdf4' : dbStatus === 'offline' ? '#fef2f2' : '#eff6ff',
                borderColor: dbStatus === 'connected' ? '#bbf7d0' : dbStatus === 'offline' ? '#fecaca' : '#bfdbfe',
                color: dbStatus === 'connected' ? '#15803d' : dbStatus === 'offline' ? '#b91c1c' : '#1d4ed8'
              }}
              title={lastSyncedAt ? `Last verified: ${lastSyncedAt.toLocaleTimeString()} (Click to re-check)` : 'Click to check MongoDB connection'}
            >
              <span
                className="admin-sync-dot"
                style={{
                  backgroundColor: dbStatus === 'connected' ? '#22c55e' : dbStatus === 'saving' ? '#0284c7' : dbStatus === 'checking' ? '#f59e0b' : '#ef4444'
                }}
              />
              <span>
                {dbStatus === 'connected' ? 'MongoDB Connected' : dbStatus === 'saving' ? 'Saving...' : dbStatus === 'checking' ? 'Checking DB...' : 'DB Offline'}
              </span>
            </button>
            <Link to="/" className="admin-view-site-btn">
              <span>Live Site</span>
              <ExternalLink size={13} />
            </Link>
            {/* Notification Bell Dropdown */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="admin-bell-btn"
                onClick={() => {
                  setNotificationsOpen(prev => !prev);
                  setProfileMenuOpen(false);
                }}
                title="System Notifications"
                aria-label="System Notifications"
              >
                <Bell size={18} />
                {notifications.some(n => !n.read) && <span className="admin-bell-dot" />}
              </button>

              {notificationsOpen && (
                <div className="admin-notifications-dropdown animate-fade-in" style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: '360px',
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 12px 35px -4px rgba(10, 56, 91, 0.18)',
                  zIndex: 1000,
                  overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid #f1f5f9',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: '#f8fafc'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 700, fontSize: '13.5px', color: '#0a385b' }}>Notifications</span>
                      <span style={{
                        backgroundColor: '#02619a',
                        color: '#fff',
                        fontSize: '11px',
                        fontWeight: 700,
                        borderRadius: '10px',
                        padding: '1px 7px'
                      }}>
                        {notifications.filter(n => !n.read).length} new
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '11.5px',
                        color: '#02619a',
                        cursor: 'pointer',
                        fontWeight: 600,
                        padding: '2px 4px'
                      }}
                    >
                      Mark all as read
                    </button>
                  </div>

                  <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {notifications.map(item => (
                      <div
                        key={item.id}
                        onClick={() => setNotifications(prev => prev.map(n => n.id === item.id ? { ...n, read: true } : n))}
                        style={{
                          padding: '12px 16px',
                          borderBottom: '1px solid #f1f5f9',
                          backgroundColor: item.read ? '#ffffff' : '#f0f9ff',
                          cursor: 'pointer',
                          transition: 'background 0.15s ease'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3px' }}>
                          <span style={{ fontSize: '13px', fontWeight: item.read ? 600 : 700, color: item.read ? '#334155' : '#02619a' }}>
                            {item.title}
                          </span>
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>{item.time}</span>
                        </div>
                        <p style={{ fontSize: '12px', color: '#64748b', margin: 0, lineHeight: 1.4 }}>
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div style={{
                    padding: '10px 16px',
                    backgroundColor: '#f8fafc',
                    borderTop: '1px solid #f1f5f9',
                    fontSize: '11.5px',
                    color: '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
                      All services connected
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '11.5px', cursor: 'pointer' }}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Administrator Profile Menu */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="admin-user-chip"
                onClick={() => {
                  setProfileMenuOpen(prev => !prev);
                  setNotificationsOpen(false);
                }}
                title="Account & Profile Menu"
              >
                <div className="admin-user-avatar">SP</div>
                <div className="admin-user-info">
                  <span className="admin-user-name">Sakthi Pranav S</span>
                  <span className="admin-user-role">
                    Administrator <ChevronDown size={12} style={{ display: 'inline', verticalAlign: 'middle', transform: profileMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                  </span>
                </div>
              </button>

              {profileMenuOpen && (
                <div className="admin-user-dropdown animate-fade-in" style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  right: 0,
                  width: '270px',
                  backgroundColor: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 12px 35px -4px rgba(10, 56, 91, 0.18)',
                  padding: '8px',
                  zIndex: 1000
                }}>
                  <div className="admin-user-dropdown-header" style={{
                    padding: '10px 12px 12px 12px',
                    borderBottom: '1px solid #f1f5f9',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}>
                    <div style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #02619a 0%, #1e40af 100%)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '13px',
                      flexShrink: 0
                    }}>SP</div>
                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#0f172a', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>Sakthi Pranav S</div>
                      <div style={{ fontSize: '11px', color: '#64748b', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>sakthipranavs.24cse@kongu.edu</div>
                      <span style={{
                        display: 'inline-block',
                        marginTop: '3px',
                        backgroundColor: '#e0f2fe',
                        color: '#0284c7',
                        fontSize: '10px',
                        fontWeight: 700,
                        borderRadius: '4px',
                        padding: '1px 6px'
                      }}>System Administrator</span>
                    </div>
                  </div>

                  <div style={{ padding: '4px 0' }}>
                    <button
                      type="button"
                      className="admin-user-dropdown-item"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        handleSwitchAccount();
                      }}
                    >
                      <RefreshCw size={14} /> Switch Account
                    </button>
                    <a
                      href="/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="admin-user-dropdown-item"
                      onClick={() => setProfileMenuOpen(false)}
                      style={{ textDecoration: 'none' }}
                    >
                      <ExternalLink size={14} /> View Public Website
                    </a>
                  </div>

                  <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '4px' }}>
                    <button
                      type="button"
                      className="admin-user-dropdown-item text-danger"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        handleLogout();
                      }}
                    >
                      <LogOut size={14} /> Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* MAIN SCROLLABLE CONTENT */}
        <main className="admin-content-area">
          {/* Universal Search Everything Bar */}
          <div style={{ marginBottom: '18px', position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '8px 14px', boxShadow: '0 1px 2px rgba(15,23,42,0.03)' }}>
              <Search size={16} style={{ color: '#64748b', flexShrink: 0 }} />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search anything on the website to edit or delete (events, members, gallery, newsletters, papers, committees)..."
                style={{ border: 'none !important', boxShadow: 'none !important', padding: '4px 0 !important', width: '100%', fontSize: '13.5px', background: 'transparent' }}
              />
              {globalSearch && (
                <button type="button" className="action-btn-hover-edit" onClick={() => setGlobalSearch('')} title="Clear search">
                  <X size={14} />
                </button>
              )}
            </div>

            {globalSearch.trim().length > 0 && (() => {
              const q = globalSearch.trim().toLowerCase();
              const hits = [];
              [...upcomingEvents, ...pastEvents].forEach((ev) => {
                if ((ev.title || '').toLowerCase().includes(q) || (ev.venue || '').toLowerCase().includes(q) || (ev.tag || '').toLowerCase().includes(q)) {
                  hits.push({ kind: 'Event', title: ev.title, sub: `${ev.date || ''} • ${ev.venue || ''}`, onEdit: () => { setGlobalSearch(''); openEditModal('event', ev); }, onDelete: () => handleDeleteItem('event', ev.id || ev._id) });
                }
              });
              galleryItems.forEach((g) => {
                if ((g.title || '').toLowerCase().includes(q) || (g.cat || '').toLowerCase().includes(q)) {
                  hits.push({ kind: 'Gallery', title: g.title, sub: g.cat || 'Album', onEdit: () => { setGlobalSearch(''); openEditModal('gallery', g); }, onDelete: () => handleDeleteItem('gallery', g.id || g._id) });
                }
              });
              societies.forEach((m) => {
                if ((m.name || '').toLowerCase().includes(q) || (m.position || '').toLowerCase().includes(q) || (m.society || '').toLowerCase().includes(q)) {
                  hits.push({ kind: 'Faculty', title: m.name, sub: `${m.position || ''} • ${m.society || ''}`, onEdit: () => { setGlobalSearch(''); openEditModal('society', m); }, onDelete: () => handleDeleteItem('society', m.id) });
                }
              });
              students.forEach((m) => {
                if ((m.name || '').toLowerCase().includes(q) || (m.position || '').toLowerCase().includes(q) || (m.society || '').toLowerCase().includes(q)) {
                  hits.push({ kind: 'Student', title: m.name, sub: `${m.position || ''} • ${m.society || ''}`, onEdit: () => { setGlobalSearch(''); openEditModal('student', m); }, onDelete: () => handleDeleteItem('student', m.id) });
                }
              });
              achievements.forEach((a) => {
                if ((a.title || '').toLowerCase().includes(q) || (a.category || '').toLowerCase().includes(q)) {
                  hits.push({ kind: 'Achievement', title: a.title, sub: a.category || '', onEdit: () => { setGlobalSearch(''); openEditModal('achievement', a); }, onDelete: () => handleDeleteItem('achievement', a.id || a._id) });
                }
              });
              newslettersList.forEach((n) => {
                if ((n.title || '').toLowerCase().includes(q) || (n.issue || '').toLowerCase().includes(q)) {
                  hits.push({ kind: 'Newsletter', title: n.title, sub: n.date || n.issue || '', onEdit: () => { setGlobalSearch(''); openEditModal('newsletter', n); }, onDelete: () => handleDeleteItem('newsletter', n._id || n.id) });
                }
              });
              researchPapers.forEach((p) => {
                if ((p.title || '').toLowerCase().includes(q) || (p.authors || '').toLowerCase().includes(q)) {
                  hits.push({ kind: 'Research', title: p.title, sub: p.authors || '', onEdit: () => { setGlobalSearch(''); openEditModal('researchpaper', p); }, onDelete: () => handleDeleteItem('researchpaper', p.id || p._id) });
                }
              });
              committees.forEach((c) => {
                if ((c.name || '').toLowerCase().includes(q) || (c.lead || '').toLowerCase().includes(q)) {
                  hits.push({ kind: 'Committee', title: c.name, sub: c.lead || '', onEdit: () => { setGlobalSearch(''); openEditModal('committee', c); }, onDelete: () => handleDeleteItem('committee', c.id) });
                }
              });
              return (
                <div style={{ marginTop: '8px', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '12px', boxShadow: '0 12px 28px rgba(15,23,42,0.12)', maxHeight: '320px', overflowY: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                    <span>{hits.length} matching website item(s)</span>
                    <button type="button" className="action-btn-hover-edit" onClick={() => { setActiveTab('all_settings'); setSettingsFilter(globalSearch); setGlobalSearch(''); }}>
                      Search Raw Database Settings Instead
                    </button>
                  </div>
                  {hits.length === 0 ? (
                    <div style={{ padding: '12px', color: '#64748b', fontSize: '13px' }}>No matching items found. Try searching in All Settings (Raw CRUD) for small page text or keys.</div>
                  ) : hits.slice(0, 20).map((h, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '8px 10px', borderBottom: '1px solid #f1f5f9' }}>
                      <div style={{ minWidth: 0 }}>
                        <span style={{ fontSize: '10.5px', fontWeight: 700, textTransform: 'uppercase', color: '#0284c7', background: '#eff6ff', padding: '2px 7px', borderRadius: '999px', marginRight: '8px' }}>{h.kind}</span>
                        <span style={{ fontSize: '13.5px', fontWeight: 600, color: '#0f172a' }}>{h.title}</span>
                        {h.sub && <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>{h.sub}</div>}
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                        <button type="button" className="action-btn-hover-edit" onClick={h.onEdit}>Edit</button>
                        <button type="button" className="action-btn-hover-delete" onClick={h.onDelete}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* Breadcrumb Navigation */}
          <div className="admin-breadcrumbs">
            <span className="crumb-root" onClick={() => setActiveTab('stats')}>Admin Dashboard</span>
            <ChevronRight size={13} className="crumb-sep" />
            <span className="crumb-category">{currentCategory?.label || 'Site & Stats'}</span>
            <ChevronRight size={13} className="crumb-sep" />
            <span className="crumb-current">{currentTabItem?.label || 'Site Overview'}</span>
          </div>

          {/* Page Heading */}
          <div className="admin-page-header-box">
            <h1 className="admin-page-main-title">
              {activeTab === 'stats' ? 'Manage Site-wide Overview Details' : currentTabItem?.label || 'Admin Panel'}
            </h1>
            <p className="admin-page-sub-title">
              {activeTab === 'stats' 
                ? 'Modify the counters, mission/vision statements, and marquee announcements displayed on the home page.' 
                : `Manage and update ${currentTabItem?.label || 'records'} for the IEEE Student Branch website.`}
            </p>
          </div>

          {/* Tab 1: Statistics & Site Info Update Panel */}
          {activeTab === 'stats' && (
            <div className="animate-fade-in">
              {/* Top 4 Stat Cards Row */}
              <div className="admin-stat-cards-grid">
                <div className="admin-stat-card">
                  <div className="admin-stat-icon-badge blue">
                    <Users size={20} />
                  </div>
                  <div className="admin-stat-info">
                    <span className="admin-stat-label">Active Members</span>
                    <span className="admin-stat-value">{memberCount || '45'}</span>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-icon-badge purple">
                    <Calendar size={20} />
                  </div>
                  <div className="admin-stat-info">
                    <span className="admin-stat-label">Events (Yearly)</span>
                    <span className="admin-stat-value">{eventsCount || '75+'}</span>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-icon-badge amber">
                    <Award size={20} />
                  </div>
                  <div className="admin-stat-info">
                    <span className="admin-stat-label">National Awards</span>
                    <span className="admin-stat-value">{awardsCount || '18+'}</span>
                  </div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-icon-badge green">
                    <FileText size={20} />
                  </div>
                  <div className="admin-stat-info">
                    <span className="admin-stat-label">Research Papers</span>
                    <span className="admin-stat-value">{papersCount || '3'}</span>
                  </div>
                </div>
              </div>

              {/* Website Pages & Pictures Quick-Jump Map */}
              <div className="admin-studio-map-card">
                <div className="admin-studio-map-header">
                  <div>
                    <h3>Website Content &amp; Pictures Directory</h3>
                    <p>Jump directly to any page section or manage all website pictures in one place.</p>
                  </div>
                  <button
                    type="button"
                    className="admin-add-btn"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px' }}
                    onClick={() => setActiveTab('pictures_hub')}
                  >
                    <ImageIcon size={15} />
                    <span>Open All Pictures Hub</span>
                  </button>
                </div>
                <div className="admin-studio-map-grid">
                  {[
                    { id: 'pictures_hub', title: 'All Website Pictures', desc: 'Hero, About, Gallery, Event posters & Member photos', count: `${heroImages.length + galleryItems.length} media`, icon: <ImageIcon size={16} /> },
                    { id: 'events', title: 'Events & Posters', desc: 'Upcoming & past events, schedules, links', count: `${upcomingEvents.length + pastEvents.length} events`, icon: <Calendar size={16} /> },
                    { id: 'gallery', title: 'Photo Gallery Albums', desc: 'Society albums and multi-photo uploads', count: `${galleryItems.length} albums`, icon: <ImageIcon size={16} /> },
                    { id: 'execomm', title: 'ExeCom Leaders', desc: 'Faculty advisors & student office bearers', count: `${societies.length + students.length} members`, icon: <Users size={16} /> },
                    { id: 'branches', title: '6 IEEE Societies', desc: 'APS, CS, WIE, RAS, PES, ComSoc content', count: '6 societies', icon: <Layers size={16} /> },
                    { id: 'committees', title: 'Committees & CTA', desc: 'Operational teams & volunteer section', count: `${committees.length} teams`, icon: <Target size={16} /> },
                    { id: 'achievements', title: 'Achievements & Stories', desc: 'Branch awards & student breakthroughs', count: `${achievements.length} awards`, icon: <Award size={16} /> },
                    { id: 'newsletters', title: 'Newsletters & Bulletins', desc: 'Publications, PDFs & cover images', count: `${newslettersList.length} issues`, icon: <BookOpen size={16} /> },
                    { id: 'about_kec_sb', title: 'About KEC SB Page', desc: 'Who we are, milestones & vision', count: 'Page editor', icon: <Compass size={16} /> },
                    { id: 'researchpapers', title: 'Research & Projects', desc: 'Student papers, authors & PDFs', count: `${researchPapers.length} papers`, icon: <FileText size={16} /> },
                    { id: 'documents', title: 'Documents Repository', desc: 'Bylaws, templates & downloads', count: `${documents.length} files`, icon: <Folder size={16} /> },
                    { id: 'request_forms', title: 'Request Forms & Contact', desc: 'Dynamic forms, submissions & FAQ', count: `${requestForms.length} forms`, icon: <LinkIcon size={16} /> }
                  ].map((tile) => (
                    <button
                      key={tile.id}
                      type="button"
                      className="admin-studio-tile"
                      onClick={() => setActiveTab(tile.id)}
                    >
                      <div className="admin-studio-tile-top">
                        <span className="admin-studio-tile-icon">{tile.icon}</span>
                        <span className="admin-studio-tile-count">{tile.count}</span>
                      </div>
                      <div className="admin-studio-tile-title">{tile.title}</div>
                      <div className="admin-studio-tile-desc">{tile.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {statsSaved && (
                <div className="admin-alert-success animate-fade-in" style={{
                  padding: '12px 18px',
                  backgroundColor: '#dcfce7',
                  color: '#15803d',
                  borderRadius: '10px',
                  fontSize: '13.5px',
                  fontWeight: '600',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  border: '1px solid #bbf7d0'
                }}>
                  <CheckCircle2 size={18} />
                  <span>Site settings updated successfully! Changes are live across the website.</span>
                </div>
              )}

              <form onSubmit={handleSaveStats}>
                <div className="admin-two-col-grid">
                  {/* LEFT COLUMN */}
                  <div className="admin-col-left">
                    {/* Card 1: Home Statistics Counter */}
                    <div className="admin-card">
                      <div className="admin-card-header">
                        <div className="admin-card-header-icon blue">
                          <Settings size={17} />
                        </div>
                        <h3 className="admin-card-title">Home Statistics Counter</h3>
                      </div>
                      <div className="admin-card-body">
                        <div className="admin-form-row-2col">
                          <div className="admin-form-group">
                            <label className="admin-form-label">
                              Active Members Count <span className="admin-req-star">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={memberCount}
                              onChange={(e) => setMemberCount(e.target.value)}
                              placeholder="e.g. 45"
                              className="admin-form-input"
                            />
                          </div>
                          <div className="admin-form-group">
                            <label className="admin-form-label">
                              Events Yearly <span className="admin-req-star">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={eventsCount}
                              onChange={(e) => setEventsCount(e.target.value)}
                              placeholder="e.g. 75+"
                              className="admin-form-input"
                            />
                          </div>
                        </div>

                        <div className="admin-form-row-2col" style={{ marginTop: '14px' }}>
                          <div className="admin-form-group">
                            <label className="admin-form-label">
                              National Awards <span className="admin-req-star">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={awardsCount}
                              onChange={(e) => setAwardsCount(e.target.value)}
                              placeholder="e.g. 18+"
                              className="admin-form-input"
                            />
                          </div>
                          <div className="admin-form-group">
                            <label className="admin-form-label">
                              Research Papers & Projects Count <span className="admin-req-star">*</span>
                            </label>
                            <input
                              type="text"
                              required
                              value={papersCount}
                              onChange={(e) => setPapersCount(e.target.value)}
                              placeholder="e.g. 3"
                              className="admin-form-input"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card 2: Statements & Tickers */}
                    <div className="admin-card" style={{ marginTop: '20px' }}>
                      <div className="admin-card-header">
                        <div className="admin-card-header-icon blue">
                          <FileText size={17} />
                        </div>
                        <h3 className="admin-card-title">Statements & Tickers</h3>
                      </div>
                      <div className="admin-card-body">
                        <div className="admin-form-group">
                          <label className="admin-form-label">
                            Mission Statement <span className="admin-req-star">*</span>
                          </label>
                          <textarea
                            required
                            rows={3}
                            value={mission}
                            onChange={(e) => setMission(e.target.value)}
                            placeholder="To cultivate a culture of innovation, foster teamwork, and enhance student capability in research and design through seminars, hands-on workshops, student-led projects, and professional networking."
                            className="admin-form-textarea"
                          />
                        </div>

                        <div className="admin-form-group" style={{ marginTop: '16px' }}>
                          <label className="admin-form-label">
                            Vision Statement <span className="admin-req-star">*</span>
                          </label>
                          <textarea
                            required
                            rows={3}
                            value={vision}
                            onChange={(e) => setVision(e.target.value)}
                            placeholder="To build a world-class center of technical learning and professional excellence that empowers young minds to create engineering solutions for a sustainable and technologically advanced society."
                            className="admin-form-textarea"
                          />
                        </div>

                        <div className="admin-form-group" style={{ marginTop: '16px' }}>
                          <label className="admin-form-label">
                            Ticker Notices (One announcement per line)
                          </label>
                          <textarea
                            required
                            rows={4}
                            value={tickerNoticesText}
                            onChange={(e) => setTickerNoticesText(e.target.value)}
                            placeholder="# IEEE KEC Student Branch memberships open for 2026..."
                            className="admin-form-textarea code-look"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Card 3: About & Keystones Media */}
                    <div className="admin-card" style={{ marginTop: '20px' }}>
                      <div className="admin-card-header">
                        <div className="admin-card-header-icon purple">
                          <Compass size={17} />
                        </div>
                        <h3 className="admin-card-title">About & Keystones Media</h3>
                      </div>
                      <div className="admin-card-body">
                        <div className="admin-form-group">
                          <label className="admin-form-label">About Section Illustration Image</label>
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '8px' }}>
                            {aboutImage ? (
                              <img 
                                src={resolveAsset(aboutImage)} 
                                alt="About preview" 
                                style={{ width: '84px', height: '52px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: 'pointer' }}
                                onClick={() => setSelectedPreviewImage({ url: aboutImage, name: 'About Illustration Image' })}
                                title="Click to view full image"
                                onError={(e) => {
                                  if (!e.target.dataset.tried) {
                                    e.target.dataset.tried = '1';
                                    const cleanName = aboutImage.split('/').pop();
                                    e.target.src = `/assets/${cleanName}`;
                                    return;
                                  }
                                  e.target.src = 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800&auto=format&fit=max';
                                }}
                              />
                            ) : (
                              <div style={{ width: '84px', height: '52px', backgroundColor: '#e2e8f0', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '11px' }}>No Image</div>
                            )}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={async (e) => {
                                const file = e.target.files[0];
                                if (file) {
                                  try {
                                    const base64 = await compressImage(file);
                                    setAboutImage(base64);
                                  } catch (err) {
                                    console.error(err);
                                  }
                                }
                              }}
                              style={{ fontSize: '12px', width: 'auto' }}
                            />
                          </div>
                          <input
                            type="text"
                            value={aboutImage}
                            onChange={(e) => setAboutImage(e.target.value)}
                            placeholder="Or enter image URL"
                            className="admin-form-input"
                          />
                        </div>

                        <div className="admin-form-group" style={{ marginTop: '14px' }}>
                          <label className="admin-form-label">Operational Keystones YouTube Video Embed URL</label>
                          <input
                            type="text"
                            required
                            value={keystonesVideoUrl}
                            onChange={(e) => setKeystonesVideoUrl(e.target.value)}
                            placeholder="e.g. https://www.youtube.com/embed/S_T1VwN7Gic"
                            className="admin-form-input"
                          />
                          <p className="admin-form-helper"><Lightbulb size={13} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '5px' }} />Embed URLs must be in the format: <code>https://www.youtube.com/embed/VIDEO_ID</code></p>
                        </div>
                      </div>
                    </div>

                    {/* Card 4: Confidential Settings */}
                    <div className="admin-card" style={{ marginTop: '20px' }}>
                      <div className="admin-card-header">
                        <div className="admin-card-header-icon amber">
                          <Lock size={17} />
                        </div>
                        <h3 className="admin-card-title">Confidential Settings</h3>
                      </div>
                      <div className="admin-card-body">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                          <input
                            type="checkbox"
                            id="isPinEnabledInput"
                            checked={isPinEnabled}
                            onChange={(e) => setIsPinEnabled(e.target.checked)}
                            style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#00629B' }}
                          />
                          <label htmlFor="isPinEnabledInput" style={{ fontSize: '13.5px', fontWeight: '600', color: '#1e293b', cursor: 'pointer' }}>
                            Require PIN for confidential items (Global Toggle)
                          </label>
                        </div>

                        <div className="admin-form-group">
                          <label className="admin-form-label">Shared Access PIN (For confidential documents and forms)</label>
                          <div style={{ position: 'relative', maxWidth: '340px' }}>
                            <input
                              type={showPin ? "text" : "password"}
                              required
                              value={accessPin}
                              onChange={(e) => setAccessPin(e.target.value)}
                              disabled={!isPinEnabled}
                              className="admin-form-input"
                              style={{ 
                                width: '100%', 
                                paddingRight: '42px',
                                backgroundColor: isPinEnabled ? '#ffffff' : '#f1f5f9' 
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPin(!showPin)}
                              disabled={!isPinEnabled}
                              style={{
                                position: 'absolute',
                                right: '10px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'transparent',
                                border: 'none',
                                cursor: isPinEnabled ? 'pointer' : 'default',
                                color: '#64748b',
                                display: 'flex',
                                alignItems: 'center',
                                padding: '4px'
                              }}
                              title={showPin ? "Hide PIN" : "Show PIN"}
                            >
                              {showPin ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                          </div>
                          <p className="admin-form-helper">Distribute this PIN to authorized members to access protected resources.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN */}
                  <div className="admin-col-right">
                    <div className="admin-card">
                      <div className="admin-card-header">
                        <div className="admin-card-header-icon blue">
                          <ImageIcon size={17} />
                        </div>
                        <h3 className="admin-card-title">Hero Carousel Images</h3>
                      </div>
                      <div className="admin-card-body">
                        {/* Live Preview Display (16:7 aspect ratio) */}
                        <div className="admin-hero-preview-box">
                          {heroImages.length > 0 ? (
                            <img 
                              src={resolveAsset(heroImages[activeHeroIndex] || heroImages[0])} 
                              alt="Hero Live Preview" 
                              className="admin-hero-preview-img"
                              style={{ cursor: 'pointer' }}
                              onClick={() => {
                                const curImg = heroImages[activeHeroIndex] || heroImages[0];
                                const isCustom = curImg?.startsWith('data:');
                                const name = isCustom ? `hero_custom_${activeHeroIndex + 1}.jpg` : (curImg?.split('/').pop() || 'hero_image.jpg');
                                setSelectedPreviewImage({ url: curImg, name });
                              }}
                              title="Click to view full-resolution preview"
                              onError={(e) => {
                                if (!e.target.dataset.tried) {
                                  e.target.dataset.tried = '1';
                                  const curImg = heroImages[activeHeroIndex] || heroImages[0];
                                  if (curImg && !curImg.startsWith('data:') && !curImg.startsWith('http')) {
                                    const cleanName = curImg.split('/').pop();
                                    e.target.src = `/assets/${cleanName}`;
                                    return;
                                  }
                                }
                                e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop';
                              }}
                            />
                          ) : (
                            <div className="admin-hero-preview-placeholder">
                              <ImageIcon size={36} style={{ opacity: 0.4 }} />
                              <span>No Hero Images Configured</span>
                            </div>
                          )}

                          {/* Navigation arrows */}
                          {heroImages.length > 1 && (
                            <>
                              <button
                                type="button"
                                className="admin-hero-nav-arrow left"
                                onClick={() => setActiveHeroIndex((activeHeroIndex - 1 + heroImages.length) % heroImages.length)}
                                title="Previous image"
                              >
                                ‹
                              </button>
                              <button
                                type="button"
                                className="admin-hero-nav-arrow right"
                                onClick={() => setActiveHeroIndex((activeHeroIndex + 1) % heroImages.length)}
                                title="Next image"
                              >
                                ›
                              </button>
                            </>
                          )}

                          {/* Dot indicators */}
                          {heroImages.length > 1 && (
                            <div className="admin-hero-dots">
                              {heroImages.map((_, dotIdx) => (
                                <span 
                                  key={dotIdx} 
                                  className={`admin-hero-dot ${dotIdx === activeHeroIndex ? 'active' : ''}`}
                                  onClick={() => setActiveHeroIndex(dotIdx)}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Choose File Upload Bar */}
                        <div className="admin-file-upload-box" style={{ marginTop: '16px' }}>
                          <label className="admin-choose-file-btn">
                            <UploadCloud size={14} />
                            <span>Choose File</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={async (e) => {
                                const file = e.target.files[0];
                                if (file) {
                                  try {
                                    const base64 = await compressImage(file);
                                    setHeroImages([...heroImages, base64]);
                                    setActiveHeroIndex(heroImages.length);
                                  } catch (err) {
                                    console.error(err);
                                  }
                                }
                              }}
                              style={{ display: 'none' }}
                            />
                          </label>
                          <span className="admin-file-name-label">
                            {heroImages.length > 0 ? (heroImages[activeHeroIndex]?.startsWith('data:') ? 'custom_hero_upload.jpg' : (heroImages[activeHeroIndex]?.split('/').pop() || 'hero_event.jpg')) : 'Select an image'}
                          </span>
                          <CheckCircle2 size={16} className="admin-file-check-icon" />
                        </div>
                        <div className="admin-file-size-hint">
                          Recommended size: 1440 × 600 px (16:7) • Max size: 5 MB ⓘ
                        </div>

                        {/* Uploaded Images List */}
                        <div className="admin-uploaded-list-header">
                          <span>Uploaded Images</span>
                        </div>

                        <div className="admin-upload-list">
                          {heroImages.map((img, index) => {
                            const isCustom = img.startsWith('data:');
                            const filename = isCustom ? `hero_custom_${index + 1}.jpg` : (img.split('/').pop() || `hero_event_${index + 1}.jpg`);
                            const isActive = index === activeHeroIndex;

                            return (
                              <div key={index} className={`admin-upload-item ${isActive ? 'active-preview' : ''}`}>
                                <div 
                                  className="admin-upload-item-left"
                                  style={{ cursor: 'pointer' }}
                                  onClick={() => {
                                    setActiveHeroIndex(index);
                                    setSelectedPreviewImage({ url: img, name: filename });
                                  }}
                                  title="Click to preview this image"
                                >
                                  <img 
                                    src={resolveAsset(img)} 
                                    alt={`Thumbnail ${index}`} 
                                    className="admin-upload-thumb" 
                                    onError={(e) => {
                                      if (!e.target.dataset.tried) {
                                        e.target.dataset.tried = '1';
                                        const cleanName = img.split('/').pop();
                                        e.target.src = `/assets/${cleanName}`;
                                        return;
                                      }
                                      e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=300&auto=format&fit=crop';
                                    }}
                                  />
                                  <div className="admin-upload-meta">
                                    <div className="admin-upload-name">{filename}</div>
                                    <div className="admin-upload-specs">1440 × 600 px • 1.2 MB</div>
                                  </div>
                                </div>
                                <div className="admin-upload-actions">
                                  <button
                                    type="button"
                                    className="admin-upload-action-btn view"
                                    onClick={() => {
                                      setActiveHeroIndex(index);
                                      setSelectedPreviewImage({ url: img, name: filename });
                                    }}
                                    title="View full-size image"
                                  >
                                    <Eye size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    className="admin-upload-action-btn delete"
                                    onClick={() => {
                                      const updated = heroImages.filter((_, idx) => idx !== index);
                                      setHeroImages(updated);
                                      if (activeHeroIndex >= updated.length) {
                                        setActiveHeroIndex(Math.max(0, updated.length - 1));
                                      }
                                    }}
                                    title="Remove image"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                          {heroImages.length === 0 && (
                            <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                              No images uploaded yet. Click Choose File to add.
                            </div>
                          )}
                        </div>

                        {/* Add Image by URL & Reset Defaults */}
                        <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid #f1f5f9' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                              type="text"
                              value={newHeroImageUrl}
                              onChange={(e) => setNewHeroImageUrl(e.target.value)}
                              placeholder="Or paste external image URL..."
                              className="admin-form-input"
                              style={{ fontSize: '12.5px' }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (newHeroImageUrl.trim()) {
                                  setHeroImages([...heroImages, newHeroImageUrl.trim()]);
                                  setNewHeroImageUrl('');
                                  setActiveHeroIndex(heroImages.length);
                                }
                              }}
                              className="admin-btn-secondary"
                              style={{ whiteSpace: 'nowrap', padding: '8px 14px', fontSize: '12px' }}
                            >
                              Add URL
                            </button>
                          </div>

                          <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm("Reset hero images to default values?")) {
                                  setHeroImages(['/assets/kec_gate.jpg', '/assets/kec_itpark.jpg', '/assets/kec_admin.jpg']);
                                  setActiveHeroIndex(0);
                                }
                              }}
                              style={{ background: 'transparent', border: 'none', color: '#64748b', fontSize: '11.5px', cursor: 'pointer', textDecoration: 'underline' }}
                            >
                              Reset to default images
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions Row */}
                <div className="admin-bottom-actions">
                  <button
                    type="button"
                    className="admin-btn-outline"
                    onClick={() => {
                      if (window.confirm("Discard unsaved changes and reset this view to saved data?")) {
                        fetchStats();
                      }
                    }}
                  >
                    <RotateCcw size={15} />
                    <span>Reset</span>
                  </button>
                  <button
                    type="submit"
                    className="admin-btn-primary"
                  >
                    <Save size={15} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </div>
          )}

        {/* Tab: All Website Pictures & Media Hub */}
        {activeTab === 'pictures_hub' && (
          <div className="animate-fade-in">
            {/* 1. Home Hero Carousel Pictures */}
            <div className="admin-pictures-section">
              <div className="admin-pictures-section-head">
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Home Hero Banner Slides ({heroImages.length})</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748b' }}>These wide banners rotate at the top of the public Home page.</p>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <label className="admin-add-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', cursor: 'pointer', margin: 0 }}>
                    <UploadCloud size={15} />
                    <span>Upload Hero Slide</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const base64 = await compressImage(file);
                          const next = [...heroImages, base64];
                          setHeroImages(next);
                          localStorage.setItem('ieee_hero_images', JSON.stringify(next));
                        } catch (err) { console.error(err); }
                      }}
                    />
                  </label>
                  <button type="button" className="action-btn-hover-edit" onClick={() => setActiveTab('stats')}>Edit URLs in Overview</button>
                </div>
              </div>
              <div className="admin-pictures-grid">
                {heroImages.map((img, idx) => (
                  <div key={idx} className="admin-picture-tile">
                    <img src={resolveAsset(img)} alt={`Hero Slide ${idx + 1}`} className="admin-picture-thumb" />
                    <div className="admin-picture-meta">
                      <div className="admin-picture-title">Hero Slide #{idx + 1}</div>
                      <div className="admin-picture-sub">{img?.startsWith('data:') ? 'Uploaded Image' : img}</div>
                      <div className="admin-picture-actions">
                        <button type="button" className="action-btn-hover-edit" onClick={() => setSelectedPreviewImage(resolveAsset(img))}>Preview</button>
                        <button
                          type="button"
                          className="action-btn-hover-delete"
                          onClick={() => {
                            const next = heroImages.filter((_, i) => i !== idx);
                            setHeroImages(next);
                            localStorage.setItem('ieee_hero_images', JSON.stringify(next));
                          }}
                        >Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Home About Section Picture */}
            <div className="admin-pictures-section">
              <div className="admin-pictures-section-head">
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Home &ldquo;About IEEE KEC&rdquo; Feature Picture</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748b' }}>Displayed beside the Mission &amp; Vision section on the Home page.</p>
                </div>
                <label className="admin-add-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', cursor: 'pointer', margin: 0 }}>
                  <UploadCloud size={15} />
                  <span>Replace About Picture</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const base64 = await compressImage(file);
                        setAboutImage(base64);
                        localStorage.setItem('ieee_about_image', base64);
                      } catch (err) { console.error(err); }
                    }}
                  />
                </label>
              </div>
              <div style={{ display: 'flex', gap: '18px', alignItems: 'center', flexWrap: 'wrap' }}>
                <img src={resolveAsset(aboutImage)} alt="About IEEE KEC" style={{ width: '240px', height: '150px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #e2e8f0' }} />
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <label style={{ display: 'block', marginBottom: '6px' }}>Image URL or Data URI</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      value={aboutImage || ''}
                      onChange={(e) => {
                        setAboutImage(e.target.value);
                        localStorage.setItem('ieee_about_image', e.target.value);
                      }}
                      placeholder="/assets/kec_itpark.jpg or https://..."
                      style={{ flex: 1 }}
                    />
                    <button type="button" className="action-btn-hover-edit" onClick={() => setSelectedPreviewImage(resolveAsset(aboutImage))}>Preview</button>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Photo Gallery Albums */}
            <div className="admin-pictures-section">
              <div className="admin-pictures-section-head">
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Photo Gallery Albums ({galleryItems.length})</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748b' }}>Click Edit on any album to add, reorder, or replace its photos.</p>
                </div>
                <button type="button" className="admin-add-btn" onClick={() => openAddModal('gallery')}>+ New Gallery Album</button>
              </div>
              <div className="admin-pictures-grid">
                {galleryItems.map((album) => {
                  const cover = (album.images && album.images[0]) || album.image || '';
                  return (
                    <div key={album.id || album._id} className="admin-picture-tile">
                      {cover ? (
                        <img src={resolveAsset(cover)} alt={album.title} className="admin-picture-thumb" />
                      ) : (
                        <div className="admin-picture-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: '12px' }}>No Cover Photo</div>
                      )}
                      <div className="admin-picture-meta">
                        <div className="admin-picture-title">{album.title}</div>
                        <div className="admin-picture-sub">{album.cat || 'General'} • {(album.images && album.images.length) || (cover ? 1 : 0)} photo(s)</div>
                        <div className="admin-picture-actions">
                          <button type="button" className="action-btn-hover-edit" onClick={() => openEditModal('gallery', album)}>Edit Photos</button>
                          {cover && <button type="button" className="action-btn-hover-edit" onClick={() => setSelectedPreviewImage(resolveAsset(cover))}>View</button>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. Event Posters & Highlighted Banners */}
            <div className="admin-pictures-section">
              <div className="admin-pictures-section-head">
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Event Posters ({upcomingEvents.length + pastEvents.length})</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748b' }}>Update posters and highlight images for upcoming and past events.</p>
                </div>
                <button type="button" className="admin-add-btn" onClick={() => openAddModal('event')}>+ Add Event</button>
              </div>
              <div className="admin-pictures-grid">
                {[...upcomingEvents, ...pastEvents].map((ev) => {
                  const poster = ev.image || ev.highlightImage || '';
                  return (
                    <div key={ev.id || ev._id} className="admin-picture-tile">
                      {poster ? (
                        <img src={resolveAsset(poster)} alt={ev.title} className="admin-picture-thumb" />
                      ) : (
                        <div className="admin-picture-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: '12px' }}>No Poster</div>
                      )}
                      <div className="admin-picture-meta">
                        <div className="admin-picture-title">{ev.title}</div>
                        <div className="admin-picture-sub">{ev.date || 'TBA'} • {ev.society || 'IEEE SB'}</div>
                        <div className="admin-picture-actions">
                          <button type="button" className="action-btn-hover-edit" onClick={() => openEditModal('event', ev)}>Edit Poster</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. ExeCom Faculty & Student Portraits */}
            <div className="admin-pictures-section">
              <div className="admin-pictures-section-head">
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>ExeCom Faculty &amp; Student Photos ({societies.length + students.length})</h3>
                  <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: '#64748b' }}>Click Edit Photo on any leader to update their portrait.</p>
                </div>
                <button type="button" className="action-btn-hover-edit" onClick={() => setActiveTab('execomm')}>Manage Full Roster</button>
              </div>
              <div className="admin-pictures-grid">
                {societies.map((m) => (
                  <div key={`soc-${m.id}`} className="admin-picture-tile">
                    <div style={{ padding: '14px', display: 'flex', justifyContent: 'center', background: '#f1f5f9' }}>
                      <AvatarThumb src={m.image} name={m.name} size={76} onClick={() => m.image && setSelectedPreviewImage(resolveAsset(m.image))} />
                    </div>
                    <div className="admin-picture-meta">
                      <div className="admin-picture-title">{m.name}</div>
                      <div className="admin-picture-sub">Faculty • {m.position || m.society}</div>
                      <div className="admin-picture-actions">
                        <button type="button" className="action-btn-hover-edit" onClick={() => openEditModal('society', m)}>Edit Photo</button>
                      </div>
                    </div>
                  </div>
                ))}
                {students.map((m) => (
                  <div key={`stu-${m.id}`} className="admin-picture-tile">
                    <div style={{ padding: '14px', display: 'flex', justifyContent: 'center', background: '#f1f5f9' }}>
                      <AvatarThumb src={m.image} name={m.name} size={76} onClick={() => m.image && setSelectedPreviewImage(resolveAsset(m.image))} />
                    </div>
                    <div className="admin-picture-meta">
                      <div className="admin-picture-title">{m.name}</div>
                      <div className="admin-picture-sub">Student • {m.position || m.society}</div>
                      <div className="admin-picture-actions">
                        <button type="button" className="action-btn-hover-edit" onClick={() => openEditModal('student', m)}>Edit Photo</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Gallery CRUD Operations */}
        {activeTab === 'gallery' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage Media Gallery Logs</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Upload and describe event snapshots (Total: {galleryItems.length})</p>
              </div>
              <button
                onClick={() => openAddModal('gallery')}
                style={{
                  backgroundColor: '#02619a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '10px 20px',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(2,97,154,0.2)'
                }}
                className="admin-add-btn"
              >
                <Plus size={16} /> Add Photo Log
              </button>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Category</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Title / Event</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Description</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {galleryItems.map((item, idx) => {
                      const isEditing = editingGalleryId === item.id;
                      return (
                        <tr key={item.id} style={{ borderBottom: idx < galleryItems.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                          {isEditing ? (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <select
                                  value={formCat}
                                  onChange={(e) => setFormCat(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', backgroundColor: '#ffffff' }}
                                >
                                  <option value="Workshop">Workshop</option>
                                  <option value="Exhibition">Exhibition</option>
                                  <option value="Seminar">Seminar</option>
                                  <option value="Hands-on">Hands-on</option>
                                  <option value="Hackathon">Hackathon</option>
                                  <option value="Meeting">Meeting</option>
                                  <option value="Campus Life">Campus Life</option>
                                  <option value="Events">Events</option>
                                  <option value="Academic">Academic</option>
                                  <option value="Engagement">Engagement</option>
                                  <option value="Living">Living</option>
                                  <option value="Services">Services</option>
                                  <option value="Infrastructure">Infrastructure</option>
                                  <option value="Innovation">Innovation</option>
                                  <option value="Environment">Environment</option>
                                  <option value="KEC">KEC</option>
                                </select>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <input
                                  type="text"
                                  value={formTitle}
                                  onChange={(e) => setFormTitle(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <textarea
                                  value={formText}
                                  onChange={(e) => setFormText(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', fontFamily: 'inherit', resize: 'vertical' }}
                                  rows="3"
                                />
                                <div style={{ marginTop: '8px' }}>
                                  <label style={{ fontSize: '11px', fontWeight: '700', display: 'block', marginBottom: '4px', color: '#0a385b' }}>Upload Images:</label>
                                  <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleImagesUpload}
                                    style={{ fontSize: '11px', width: '100%' }}
                                  />
                                  {formImages.length > 0 && (
                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                                      {formImages.map((img, i) => (
                                        <div key={i} style={{ position: 'relative', width: '40px', height: '40px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                                          <img src={img} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                          <button
                                            type="button"
                                            onClick={() => removeFormImage(i)}
                                            style={{ position: 'absolute', top: '1px', right: '1px', backgroundColor: 'rgba(239, 68, 68, 0.9)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '12px', height: '12px', fontSize: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
                                          >
                                            <X size={14} />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                  <button
                                    onClick={() => saveInlineGallery(item.id)}
                                    style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingGalleryId(null)}
                                    style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <span style={{ padding: '4px 10px', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: '4px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase' }}>
                                  {item.cat}
                                </span>
                              </td>
                              <td style={{ padding: '16px 20px', fontWeight: '600', color: '#0a385b', verticalAlign: 'top', minWidth: '180px' }}>
                                {item.title}
                              </td>
                              <td style={{ padding: '16px 20px', color: '#64748b', verticalAlign: 'top', minWidth: '240px' }}>
                                <div>{item.text}</div>
                                {item.images && item.images.length > 0 && (
                                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                                    {item.images.map((img, i) => (
                                      <img 
                                        key={i} 
                                        src={resolveAsset(img)} 
                                        alt="Thumb" 
                                        style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover', cursor: 'pointer', border: '1px solid #cbd5e1' }}
                                        onClick={() => setSelectedPreviewImage({ url: img, name: `${item.title} (Image ${i + 1})` })}
                                        title="Click to view full image"
                                      />
                                    ))}
                                  </div>
                                )}
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top', textAlign: 'center', width: '130px' }}>
                                <div style={{ display: 'inline-flex', gap: '8px' }}>
                                  <button
                                    onClick={() => startInlineEditGallery(item)}
                                    style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-edit"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem('gallery', item.id)}
                                    style={{ color: '#ef4444', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-delete"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ margin: '36px 0', borderTop: '1px solid #cbd5e1' }} />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage Video Highlights & Memories</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Configure video highlights displayed on the Media page (Total: {mediaVideos.length})</p>
              </div>
            </div>

            {/* Inline Add Video Form */}
            <form onSubmit={handleAddVideo} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 300px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px' }}>Video Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., GreenTech Hackathon Pitch Finalists"
                    value={newVideoTitle}
                    onChange={(e) => setNewVideoTitle(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                  />
                </div>
                <div style={{ flex: '1 1 300px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px' }}>YouTube Embed URL</label>
                  <input
                    type="url"
                    required
                    placeholder="e.g., https://www.youtube.com/embed/..."
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                  />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px' }}>Description</label>
                <textarea
                  required
                  rows="2"
                  placeholder="Enter video description..."
                  value={newVideoDesc}
                  onChange={(e) => setNewVideoDesc(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button
                  type="submit"
                  style={{ backgroundColor: '#02619a', color: '#ffffff', border: 'none', borderRadius: '30px', padding: '10px 20px', fontSize: '13.5px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(2,97,154,0.2)' }}
                >
                  <Plus size={16} /> Add Video
                </button>
              </div>
            </form>

            {/* Video List Table */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '25%' }}>Title</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '30%' }}>Embed URL</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '30%' }}>Description</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '15%' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mediaVideos.length > 0 ? (
                      mediaVideos.map((video, idx) => {
                        const isEditing = editingVideoIndex === idx;
                        return (
                          <tr key={idx} style={{ borderBottom: idx < mediaVideos.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                            {isEditing ? (
                              <>
                                <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                  <input
                                    type="text"
                                    value={videoTitleInput}
                                    onChange={(e) => setVideoTitleInput(e.target.value)}
                                    style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                  />
                                </td>
                                <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                  <input
                                    type="url"
                                    value={videoUrlInput}
                                    onChange={(e) => setVideoUrlInput(e.target.value)}
                                    style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                  />
                                </td>
                                <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                  <textarea
                                    value={videoDescInput}
                                    onChange={(e) => setVideoDescInput(e.target.value)}
                                    style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', fontFamily: 'inherit', resize: 'vertical' }}
                                    rows="2"
                                  />
                                </td>
                                <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                    <button
                                      onClick={() => saveInlineVideo(idx)}
                                      style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                      Save
                                    </button>
                                    <button
                                      onClick={() => setEditingVideoIndex(null)}
                                      style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </td>
                              </>
                            ) : (
                              <>
                                <td style={{ padding: '16px 20px', fontWeight: '600', color: '#0a385b', verticalAlign: 'top' }}>
                                  {video.title}
                                </td>
                                <td style={{ padding: '16px 20px', color: '#64748b', verticalAlign: 'top', fontSize: '13px', wordBreak: 'break-all' }}>
                                  {video.url}
                                </td>
                                <td style={{ padding: '16px 20px', color: '#64748b', verticalAlign: 'top', fontSize: '13.5px' }}>
                                  {video.desc}
                                </td>
                                <td style={{ padding: '16px 20px', verticalAlign: 'top', textAlign: 'center' }}>
                                  <div style={{ display: 'inline-flex', gap: '8px' }}>
                                    <button
                                      onClick={() => startInlineEditVideo(idx, video)}
                                      style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    >
                                      <Edit3 size={15} />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteVideo(idx)}
                                      style={{ color: '#ef4444', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    >
                                      <Trash2 size={15} />
                                    </button>
                                  </div>
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="4" style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                          No video highlights configured.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Tab 3: Events CRUD Operations */}
        {activeTab === 'events' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage Website Events Calendar</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>
                  Upcoming events: {upcomingEvents.length} | Past events: {pastEvents.length}
                </p>
              </div>
              <button
                onClick={() => openAddModal('event')}
                style={{
                  backgroundColor: '#02619a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '10px 20px',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(2,97,154,0.2)'
                }}
                className="admin-add-btn"
              >
                <Plus size={16} /> Add Event Record
              </button>
            </div>

            {/* Scale Stats & Philosophy Editor */}
            <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Events Philosophy & Statistics</h3>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('ieee_events_stats_v1', JSON.stringify(eventsStats));
                    localStorage.setItem('ieee_events_philosophy_v1', JSON.stringify(eventPhilosophy));
                    alert("Events stats & philosophy saved successfully!");
                  }}
                  style={{ padding: '6px 14px', fontSize: '12px', fontWeight: '750', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e0f2fe', color: '#0369a1' }}
                >
                  Save Stats & Philosophy
                </button>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                {eventsStats.map((stat, idx) => (
                  <div key={idx} style={{ backgroundColor: '#ffffff', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Stat Label:</label>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => {
                        const newStats = [...eventsStats];
                        newStats[idx].label = e.target.value;
                        setEventsStats(newStats);
                      }}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '8px' }}
                    />
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Count (e.g. 80+):</label>
                    <input
                      type="text"
                      value={stat.count}
                      onChange={(e) => {
                        const newStats = [...eventsStats];
                        newStats[idx].count = e.target.value;
                        setEventsStats(newStats);
                      }}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                ))}
              </div>
 
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Philosophy Title:</label>
                  <input
                    type="text"
                    value={eventPhilosophy?.title || ''}
                    onChange={(e) => setEventPhilosophy({ ...eventPhilosophy, title: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Philosophy Description:</label>
                  <textarea
                    rows="2"
                    value={eventPhilosophy?.description || ''}
                    onChange={(e) => setEventPhilosophy({ ...eventPhilosophy, description: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit' }}
                  />
                </div>
              </div>
            </div>

            {/* Combined Scrollable Table for Events */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Timeline Status</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Category / Tag</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Event Title</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Date & Venue</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* Render Upcoming Events */}
                    {upcomingEvents.map((item) => {
                      const isEditing = editingEventId === item.id && eventIsUpcoming === true;
                      return (
                        <tr key={`upcoming-${item.id}`} style={{ borderBottom: '1px solid #e2e8f0' }}>
                          {isEditing ? (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <span style={{ padding: '4px 10px', backgroundColor: '#dcfce7', color: '#15803d', borderRadius: '20px', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase' }}>
                                  Upcoming
                                </span>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <select
                                  value={eventTag}
                                  onChange={(e) => setEventTag(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', backgroundColor: '#ffffff' }}
                                >
                                  <option value="Workshop">Workshop</option>
                                  <option value="Exhibition">Exhibition</option>
                                  <option value="Seminar">Seminar</option>
                                  <option value="Hands-on">Hands-on</option>
                                  <option value="Hackathon">Hackathon</option>
                                  <option value="Meeting">Meeting</option>
                                </select>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <input
                                  type="text"
                                  value={eventTitle}
                                  onChange={(e) => setEventTitle(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', marginBottom: '6px' }}
                                  placeholder="Title"
                                />
                                <textarea
                                  value={eventDesc}
                                  onChange={(e) => setEventDesc(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', fontFamily: 'inherit', resize: 'vertical' }}
                                  rows="2"
                                  placeholder="Description"
                                />
                                <input
                                  type="text"
                                  value={eventLink}
                                  onChange={(e) => setEventLink(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', marginTop: '6px' }}
                                  placeholder="Registration Link"
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <input
                                  type="text"
                                  value={eventDate}
                                  onChange={(e) => setEventDate(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', marginBottom: '6px' }}
                                  placeholder="Date (e.g. June 12, 2026)"
                                />
                                <input
                                  type="text"
                                  value={eventTime}
                                  onChange={(e) => setEventTime(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', marginBottom: '6px' }}
                                  placeholder="Time (e.g. 09:00 AM - 04:30 PM)"
                                />
                                <input
                                  type="text"
                                  value={eventVenue}
                                  onChange={(e) => setEventVenue(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                  placeholder="Venue"
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                  <button
                                    onClick={() => saveInlineEvent(item.id)}
                                    style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingEventId(null)}
                                    style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <span style={{ padding: '4px 10px', backgroundColor: '#dcfce7', color: '#15803d', borderRadius: '20px', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase' }}>
                                  Upcoming
                                </span>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <span style={{ padding: '3px 8px', backgroundColor: '#e2e8f0', color: '#475569', borderRadius: '4px', fontSize: '11px', fontWeight: '700' }}>
                                  {item.tag}
                                </span>
                              </td>
                              <td style={{ padding: '16px 20px', fontWeight: '600', color: '#0a385b', verticalAlign: 'middle', minWidth: '220px' }}>
                                {item.title}
                              </td>
                              <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '13px', verticalAlign: 'middle' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Calendar size={12} /> {item.date}</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><MapPin size={12} /> {item.venue}</div>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center', width: '130px' }}>
                                <div style={{ display: 'inline-flex', gap: '8px' }}>
                                  <button
                                    onClick={() => startInlineEditEvent(item, true)}
                                    style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-edit"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem('event', item.id)}
                                    style={{ color: '#ef4444', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-delete"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}

                    {/* Render Past Events */}
                    {pastEvents.map((item, idx) => {
                      const isEditing = editingEventId === item.id && eventIsUpcoming === false;
                      return (
                        <tr key={`past-${item.id}`} style={{ borderBottom: idx < pastEvents.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                          {isEditing ? (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <span style={{ padding: '4px 10px', backgroundColor: '#f1f5f9', color: '#64748b', borderRadius: '20px', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase' }}>
                                  Completed
                                </span>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <select
                                  value={eventTag}
                                  onChange={(e) => setEventTag(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', backgroundColor: '#ffffff' }}
                                >
                                  <option value="Workshop">Workshop</option>
                                  <option value="Exhibition">Exhibition</option>
                                  <option value="Seminar">Seminar</option>
                                  <option value="Hands-on">Hands-on</option>
                                  <option value="Hackathon">Hackathon</option>
                                  <option value="Meeting">Meeting</option>
                                </select>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <input
                                  type="text"
                                  value={eventTitle}
                                  onChange={(e) => setEventTitle(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', marginBottom: '6px' }}
                                  placeholder="Title"
                                />
                                <textarea
                                  value={eventDesc}
                                  onChange={(e) => setEventDesc(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', fontFamily: 'inherit', resize: 'vertical' }}
                                  rows="2"
                                  placeholder="Description"
                                />
                                <input
                                  type="text"
                                  value={eventHighlights}
                                  onChange={(e) => setEventHighlights(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', marginTop: '6px' }}
                                  placeholder="Key Highlights"
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <input
                                  type="text"
                                  value={eventDate}
                                  onChange={(e) => setEventDate(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', marginBottom: '6px' }}
                                  placeholder="Date (e.g. June 12, 2026)"
                                />
                                <input
                                  type="text"
                                  value={eventTime}
                                  onChange={(e) => setEventTime(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', marginBottom: '6px' }}
                                  placeholder="Time (e.g. 09:00 AM - 04:30 PM)"
                                />
                                <input
                                  type="text"
                                  value={eventVenue}
                                  onChange={(e) => setEventVenue(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                  placeholder="Venue"
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                  <button
                                    onClick={() => saveInlineEvent(item.id)}
                                    style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingEventId(null)}
                                    style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <span style={{ padding: '4px 10px', backgroundColor: '#f1f5f9', color: '#64748b', borderRadius: '20px', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase' }}>
                                  Completed
                                </span>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <span style={{ padding: '3px 8px', backgroundColor: '#e2e8f0', color: '#475569', borderRadius: '4px', fontSize: '11px', fontWeight: '700' }}>
                                  {item.tag}
                                </span>
                              </td>
                              <td style={{ padding: '16px 20px', fontWeight: '600', color: '#475569', verticalAlign: 'middle', minWidth: '220px' }}>
                                {item.title}
                              </td>
                              <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '13px', verticalAlign: 'middle' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Calendar size={12} /> {item.date}</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><MapPin size={12} /> {item.venue}</div>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center', width: '130px' }}>
                                <div style={{ display: 'inline-flex', gap: '8px' }}>
                                  <button
                                    onClick={() => startInlineEditEvent(item, false)}
                                    style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-edit"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem('event', item.id)}
                                    style={{ color: '#ef4444', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-delete"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Highlighted Events Management */}
        {activeTab === 'highlighted_events' && (
          <div className="animate-fade-in admin-card">
            <div style={{ marginBottom: '28px' }}>
              <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Configure Homepage Featured Highlights</h2>
              <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>
                Select up to 5 completed past events to showcase in the interactive sliding carousel on the website. Reorder them using drag-and-drop or the manual order controls.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '30px' }} className="flex-responsive">
              
              {/* Left Column: Drag & Drop Reordering and Details Editing */}
              <div>
                <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '750', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Flame size={18} color="var(--secondary)" /> Featured Highlights Carousel Order ({pastEvents.filter(e => e.isHighlighted).length}/5)
                </h3>

                {pastEvents.filter(e => e.isHighlighted).length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1.5px dashed #cbd5e1', color: '#64748b' }}>
                    <p style={{ fontWeight: '600', fontSize: '14px' }}>No events featured in highlights yet.</p>
                    <p style={{ fontSize: '12.5px', marginTop: '4px' }}>Select events from the Completed Events Roster on the right to build your carousel.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {pastEvents
                      .filter(e => e.isHighlighted)
                      .sort((a, b) => a.highlightOrder - b.highlightOrder)
                      .map((item, idx, arr) => {
                        const isEditingDetails = editingHighlightEventId === item.id;
                        return (
                          <div
                            key={item.id}
                            draggable={!isEditingDetails}
                            onDragStart={(e) => handleDragStartHighlight(e, idx)}
                            onDragOver={(e) => handleDragOverHighlight(e, idx)}
                            onDragEnd={handleDragEndHighlight}
                            style={{
                              border: '1.5px solid var(--border-subtle)',
                              borderRadius: '12px',
                              backgroundColor: draggedIndex === idx ? '#f1f5f9' : '#ffffff',
                              opacity: draggedIndex === idx ? 0.5 : 1,
                              padding: '16px',
                              boxShadow: 'var(--shadow-sm)',
                              transition: 'all 0.2s ease',
                              cursor: isEditingDetails ? 'default' : 'grab'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                              
                              {/* Drag handle & Order info */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                {!isEditingDetails && (
                                  <div style={{ color: '#94a3b8', fontSize: '18px', fontWeight: 'bold', userSelect: 'none' }} title="Drag to reorder">
                                    ⋮⋮
                                  </div>
                                )}
                                <span style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '50%',
                                  backgroundColor: 'rgba(var(--secondary-rgb), 0.08)',
                                  color: 'var(--secondary)',
                                  fontWeight: '800',
                                  fontSize: '13px'
                                }}>
                                  {idx + 1}
                                </span>
                                <div>
                                  <h4 style={{ fontSize: '14px', fontWeight: '750', color: '#0f172a', margin: '0' }}>{item.title}</h4>
                                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '11px', padding: '2px 8px', backgroundColor: '#e2e8f0', color: '#475569', borderRadius: '4px', fontWeight: '600' }}>
                                      {item.tag}
                                    </span>
                                    <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                                      <Calendar size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />{item.date}
                                    </span>
                                    <span style={{ fontSize: '11px', color: 'var(--secondary)', fontWeight: '700' }}>
                                      <Palette size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />{item.highlightImage ? 'Custom Cover Image' : `Theme: ${item.highlightTheme || 'Purple'}`}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Manual Reordering & Action Buttons */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                {/* Up / Down Reordering Buttons */}
                                {!isEditingDetails && (
                                  <div style={{ display: 'flex', gap: '4px' }}>
                                    <button
                                      disabled={idx === 0}
                                      onClick={() => moveHighlightItemManual(idx, 'up')}
                                      style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', cursor: idx === 0 ? 'not-allowed' : 'pointer', opacity: idx === 0 ? 0.3 : 1, display: 'flex', alignItems: 'center' }}
                                      title="Move Up"
                                    >
                                      <ArrowUp size={14} />
                                    </button>
                                    <button
                                      disabled={idx === arr.length - 1}
                                      onClick={() => moveHighlightItemManual(idx, 'down')}
                                      style={{ padding: '6px 10px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', cursor: idx === arr.length - 1 ? 'not-allowed' : 'pointer', opacity: idx === arr.length - 1 ? 0.3 : 1, display: 'flex', alignItems: 'center' }}
                                      title="Move Down"
                                    >
                                      <ArrowDown size={14} />
                                    </button>
                                  </div>
                                )}

                                {/* Configure Detail Form Toggle */}
                                <button
                                  onClick={() => {
                                    if (isEditingDetails) {
                                      setEditingHighlightEventId(null);
                                    } else {
                                      setEditingHighlightEventId(item.id);
                                      setHighlightDescription(item.highlightDescription || item.desc || '');
                                      setHighlightTheme(item.highlightTheme || 'Purple');
                                      setHighlightImage(item.highlightImage || null);
                                    }
                                  }}
                                  style={{
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    fontWeight: '700',
                                    borderRadius: '6px',
                                    border: '1px solid var(--border-subtle)',
                                    backgroundColor: isEditingDetails ? 'var(--primary)' : '#ffffff',
                                    color: isEditingDetails ? '#ffffff' : 'var(--primary)',
                                    cursor: 'pointer'
                                  }}
                                >
                                  {isEditingDetails ? 'Close Edit' : 'Edit Details'}
                                </button>

                                {/* Remove Button */}
                                <button
                                  onClick={() => toggleHighlightStatus(item)}
                                  style={{
                                    padding: '6px 12px',
                                    fontSize: '12px',
                                    fontWeight: '700',
                                    borderRadius: '6px',
                                    border: '1px solid #fee2e2',
                                    backgroundColor: '#fef2f2',
                                    color: '#ef4444',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Remove
                                </button>
                              </div>
                            </div>

                            {/* Details Editor Form */}
                            {isEditingDetails && (
                              <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #cbd5e1', display: 'flex', flexDirection: 'column', gap: '14px' }} className="animate-fade-in">
                                <div>
                                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '750', color: '#0a385b', marginBottom: '4px', textTransform: 'uppercase' }}>Highlight Card Extended Description</label>
                                  <textarea
                                    rows="2"
                                    value={highlightDescription}
                                    onChange={(e) => setHighlightDescription(e.target.value)}
                                    style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', fontFamily: 'inherit', resize: 'none' }}
                                    placeholder="Write a highlight-specific snippet..."
                                  />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                  <div>
                                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '750', color: '#0a385b', marginBottom: '4px', textTransform: 'uppercase' }}>Theme Selection (No-Image Fallback)</label>
                                    <select
                                      value={highlightTheme}
                                      onChange={(e) => setHighlightTheme(e.target.value)}
                                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', backgroundColor: '#ffffff' }}
                                    >
                                      <option value="IEEE Blue">IEEE Blue</option>
                                      <option value="Purple">Purple</option>
                                      <option value="Cyan">Cyan</option>
                                      <option value="Green">Green</option>
                                      <option value="Teal">Teal</option>
                                    </select>
                                  </div>

                                  <div>
                                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '750', color: '#0a385b', marginBottom: '4px', textTransform: 'uppercase' }}>Cover Image Upload</label>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={async (e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                          try {
                                            const imgBase64 = await compressImage(file);
                                            setHighlightImage(imgBase64);
                                          } catch (err) {
                                            console.error("Compression error:", err);
                                          }
                                        }
                                      }}
                                      style={{ fontSize: '11.5px' }}
                                    />
                                  </div>
                                </div>

                                {/* Image Preview Container */}
                                {highlightImage && (
                                  <div style={{ position: 'relative', width: '120px', height: '80px', borderRadius: '6px', overflow: 'hidden', border: '1px solid #cbd5e1', marginTop: '4px' }}>
                                    <img src={highlightImage} alt="Highlight Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <button
                                      type="button"
                                      onClick={() => setHighlightImage(null)}
                                      style={{ position: 'absolute', top: '4px', right: '4px', backgroundColor: 'rgba(239, 68, 68, 0.9)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', fontSize: '9px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
                                      title="Remove cover photo"
                                    >
                                      <X size={14} />
                                    </button>
                                  </div>
                                )}

                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                                  <button
                                    onClick={() => setEditingHighlightEventId(null)}
                                    style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', cursor: 'pointer', fontWeight: '600' }}
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => saveHighlightDetails(item.id, highlightDescription, highlightTheme, highlightImage)}
                                    style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '4px', border: 'none', backgroundColor: '#10b981', color: '#ffffff', cursor: 'pointer', fontWeight: '700' }}
                                  >
                                    Save Changes
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Right Column: Historical Completed Events Roster */}
              <div style={{ borderLeft: '1px solid #e2e8f0', paddingLeft: '24px' }}>
                <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '750', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Database size={18} color="var(--primary)" /> Completed Past Events Roster
                </h3>

                {pastEvents.length === 0 ? (
                  <p style={{ color: '#64748b', fontSize: '13px', fontStyle: 'italic' }}>No completed events available in records.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '550px', overflowY: 'auto', paddingRight: '8px' }}>
                    {pastEvents.map(item => {
                      const isHighlighted = item.isHighlighted;
                      const activeHighlightCount = pastEvents.filter(e => e.isHighlighted).length;
                      const isLimitReached = activeHighlightCount >= 5;

                      return (
                        <div
                          key={item.id}
                          style={{
                            padding: '12px',
                            borderRadius: '8px',
                            border: isHighlighted ? '1.5px solid rgba(16, 185, 129, 0.4)' : '1px solid #cbd5e1',
                            backgroundColor: isHighlighted ? 'rgba(16, 185, 129, 0.03)' : '#ffffff',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '12px',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <div style={{ flex: 1 }}>
                            <span style={{ fontSize: '10px', padding: '1px 6px', backgroundColor: '#e2e8f0', color: '#475569', borderRadius: '3px', fontWeight: '700', textTransform: 'uppercase', marginRight: '6px' }}>
                              {item.tag}
                            </span>
                            <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', display: 'inline', margin: 0 }}>
                              {item.title}
                            </h4>
                            <p style={{ fontSize: '11px', color: '#64748b', margin: '2px 0 0 0' }}>
                              <Calendar size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />{item.date}
                            </p>
                          </div>

                          <div>
                            {isHighlighted ? (
                              <button
                                onClick={() => toggleHighlightStatus(item)}
                                style={{
                                  padding: '5px 10px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  borderRadius: '4px',
                                  border: 'none',
                                  backgroundColor: '#fee2e2',
                                  color: '#ef4444',
                                  cursor: 'pointer'
                                }}
                                title="Remove from featured highlights carousel"
                              >
                                Remove
                              </button>
                            ) : (
                              <button
                                disabled={isLimitReached}
                                onClick={() => toggleHighlightStatus(item)}
                                style={{
                                  padding: '5px 10px',
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  borderRadius: '4px',
                                  border: isLimitReached ? '1px solid #cbd5e1' : '1px solid var(--secondary)',
                                  backgroundColor: isLimitReached ? '#f1f5f9' : '#ffffff',
                                  color: isLimitReached ? '#94a3b8' : 'var(--secondary)',
                                  cursor: isLimitReached ? 'not-allowed' : 'pointer'
                                }}
                                title={isLimitReached ? "Highlight limit of 5 events reached" : "Feature in highlights carousel"}
                              >
                                + Feature
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Achievements CRUD Operations */}
        {activeTab === 'achievements' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage Student Achievements</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Laurels and awards rendered in the Achievements list (Total: {achievements.length})</p>
              </div>
              <button
                onClick={() => openAddModal('achievement')}
                style={{
                  backgroundColor: '#02619a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '10px 20px',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(2,97,154,0.2)'
                }}
                className="admin-add-btn"
              >
                <Plus size={16} /> Add Achievement
              </button>
            </div>

            {/* Achievements Stats & Success Stories Editor */}
            <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Achievements Statistics & Success Stories</h3>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('ieee_achievements_stats_v1', JSON.stringify(achievementsStats));
                    localStorage.setItem('ieee_success_stories_v1', JSON.stringify(successStories));
                    alert("Achievements stats & success stories saved successfully!");
                  }}
                  style={{ padding: '6px 14px', fontSize: '12px', fontWeight: '750', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e0f2fe', color: '#0369a1' }}
                >
                  Save Stats & Stories
                </button>
              </div>

              {/* Stats Counters */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                {achievementsStats.map((stat, idx) => (
                  <div key={idx} style={{ backgroundColor: '#ffffff', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Stat Label:</label>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => {
                        const newStats = [...achievementsStats];
                        newStats[idx].label = e.target.value;
                        setAchievementsStats(newStats);
                      }}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '8px' }}
                    />
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Count (e.g. 15+):</label>
                    <input
                      type="text"
                      value={stat.count}
                      onChange={(e) => {
                        const newStats = [...achievementsStats];
                        newStats[idx].count = e.target.value;
                        setAchievementsStats(newStats);
                      }}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                ))}
              </div>

              {/* Success Stories */}
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <label style={{ fontSize: '13px', fontWeight: '700', color: '#475569' }}>Breakthrough Success Stories</label>
                  <button
                    type="button"
                    onClick={() => {
                      const stories = [...successStories];
                      stories.push({ title: 'New Breakthrough Story', category: 'Innovation Highlight', story: '', media: '' });
                      setSuccessStories(stories);
                    }}
                    style={{ padding: '4px 10px', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e2fbe8', color: '#15803d' }}
                  >
                    + Add Success Story
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {successStories.map((story, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '12px', backgroundColor: '#ffffff', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1', position: 'relative' }}>
                      <div style={{ flexGrow: 1 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '8px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Story Title:</label>
                            <input
                              type="text"
                              value={story.title}
                              onChange={(e) => {
                                const stories = [...successStories];
                                stories[idx].title = e.target.value;
                                setSuccessStories(stories);
                              }}
                              style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Category Tag:</label>
                            <input
                              type="text"
                              value={story.category}
                              onChange={(e) => {
                                const stories = [...successStories];
                                stories[idx].category = e.target.value;
                                setSuccessStories(stories);
                              }}
                              style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                            />
                          </div>
                        </div>
                        <div style={{ marginBottom: '8px' }}>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Detailed Story / Quote:</label>
                          <textarea
                            rows="3"
                            value={story.story}
                            onChange={(e) => {
                              const stories = [...successStories];
                              stories[idx].story = e.target.value;
                              setSuccessStories(stories);
                            }}
                            style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Press Media Mention (e.g. Daily Express, April 2025):</label>
                          <input
                            type="text"
                            value={story.media || ''}
                            onChange={(e) => {
                              const stories = [...successStories];
                              stories[idx].media = e.target.value;
                              setSuccessStories(stories);
                            }}
                            style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const stories = successStories.filter((_, i) => i !== idx);
                          setSuccessStories(stories);
                        }}
                        style={{ alignSelf: 'start', padding: '8px', border: 'none', borderRadius: '4px', cursor: 'pointer', backgroundColor: '#fee2e2', color: '#ef4444' }}
                        title="Delete Story"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Icon Class</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Category Tag</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Achievement Title</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Short Description</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {achievements.map((item, idx) => {
                      const isEditing = editingAchievementId === item.id;
                      return (
                        <tr key={item.id} style={{ borderBottom: idx < achievements.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                          {isEditing ? (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <select
                                  value={achIconType}
                                  onChange={(e) => setAchIconType(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', backgroundColor: '#ffffff' }}
                                >
                                  <option value="Trophy">Trophy</option>
                                  <option value="Award">Award</option>
                                  <option value="Star">Star</option>
                                  <option value="TrendingUp">TrendingUp</option>
                                </select>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <input
                                  type="text"
                                  value={achCategory}
                                  onChange={(e) => setAchCategory(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <input
                                  type="text"
                                  value={achTitle}
                                  onChange={(e) => setAchTitle(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <textarea
                                  value={achDesc}
                                  onChange={(e) => setAchDesc(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', fontFamily: 'inherit', resize: 'vertical' }}
                                  rows="2"
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                  <button
                                    onClick={() => saveInlineAchievement(item.id)}
                                    style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingAchievementId(null)}
                                    style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <span style={{ padding: '3px 8px', backgroundColor: '#fff7ed', color: '#ea580c', border: '1px solid #ffedd5', borderRadius: '4px', fontSize: '12px', fontWeight: '700' }}>
                                  {item.iconType}
                                </span>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top', fontWeight: '600', color: 'var(--secondary)' }}>
                                {item.category}
                              </td>
                              <td style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', verticalAlign: 'top', minWidth: '180px' }}>
                                {item.title}
                              </td>
                              <td style={{ padding: '16px 20px', color: '#64748b', verticalAlign: 'top', minWidth: '240px' }}>
                                {item.desc}
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top', textAlign: 'center', width: '130px' }}>
                                <div style={{ display: 'inline-flex', gap: '8px' }}>
                                  <button
                                    onClick={() => startInlineEditAchievement(item)}
                                    style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-edit"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem('achievement', item.id)}
                                    style={{ color: '#ef4444', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-delete"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Newsletters & Bulletins Management */}
        {activeTab === 'newsletters' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '18px', color: '#0a385b', fontWeight: '800' }}>Newsletters & Bulletins Manager</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>
                  Manage, publish, edit, and delete official student branch newsletters and society bulletins (Total: {newslettersList.length})
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAddModal('newsletter')}
                style={{
                  backgroundColor: '#02619a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '9px 20px',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(2,97,154,0.2)'
                }}
                className="admin-add-btn"
              >
                <Plus size={16} /> Add Newsletter
              </button>
            </div>

            {/* Filter and Search Bar */}
            <div style={{
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              padding: '12px 14px',
              backgroundColor: '#f8fafc',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              marginBottom: '18px'
            }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flex: '1 1 280px', minWidth: '220px' }}>
                <input
                  type="text"
                  placeholder="Search by title, volume, editor, or highlights..."
                  value={newsletterSearch}
                  onChange={(e) => setNewsletterSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    outline: 'none',
                    backgroundColor: '#ffffff'
                  }}
                />
                {newsletterSearch && (
                  <button
                    type="button"
                    onClick={() => setNewsletterSearch('')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#64748b',
                      cursor: 'pointer',
                      fontSize: '12px',
                      padding: '4px 8px',
                      fontWeight: 600
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#475569' }}>Filter Society:</span>
                <select
                  value={newsletterFilter}
                  onChange={(e) => setNewsletterFilter(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    fontSize: '12.5px',
                    outline: 'none',
                    backgroundColor: '#ffffff',
                    fontWeight: 600,
                    color: '#0a385b'
                  }}
                >
                  <option value="All">All Societies ({newslettersList.length})</option>
                  <option value="KEC IEEE SB">KEC IEEE SB</option>
                  <option value="Computer Society">Computer Society (CS)</option>
                  <option value="Antennas">APS Chapter</option>
                  <option value="Women in Engineering">WIE Affinity</option>
                  <option value="Robotics">RAS Society</option>
                  <option value="Power">PES Society</option>
                  <option value="Communications">ComSoc</option>
                </select>
              </div>
            </div>

            {/* Newsletter Table */}
            <div style={{ overflowX: 'auto', width: '100%' }}>
              {(() => {
                const filtered = newslettersList.filter(item => {
                  const s = (item.society || '').toLowerCase();
                  const matchesFilter = newsletterFilter === 'All' || s.includes(newsletterFilter.toLowerCase());
                  const q = newsletterSearch.trim().toLowerCase();
                  const matchesSearch = !q ||
                    (item.title && item.title.toLowerCase().includes(q)) ||
                    (item.volume && item.volume.toLowerCase().includes(q)) ||
                    (item.editorial && item.editorial.toLowerCase().includes(q)) ||
                    (item.editor && item.editor.toLowerCase().includes(q));
                  return matchesFilter && matchesSearch;
                });

                if (filtered.length === 0) {
                  return (
                    <div style={{ textAlign: 'center', padding: '48px 20px', color: '#64748b' }}>
                      <BookOpen size={42} style={{ opacity: 0.35, marginBottom: '12px' }} />
                      <p style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>No newsletters found</p>
                      <p style={{ fontSize: '13px', marginTop: '4px' }}>
                        {newsletterSearch || newsletterFilter !== 'All' 
                          ? 'Try clearing your search query or society filter.' 
                          : 'Click "Add Newsletter" to publish a new edition.'}
                      </p>
                      {(newsletterSearch || newsletterFilter !== 'All') && (
                        <button
                          type="button"
                          onClick={() => { setNewsletterSearch(''); setNewsletterFilter('All'); }}
                          style={{
                            marginTop: '12px',
                            backgroundColor: '#e0f2fe',
                            color: '#0284c7',
                            border: 'none',
                            borderRadius: '20px',
                            padding: '6px 16px',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer'
                          }}
                        >
                          Reset Filters
                        </button>
                      )}
                    </div>
                  );
                }

                return (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                        <th style={{ padding: '12px 14px', width: '70px', textAlign: 'center' }}>Cover</th>
                        <th style={{ padding: '12px 14px' }}>Publication & Volume</th>
                        <th style={{ padding: '12px 14px' }}>Society / Chapter</th>
                        <th style={{ padding: '12px 14px' }}>Editor & Pages</th>
                        <th style={{ padding: '12px 14px' }}>Editorial & Highlights</th>
                        <th style={{ padding: '12px 14px', textAlign: 'right', width: '140px' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((item, idx) => {
                        const sBadge = (() => {
                          const s = (item.society || '').toLowerCase();
                          if (s.includes('computer') || s.includes('cs')) return { bg: '#ffedd5', color: '#ea580c', short: 'CS Society' };
                          if (s.includes('antenna') || s.includes('aps')) return { bg: '#dbeafe', color: '#1e3a8a', short: 'APS Chapter' };
                          if (s.includes('women') || s.includes('wie')) return { bg: '#f3e8ff', color: '#9333ea', short: 'WIE Group' };
                          if (s.includes('robot') || s.includes('ras')) return { bg: '#fee2e2', color: '#dc2626', short: 'RAS Society' };
                          if (s.includes('power') || s.includes('energy') || s.includes('pes')) return { bg: '#dcfce7', color: '#16a34a', short: 'PES Society' };
                          if (s.includes('comsoc') || s.includes('comm')) return { bg: '#e0f2fe', color: '#0284c7', short: 'ComSoc' };
                          return { bg: '#ccfbf1', color: '#0f766e', short: 'KEC IEEE SB' };
                        })();

                        const coverSrc = item.cover || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=max';

                        return (
                          <tr key={item.id || item._id || idx} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.15s ease' }}>
                            <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                              <div
                                onClick={() => setSelectedPreviewImage(coverSrc)}
                                title="Click to preview cover"
                                style={{
                                  width: '46px',
                                  height: '60px',
                                  borderRadius: '6px',
                                  overflow: 'hidden',
                                  border: '1px solid #cbd5e1',
                                  boxShadow: '0 2px 5px rgba(0,0,0,0.08)',
                                  cursor: 'pointer',
                                  margin: '0 auto',
                                  backgroundColor: '#f1f5f9'
                                }}
                              >
                                <img
                                  src={coverSrc}
                                  alt={item.title}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=max';
                                  }}
                                />
                              </div>
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              <div style={{ fontWeight: '700', color: '#0a385b', fontSize: '13.5px', marginBottom: '4px' }}>
                                {item.title}
                              </div>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                                <span style={{
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  color: '#0284c7',
                                  backgroundColor: '#e0f2fe',
                                  padding: '2px 8px',
                                  borderRadius: '12px'
                                }}>
                                  {item.volume || 'Volume 1 • Issue 1'}
                                </span>
                                <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                                  <Calendar size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />{item.date || '2026'}
                                </span>
                              </div>
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              <span style={{
                                display: 'inline-block',
                                padding: '4px 10px',
                                borderRadius: '14px',
                                fontSize: '11.5px',
                                fontWeight: '700',
                                backgroundColor: sBadge.bg,
                                color: sBadge.color
                              }}>
                                {item.society || 'KEC IEEE SB'}
                              </span>
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              <div style={{ fontWeight: '600', color: '#334155', fontSize: '12.5px' }}>
                                {item.editor || 'Student Branch Editorial Board'}
                              </div>
                              <span style={{
                                display: 'inline-block',
                                marginTop: '4px',
                                fontSize: '11px',
                                fontWeight: '600',
                                color: '#64748b',
                                backgroundColor: '#f1f5f9',
                                padding: '2px 8px',
                                borderRadius: '10px'
                              }}>
                                <BookOpen size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />{item.pages || 20} Pages
                              </span>
                            </td>
                            <td style={{ padding: '12px 14px', maxWidth: '320px' }}>
                              <div style={{
                                fontSize: '12px',
                                color: '#475569',
                                lineHeight: '1.45',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                marginBottom: '4px'
                              }}>
                                {item.editorial || 'Official student branch technical newsletter.'}
                              </div>
                              {item.highlights && item.highlights.length > 0 && (
                                <span style={{ fontSize: '11px', color: '#0284c7', fontWeight: '600' }}>
                                  <Star size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />{item.highlights.length} featured highlights
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                              <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                <button
                                  type="button"
                                  onClick={(e) => handleDownloadAdminNewsletter(item, e)}
                                  title="Download / Preview Newsletter Content"
                                  style={{
                                    backgroundColor: '#f0fdf4',
                                    color: '#16a34a',
                                    border: '1px solid #bbf7d0',
                                    borderRadius: '6px',
                                    padding: '6px 8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                  className="action-btn-hover-preview"
                                >
                                  <Download size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditModal('newsletter', item)}
                                  title="Edit Newsletter Details"
                                  style={{
                                    backgroundColor: '#f0f4f8',
                                    color: '#02619a',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: '6px',
                                    padding: '6px 8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                  className="action-btn-hover-edit"
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteItem('newsletter', item.id || item._id)}
                                  title="Delete Newsletter"
                                  style={{
                                    backgroundColor: '#fef2f2',
                                    color: '#ef4444',
                                    border: '1px solid #fecaca',
                                    borderRadius: '6px',
                                    padding: '6px 8px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                  className="action-btn-hover-delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                );
              })()}
            </div>
          </div>
        )}

        {/* Tab 5: Execomm (Societies & Students Management) */}
        {activeTab === 'execomm' && (
          <div className="animate-fade-in admin-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '18px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Manage ExeComm Committee Members & Faculty Roster</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Configure general student branch faculty advisors and student representatives.</p>
              </div>
            </div>
            {/* Sub-tab selection */}
            <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
              <button
                onClick={() => setExecommSubTab('faculties')}
                style={{
                  padding: '8px 16px',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  backgroundColor: execommSubTab === 'faculties' ? '#0a385b' : '#f1f5f9',
                  color: execommSubTab === 'faculties' ? '#ffffff' : '#475569',
                  transition: 'all 0.2s ease'
                }}
              >
                Faculties (Societies)
              </button>
              <button
                onClick={() => setExecommSubTab('students')}
                style={{
                  padding: '8px 16px',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  backgroundColor: execommSubTab === 'students' ? '#0a385b' : '#f1f5f9',
                  color: execommSubTab === 'students' ? '#ffffff' : '#475569',
                  transition: 'all 0.2s ease'
                }}
              >
                Students
              </button>
            </div>

            {execommSubTab === 'faculties' && (() => {
              const flatFaculties = societies.flatMap(item => [
                {
                  id: `${item.id}_1`,
                  societyId: item.id,
                  societyName: item.name,
                  index: 1,
                  name: item.faculty1?.name || '',
                  position: item.faculty1?.position || '',
                  phone: item.faculty1?.phone || '',
                  email: item.faculty1?.email || '',
                  linkedin: item.faculty1?.linkedin || '',
                  image: item.faculty1?.image || ''
                },
                {
                  id: `${item.id}_2`,
                  societyId: item.id,
                  societyName: item.name,
                  index: 2,
                  name: item.faculty2?.name || '',
                  position: item.faculty2?.position || '',
                  phone: item.faculty2?.phone || '',
                  email: item.faculty2?.email || '',
                  linkedin: item.faculty2?.linkedin || '',
                  image: item.faculty2?.image || ''
                }
              ]);

              return (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                      <h2 style={{ fontSize: '18px', color: '#0a385b', fontWeight: '800' }}>Manage Faculty Records</h2>
                      <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>List of society faculty advisors and coordinators (Total: {flatFaculties.length})</p>
                    </div>
                    <button
                      onClick={() => openAddModal('society')}
                      style={{
                        backgroundColor: '#02619a',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '30px',
                        padding: '8px 18px',
                        fontSize: '13px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 4px 12px rgba(2,97,154,0.15)'
                      }}
                      className="admin-add-btn"
                    >
                      <Plus size={14} /> Add Society
                    </button>
                  </div>

                  <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
                        <thead>
                          <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                            <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '80px', textAlign: 'center' }}>Profile Picture</th>
                            <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '17%' }}>Name</th>
                            <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '16%' }}>Position</th>
                            <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '13%' }}>Phone</th>
                            <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '17%' }}>Email</th>
                            <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '9%' }}>LinkedIn</th>
                            <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '16%' }}>Society</th>
                            <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '90px' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {flatFaculties.map((item, idx) => {
                            const isEditing = editingFacultyId === item.id;
                            return (
                              <tr key={item.id} style={{ borderBottom: idx < flatFaculties.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                                {isEditing ? (
                                  <>
                                    <td style={{ padding: '10px 12px', verticalAlign: 'middle', width: '80px', textAlign: 'center' }}>
                                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                        <AvatarThumb src={facultyImage} name={facultyName || 'Faculty'} size={38} />
                                        <label style={{
                                          fontSize: '10px',
                                          color: '#02619a',
                                          fontWeight: 600,
                                          cursor: 'pointer',
                                          padding: '2px 6px',
                                          borderRadius: '4px',
                                          background: '#eff6ff',
                                          border: '1px solid #bfdbfe'
                                        }}>
                                          Change
                                          <input
                                            type="file"
                                            accept="image/*"
                                            onChange={async (e) => {
                                              const file = e.target.files[0];
                                              if (file) {
                                                try {
                                                  const base64 = await compressImage(file);
                                                  setFacultyImage(base64);
                                                } catch (err) {
                                                  console.error(err);
                                                }
                                              }
                                            }}
                                            style={{ display: 'none' }}
                                          />
                                        </label>
                                      </div>
                                    </td>
                                    <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '16%' }}>
                                      <input
                                        type="text"
                                        value={facultyName}
                                        onChange={(e) => setFacultyName(e.target.value)}
                                        style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                      />
                                    </td>
                                    <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '16%' }}>
                                      <input
                                        type="text"
                                        value={facultyPosition}
                                        onChange={(e) => setFacultyPosition(e.target.value)}
                                        style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                      />
                                    </td>
                                    <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '13%' }}>
                                      <input
                                        type="text"
                                        value={facultyPhone}
                                        onChange={(e) => setFacultyPhone(e.target.value)}
                                        style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                      />
                                    </td>
                                    <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '15%' }}>
                                      <input
                                        type="text"
                                        value={facultyEmail}
                                        onChange={(e) => setFacultyEmail(e.target.value)}
                                        style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                      />
                                    </td>
                                    <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '15%' }}>
                                      <input
                                        type="text"
                                        value={facultyLinkedin}
                                        onChange={(e) => setFacultyLinkedin(e.target.value)}
                                        style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                      />
                                    </td>
                                    <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '15%' }}>
                                      <span style={{
                                        padding: '4px 10px',
                                        backgroundColor: '#f1f5f9',
                                        color: '#475569',
                                        borderRadius: '4px',
                                        fontSize: '11px',
                                        fontWeight: '800'
                                      }}>
                                        {item.societyName}
                                      </span>
                                    </td>
                                    <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center', width: '10%' }}>
                                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                                        <button
                                          onClick={() => saveInlineFaculty(item.id)}
                                          style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                        >
                                          Save
                                        </button>
                                        <button
                                          onClick={() => setEditingFacultyId(null)}
                                          style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </td>
                                  </>
                                ) : (
                                  <>
                                    <td style={{ padding: '10px 12px', verticalAlign: 'middle', textAlign: 'center', width: '80px' }}>
                                      <AvatarThumb
                                        src={item.image}
                                        name={item.name}
                                        size={40}
                                        onClick={() => item.image && setSelectedPreviewImage({ url: item.image, name: item.name })}
                                      />
                                    </td>
                                    <td style={{ padding: '16px 20px', fontWeight: '600', color: '#0a385b', verticalAlign: 'middle', width: '16%' }}>
                                      {item.name || <em style={{ color: '#cbd5e1' }}>Empty</em>}
                                    </td>
                                    <td style={{ padding: '16px 20px', color: '#475569', verticalAlign: 'middle', width: '16%' }}>
                                      {item.position || <em style={{ color: '#cbd5e1' }}>Empty</em>}
                                    </td>
                                    <td style={{ padding: '16px 20px', color: '#475569', verticalAlign: 'middle', width: '13%' }}>
                                      {item.phone || <em style={{ color: '#cbd5e1' }}>Empty</em>}
                                    </td>
                                    <td style={{ padding: '16px 20px', color: '#475569', verticalAlign: 'middle', width: '15%', wordBreak: 'break-all' }}>
                                      {item.email || <em style={{ color: '#cbd5e1' }}>Empty</em>}
                                    </td>
                                    <td style={{ padding: '16px 20px', color: '#475569', verticalAlign: 'middle', width: '15%', wordBreak: 'break-all' }}>
                                      {item.linkedin ? (
                                        <a href={item.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: '#02619a', textDecoration: 'underline' }}>Link</a>
                                      ) : (
                                        <em style={{ color: '#cbd5e1' }}>Empty</em>
                                      )}
                                    </td>
                                    <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '15%' }}>
                                      <span style={{
                                        padding: '4px 10px',
                                        backgroundColor: '#eff6ff',
                                        color: '#1e40af',
                                        borderRadius: '4px',
                                        fontSize: '11px',
                                        fontWeight: '800'
                                      }}>
                                        {item.societyName}
                                      </span>
                                    </td>
                                    <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center', width: '10%' }}>
                                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                                        <button
                                          onClick={() => startInlineEditFaculty(item)}
                                          style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                          className="action-btn-hover-edit"
                                        >
                                          <Edit3 size={15} />
                                        </button>
                                        <button
                                          onClick={() => deleteFaculty(item.id)}
                                          style={{ color: '#ef4444', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                          className="action-btn-hover-delete"
                                        >
                                          <Trash2 size={15} />
                                        </button>
                                      </div>
                                    </td>
                                  </>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()}

            {execommSubTab === 'students' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
                  <div>
                    <h2 style={{ fontSize: '18px', color: '#0a385b', fontWeight: '800' }}>Manage Student Records</h2>
                    <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>List of student members and officers (Total: {students.length})</p>
                  </div>
                  <button
                    onClick={() => openAddModal('student')}
                    style={{
                      backgroundColor: '#02619a',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '30px',
                      padding: '8px 18px',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 12px rgba(2,97,154,0.15)'
                    }}
                    className="admin-add-btn"
                  >
                    <Plus size={14} /> Add Student Record
                  </button>
                </div>

                <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                          <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '70px', textAlign: 'center' }}>Profile Picture</th>
                          <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '16%' }}>Name</th>
                          <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '16%' }}>Department</th>
                          <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '8%' }}>Year</th>
                          <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '13%' }}>IEEE Member #</th>
                          <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '12%' }}>Position</th>
                          <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '13%' }}>Society</th>
                          <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', width: '14%' }}>Email</th>
                          <th style={{ padding: '12px 14px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '90px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((item, idx) => {
                          const isEditing = editingStudentId === item.id;
                          return (
                            <tr key={item.id} style={{ borderBottom: idx < students.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                              {isEditing ? (
                                <>
                                  <td style={{ padding: '10px 12px', verticalAlign: 'middle', width: '70px', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                      <AvatarThumb src={studentImage} name={studentName || 'Student'} size={38} />
                                      <label style={{
                                        fontSize: '10px',
                                        color: '#02619a',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        padding: '2px 6px',
                                        borderRadius: '4px',
                                        background: '#eff6ff',
                                        border: '1px solid #bfdbfe'
                                      }}>
                                        Change
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={async (e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                              try {
                                                const base64 = await compressImage(file);
                                                setStudentImage(base64);
                                              } catch (err) {
                                                console.error(err);
                                              }
                                            }
                                          }}
                                          style={{ display: 'none' }}
                                        />
                                      </label>
                                    </div>
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '15%' }}>
                                    <input
                                      type="text"
                                      value={studentName}
                                      onChange={(e) => setStudentName(e.target.value)}
                                      style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                    />
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '15%' }}>
                                    <input
                                      type="text"
                                      value={studentDept}
                                      onChange={(e) => setStudentDept(e.target.value)}
                                      style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                    />
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center', width: '10%' }}>
                                    <select
                                      value={studentYear}
                                      onChange={(e) => setStudentYear(e.target.value)}
                                      style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', backgroundColor: '#ffffff' }}
                                    >
                                      <option value="I">I</option>
                                      <option value="II">II</option>
                                      <option value="III">III</option>
                                      <option value="IV">IV</option>
                                    </select>
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '15%' }}>
                                    <input
                                      type="text"
                                      value={studentIeeeNumber}
                                      onChange={(e) => setStudentIeeeNumber(e.target.value)}
                                      style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                    />
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '13%' }}>
                                    <input
                                      type="text"
                                      value={studentPosition}
                                      onChange={(e) => setStudentPosition(e.target.value)}
                                      style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                    />
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '12%' }}>
                                    <select
                                      value={studentSociety}
                                      onChange={(e) => setStudentSociety(e.target.value)}
                                      style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', backgroundColor: '#ffffff' }}
                                    >
                                      <option value="IEEE KEC SB">IEEE KEC SB</option>
                                      {societies.map((s) => (
                                        <option key={s.id} value={s.name}>{s.name}</option>
                                      ))}
                                    </select>
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '15%' }}>
                                    <input type="text" value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }} />
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '12%' }}>
                                    <input type="text" value={studentPhone} onChange={(e) => setStudentPhone(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }} />
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '12%' }}>
                                    <input type="text" value={studentLinkedin} onChange={(e) => setStudentLinkedin(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }} />
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center', width: '10%' }}>
                                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                                      <button
                                        onClick={() => saveInlineStudent(item.id)}
                                        style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                      >
                                        Save
                                      </button>
                                      <button
                                        onClick={() => setEditingStudentId(null)}
                                        style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </td>
                                </>
                              ) : (
                                <>
                                  <td style={{ padding: '10px 12px', verticalAlign: 'middle', textAlign: 'center', width: '70px' }}>
                                    <AvatarThumb
                                      src={item.image}
                                      name={item.name}
                                      size={40}
                                      onClick={() => item.image && setSelectedPreviewImage({ url: item.image, name: item.name })}
                                    />
                                  </td>
                                  <td style={{ padding: '16px 20px', fontWeight: '600', color: '#0a385b', verticalAlign: 'middle', width: '15%' }}>
                                    {item.name}
                                  </td>
                                  <td style={{ padding: '16px 20px', color: '#475569', verticalAlign: 'middle', width: '15%' }}>
                                    {item.department}
                                  </td>
                                  <td style={{ padding: '16px 20px', color: '#475569', verticalAlign: 'middle', textAlign: 'center', width: '10%' }}>
                                    {item.yearOfStudy}
                                  </td>
                                  <td style={{ padding: '16px 20px', color: '#475569', verticalAlign: 'middle', width: '15%' }}>
                                    {item.ieeeNumber}
                                  </td>
                                  <td style={{ padding: '16px 20px', color: '#02619a', fontWeight: '600', verticalAlign: 'middle', width: '13%' }}>
                                    {item.position}
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', width: '12%' }}>
                                    <span style={{
                                      padding: '4px 10px',
                                      backgroundColor: '#eff6ff',
                                      color: '#1e40af',
                                      borderRadius: '4px',
                                      fontSize: '11px',
                                      fontWeight: '800'
                                    }}>
                                      {item.society}
                                    </span>
                                  </td>
                                  <td style={{ padding: '16px 20px', color: '#475569', verticalAlign: 'middle', width: '15%', wordBreak: 'break-all' }}>
                                    {item.email || <em style={{ color: '#cbd5e1' }}>Empty</em>}
                                  </td>
                                  <td style={{ padding: '16px 20px', color: '#475569', verticalAlign: 'middle', width: '12%' }}>
                                    {item.phone || <em style={{ color: '#cbd5e1' }}>Empty</em>}
                                  </td>
                                  <td style={{ padding: '16px 20px', color: '#475569', verticalAlign: 'middle', width: '12%' }}>
                                    {item.linkedin ? <a href={item.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: '#02619a', textDecoration: 'underline' }}>Link</a> : <em style={{ color: '#cbd5e1' }}>Empty</em>}
                                  </td>
                                  <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center', width: '10%' }}>
                                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                                      <button
                                        onClick={() => startInlineEditStudent(item)}
                                        style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                        className="action-btn-hover-edit"
                                      >
                                        <Edit3 size={15} />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteItem('student', item.id)}
                                        style={{ color: '#ef4444', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                        className="action-btn-hover-delete"
                                      >
                                        <Trash2 size={15} />
                                      </button>
                                    </div>
                                  </td>
                                </>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab: Execomm Society Branches Management */}
        {activeTab === 'branches' && branchData && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage ExeComm Branches & Society Pages</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Edit custom content, stats, coordinates, and rosters for all six IEEE societies.</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => {
                    localStorage.setItem(`ieee_society_data_${selectedBranchKey}_v5`, JSON.stringify(branchData));
                    setBranchSaved(true);
                    setTimeout(() => setBranchSaved(false), 3000);
                  }}
                  style={{
                    backgroundColor: '#10b981',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '30px',
                    padding: '10px 20px',
                    fontSize: '13.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 12px rgba(16,185,129,0.2)'
                  }}
                >
                  <Save size={15} /> Save Branch Details
                </button>
                <button
                  onClick={() => {
                    if (window.confirm("Are you sure you want to revert all changes for this branch to default settings? This cannot be undone.")) {
                      localStorage.removeItem(`ieee_society_data_${selectedBranchKey}_v5`);
                      const key = selectedBranchKey;
                      if (key === 'ap-s') setBranchData(JSON.parse(JSON.stringify(apsData)));
                      else if (key === 'computer-society') setBranchData(JSON.parse(JSON.stringify(computerSocietyData)));
                      else if (key === 'wie') setBranchData(JSON.parse(JSON.stringify(wieData)));
                      else if (key === 'ras') setBranchData(JSON.parse(JSON.stringify(rasData)));
                      else if (key === 'pes') setBranchData(JSON.parse(JSON.stringify(pesData)));
                      else if (key === 'comsoc') setBranchData(JSON.parse(JSON.stringify(comsocData)));
                      setBranchSaved(true);
                      setTimeout(() => setBranchSaved(false), 2000);
                    }
                  }}
                  style={{
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '30px',
                    padding: '10px 20px',
                    fontSize: '13.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 12px rgba(239,68,68,0.2)'
                  }}
                >
                  <RefreshCw size={15} /> Reset to Defaults
                </button>
              </div>
            </div>

            {branchSaved && (
              <div style={{
                padding: '12px 16px',
                backgroundColor: '#dcfce7',
                color: '#15803d',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '24px',
                border: '1px solid #bbf7d0',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <Check size={16} /> Changes successfully saved for {branchData.name}!
              </div>
            )}

            {/* Branch Selector Dropdown & Grid */}
            <div style={{ marginBottom: '28px' }}>
              <label style={{ display: 'block', fontSize: '13.5px', fontWeight: '700', color: '#334155', marginBottom: '8px' }}>Select Branch to Manage:</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[
                  { key: 'ap-s', name: 'APS (Antennas & Propagation)', color: '#000000' },
                  { key: 'computer-society', name: 'Computer Society', color: '#eab308' },
                  { key: 'wie', name: 'Women in Engineering', color: '#8e24aa' },
                  { key: 'ras', name: 'Robotics & Automation', color: '#dc2626' },
                  { key: 'pes', name: 'Power & Energy', color: '#15803d' },
                  { key: 'comsoc', name: 'Communications Society', color: '#0a385b' }
                ].map(branch => (
                  <button
                    key={branch.key}
                    onClick={() => setSelectedBranchKey(branch.key)}
                    style={{
                      padding: '10px 18px',
                      fontSize: '13px',
                      fontWeight: '700',
                      borderRadius: '8px',
                      border: selectedBranchKey === branch.key ? `2px solid ${branch.color}` : '1px solid #cbd5e1',
                      cursor: 'pointer',
                      backgroundColor: selectedBranchKey === branch.key ? `${branch.color}15` : '#f8fafc',
                      color: selectedBranchKey === branch.key ? branch.color : '#475569',
                      transition: 'all 0.2s ease',
                      boxShadow: selectedBranchKey === branch.key ? '0 4px 10px rgba(0,0,0,0.05)' : 'none'
                    }}
                  >
                    <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: branch.color, marginRight: '8px' }}></span>
                    {branch.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Sub-Tabs Selector */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '28px', flexWrap: 'wrap' }}>
              {[
                { id: 'general', label: 'General & Colors' },
                { id: 'about', label: 'About & Stats' },
                { id: 'faculty-leadership', label: 'Faculty & Leaders' },
                { id: 'rosters', label: 'Rosters & Members' },
                { id: 'gallery-contact', label: 'Gallery & Contact' },
                { id: 'milestones', label: 'Milestones & Achievements' }
              ].map(subTab => (
                <button
                  key={subTab.id}
                  onClick={() => setBranchSubTab(subTab.id)}
                  style={{
                    padding: '8px 16px',
                    fontSize: '13px',
                    fontWeight: '700',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    backgroundColor: branchSubTab === subTab.id ? '#0a385b' : '#f1f5f9',
                    color: branchSubTab === subTab.id ? '#ffffff' : '#475569',
                    transition: 'all 0.2s'
                  }}
                >
                  {subTab.label}
                </button>
              ))}
            </div>

            {/* Sub-Tab 1: General Settings */}
            {branchSubTab === 'general' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Society Full Name:</label>
                    <input
                      type="text"
                      value={branchData.name || ''}
                      onChange={(e) => setBranchData({ ...branchData, name: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Motto / Slogan:</label>
                    <input
                      type="text"
                      value={branchData.motto || ''}
                      onChange={(e) => setBranchData({ ...branchData, motto: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Brief Description:</label>
                  <textarea
                    rows="3"
                    value={branchData.description || ''}
                    onChange={(e) => setBranchData({ ...branchData, description: e.target.value })}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Primary Theme Color (HEX):</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="color"
                        value={branchData.theme?.primary || '#00629B'}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          theme: { ...branchData.theme, primary: e.target.value }
                        })}
                        style={{ width: '42px', height: '42px', padding: '0', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      />
                      <input
                        type="text"
                        value={branchData.theme?.primary || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          theme: { ...branchData.theme, primary: e.target.value }
                        })}
                        style={{ flexGrow: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Secondary Theme Color (HEX):</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="color"
                        value={branchData.theme?.secondary || '#ffffff'}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          theme: { ...branchData.theme, secondary: e.target.value }
                        })}
                        style={{ width: '42px', height: '42px', padding: '0', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      />
                      <input
                        type="text"
                        value={branchData.theme?.secondary || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          theme: { ...branchData.theme, secondary: e.target.value }
                        })}
                        style={{ flexGrow: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Badge Background Color (HEX):</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="color"
                        value={branchData.theme?.badgeBg || branchData.theme?.secondary || '#ffffff'}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          theme: { ...branchData.theme, badgeBg: e.target.value }
                        })}
                        style={{ width: '42px', height: '42px', padding: '0', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      />
                      <input
                        type="text"
                        value={branchData.theme?.badgeBg || ''}
                        placeholder={branchData.theme?.secondary || '#ffffff'}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          theme: { ...branchData.theme, badgeBg: e.target.value }
                        })}
                        style={{ flexGrow: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Badge Text Color (HEX):</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="color"
                        value={branchData.theme?.badgeText || '#ffffff'}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          theme: { ...branchData.theme, badgeText: e.target.value }
                        })}
                        style={{ width: '42px', height: '42px', padding: '0', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      />
                      <input
                        type="text"
                        value={branchData.theme?.badgeText || ''}
                        placeholder="#ffffff"
                        onChange={(e) => setBranchData({
                          ...branchData,
                          theme: { ...branchData.theme, badgeText: e.target.value }
                        })}
                        style={{ flexGrow: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Stats Box Background (HEX):</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="color"
                        value={branchData.theme?.statsBg || '#f8fafc'}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          theme: { ...branchData.theme, statsBg: e.target.value }
                        })}
                        style={{ width: '42px', height: '42px', padding: '0', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
                      />
                      <input
                        type="text"
                        value={branchData.theme?.statsBg || ''}
                        placeholder="e.g. #f1f5f9"
                        onChange={(e) => setBranchData({
                          ...branchData,
                          theme: { ...branchData.theme, statsBg: e.target.value }
                        })}
                        style={{ flexGrow: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Hero Image URL:</label>
                    <input
                      type="text"
                      value={branchData.heroImage || ''}
                      onChange={(e) => setBranchData({ ...branchData, heroImage: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Hero Video URL (Vimeo/CDN looped mp4):</label>
                    <input
                      type="text"
                      value={branchData.heroVideo || ''}
                      onChange={(e) => setBranchData({ ...branchData, heroVideo: e.target.value })}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Sub-Tab 2: About & Stats */}
            {branchSubTab === 'about' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Detailed Overview Field */}
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>About the Society (Detailed Multi-Paragraph Overview):</label>
                  <textarea
                    rows="6"
                    value={branchData.about?.overview || ''}
                    onChange={(e) => setBranchData({
                      ...branchData,
                      about: { ...branchData.about, overview: e.target.value }
                    })}
                    placeholder="Provide a detailed overview of the society branch. Use double line breaks (Enter key twice) to start new paragraphs."
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', resize: 'vertical', fontFamily: 'inherit', lineHeight: '1.5', fontSize: '13.5px' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Mission Statement:</label>
                    <textarea
                      rows="3"
                      value={branchData.about?.mission || ''}
                      onChange={(e) => setBranchData({
                        ...branchData,
                        about: { ...branchData.about, mission: e.target.value }
                      })}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Vision Statement:</label>
                    <textarea
                      rows="3"
                      value={branchData.about?.vision || ''}
                      onChange={(e) => setBranchData({
                        ...branchData,
                        about: { ...branchData.about, vision: e.target.value }
                      })}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
                    />
                  </div>
                </div>

                {/* Objectives Checklist Manager */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <label style={{ fontSize: '13px', fontWeight: '700', color: '#475569' }}>Key Objectives:</label>
                    <button
                      onClick={() => {
                        const objectives = branchData.about?.objectives ? [...branchData.about.objectives] : [];
                        objectives.push("New objective statement...");
                        setBranchData({
                          ...branchData,
                          about: { ...branchData.about, objectives }
                        });
                      }}
                      style={{ padding: '4px 10px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e0f2fe', color: '#0369a1' }}
                    >
                      + Add Objective
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {branchData.about?.objectives && branchData.about.objectives.map((obj, index) => (
                      <div key={index} style={{ display: 'flex', gap: '8px' }}>
                        <input
                          type="text"
                          value={obj || ''}
                          onChange={(e) => {
                            const objectives = [...branchData.about.objectives];
                            objectives[index] = e.target.value;
                            setBranchData({
                              ...branchData,
                              about: { ...branchData.about, objectives }
                            });
                          }}
                          style={{ flexGrow: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                        />
                        <button
                          onClick={() => {
                            const objectives = branchData.about.objectives.filter((_, i) => i !== index);
                            setBranchData({
                              ...branchData,
                              about: { ...branchData.about, objectives }
                            });
                          }}
                          style={{ padding: '8px 12px', border: 'none', borderRadius: '6px', cursor: 'pointer', backgroundColor: '#fee2e2', color: '#ef4444' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Statistics Counter Fields */}
                <div>
                  <label style={{ display: 'block', fontSize: '13.5px', fontWeight: '800', color: '#0a385b', borderTop: '1px solid #f1f5f9', paddingTop: '16px', marginBottom: '12px' }}>Statistics Counters</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Members Count:</label>
                      <input
                        type="text"
                        value={branchData.statistics?.members || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          statistics: { ...branchData.statistics, members: e.target.value }
                        })}
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Events Count:</label>
                      <input
                        type="text"
                        value={branchData.statistics?.events || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          statistics: { ...branchData.statistics, events: e.target.value }
                        })}
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Awards Count:</label>
                      <input
                        type="text"
                        value={branchData.statistics?.awards || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          statistics: { ...branchData.statistics, awards: e.target.value }
                        })}
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Projects Count:</label>
                      <input
                        type="text"
                        value={branchData.statistics?.projects || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          statistics: { ...branchData.statistics, projects: e.target.value }
                        })}
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Flagship Initiatives Section */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '20px', marginTop: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '14.5px', fontWeight: '800', color: '#0a385b', margin: 0 }}>
                      Manage Flagship Initiatives ({branchData.initiatives ? branchData.initiatives.length : 0} items)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const initiatives = branchData.initiatives ? [...branchData.initiatives] : [];
                        initiatives.push({ title: 'New Initiative', description: '', icon: 'Cpu', tag: '' });
                        setBranchData({ ...branchData, initiatives });
                      }}
                      style={{ padding: '6px 12px', fontSize: '12.2px', fontWeight: '700', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e2fbe8', color: '#15803d' }}
                    >
                      + Add Initiative
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {branchData.initiatives && branchData.initiatives.map((initiative, idx) => (
                      <div key={idx} style={{ padding: '20px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <h4 style={{ fontSize: '13.5px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Initiative #{idx + 1}</h4>
                          <button
                            type="button"
                            onClick={() => {
                              const initiatives = branchData.initiatives.filter((_, i) => i !== idx);
                              setBranchData({ ...branchData, initiatives });
                            }}
                            style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}
                            title="Delete Initiative"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Title:</label>
                            <input
                              type="text"
                              value={initiative.title || ''}
                              onChange={(e) => {
                                const initiatives = [...branchData.initiatives];
                                initiatives[idx].title = e.target.value;
                                setBranchData({ ...branchData, initiatives });
                              }}
                              style={{ width: '100%', padding: '8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Icon:</label>
                            <select
                              value={initiative.icon || 'Cpu'}
                              onChange={(e) => {
                                const initiatives = [...branchData.initiatives];
                                initiatives[idx].icon = e.target.value;
                                setBranchData({ ...branchData, initiatives });
                              }}
                              style={{ width: '100%', padding: '8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff' }}
                            >
                              {['Cpu', 'Network', 'Zap', 'Heart', 'Code', 'Globe', 'Award', 'Users'].map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Tag (e.g. Skill Dev):</label>
                            <input
                              type="text"
                              value={initiative.tag || ''}
                              onChange={(e) => {
                                const initiatives = [...branchData.initiatives];
                                initiatives[idx].tag = e.target.value;
                                setBranchData({ ...branchData, initiatives });
                              }}
                              style={{ width: '100%', padding: '8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                            />
                          </div>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Description:</label>
                          <textarea
                            rows="2"
                            value={initiative.description || ''}
                            onChange={(e) => {
                              const initiatives = [...branchData.initiatives];
                              initiatives[idx].description = e.target.value;
                              setBranchData({ ...branchData, initiatives });
                            }}
                            style={{ width: '100%', padding: '8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', resize: 'vertical', fontFamily: 'inherit' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Advisor & Coordinator Messages */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '20px', marginTop: '10px' }}>
                  <label style={{ display: 'block', fontSize: '14.5px', fontWeight: '800', color: '#0a385b', marginBottom: '12px' }}>Leadership Messages</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Faculty Advisor Message:</label>
                      <textarea
                        rows="4"
                        value={branchData.advisorMessage || ''}
                        onChange={(e) => setBranchData({ ...branchData, advisorMessage: e.target.value })}
                        placeholder="Message from Faculty Advisor..."
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', resize: 'vertical', fontFamily: 'inherit', fontSize: '13px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Student Coordinator Message:</label>
                      <textarea
                        rows="4"
                        value={branchData.coordinatorMessage || ''}
                        onChange={(e) => setBranchData({ ...branchData, coordinatorMessage: e.target.value })}
                        placeholder="Message from Student Coordinator..."
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', resize: 'vertical', fontFamily: 'inherit', fontSize: '13px' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Benefits of Joining */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '20px', marginTop: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '14.5px', fontWeight: '800', color: '#0a385b', margin: 0 }}>Society Benefits</label>
                    <button
                      type="button"
                      onClick={() => {
                        const benefits = branchData.benefits ? [...branchData.benefits] : [];
                        benefits.push("New benefit item...");
                        setBranchData({ ...branchData, benefits });
                      }}
                      style={{ padding: '4px 10px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e0f2fe', color: '#0369a1' }}
                    >
                      + Add Benefit
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {branchData.benefits && branchData.benefits.map((benefit, index) => (
                      <div key={index} style={{ display: 'flex', gap: '8px' }}>
                        <input
                          type="text"
                          value={benefit || ''}
                          onChange={(e) => {
                            const benefits = [...branchData.benefits];
                            benefits[index] = e.target.value;
                            setBranchData({ ...branchData, benefits });
                          }}
                          style={{ flexGrow: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const benefits = branchData.benefits.filter((_, i) => i !== index);
                            setBranchData({ ...branchData, benefits });
                          }}
                          style={{ padding: '8px 12px', border: 'none', borderRadius: '6px', cursor: 'pointer', backgroundColor: '#fee2e2', color: '#ef4444' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Signature Events */}
                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '20px', marginTop: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '14.5px', fontWeight: '800', color: '#0a385b', margin: 0 }}>Signature Events & Flagship Activities</label>
                    <button
                      type="button"
                      onClick={() => {
                        const signatureEvents = branchData.signatureEvents ? [...branchData.signatureEvents] : [];
                        signatureEvents.push({ icon: 'Award', title: 'New Signature Event', description: '' });
                        setBranchData({ ...branchData, signatureEvents });
                      }}
                      style={{ padding: '6px 12px', fontSize: '12.2px', fontWeight: '700', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e2fbe8', color: '#15803d' }}
                    >
                      + Add Signature Event
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {branchData.signatureEvents && branchData.signatureEvents.map((evt, idx) => (
                      <div key={idx} style={{ padding: '20px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <h4 style={{ fontSize: '13px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Signature Event #{idx + 1}</h4>
                          <button
                            type="button"
                            onClick={() => {
                              const signatureEvents = branchData.signatureEvents.filter((_, i) => i !== idx);
                              setBranchData({ ...branchData, signatureEvents });
                            }}
                            style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}
                            title="Delete Signature Event"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '12px', marginBottom: '12px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Icon (Emoji):</label>
                            <input
                              type="text"
                              value={evt.icon || 'Award'}
                              onChange={(e) => {
                                const signatureEvents = [...branchData.signatureEvents];
                                signatureEvents[idx].icon = e.target.value;
                                setBranchData({ ...branchData, signatureEvents });
                              }}
                              style={{ width: '100%', padding: '8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Title:</label>
                            <input
                              type="text"
                              value={evt.title || ''}
                              onChange={(e) => {
                                const signatureEvents = [...branchData.signatureEvents];
                                signatureEvents[idx].title = e.target.value;
                                setBranchData({ ...branchData, signatureEvents });
                              }}
                              style={{ width: '100%', padding: '8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                            />
                          </div>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Description:</label>
                          <textarea
                            rows="2"
                            value={evt.description || ''}
                            onChange={(e) => {
                              const signatureEvents = [...branchData.signatureEvents];
                              signatureEvents[idx].description = e.target.value;
                              setBranchData({ ...branchData, signatureEvents });
                            }}
                            style={{ width: '100%', padding: '8px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', resize: 'vertical', fontFamily: 'inherit' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* Sub-Tab 3: Faculty & Leaders */}
            {branchSubTab === 'faculty-leadership' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                
                {/* Faculty Advisor Section */}
                <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                  <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '800', marginBottom: '16px' }}>Faculty In-Charge Details</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
                      {branchData.facultyIncharge?.photo ? (
                        <img src={branchData.facultyIncharge.photo} alt="Faculty Incharge" style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #cbd5e1' }} />
                      ) : (
                        <div style={{ width: '120px', height: '120px', borderRadius: '50%', backgroundColor: '#cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}>No Photo</div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (file) {
                            try {
                              const base64 = await compressImage(file);
                              setBranchData({
                                ...branchData,
                                facultyIncharge: { ...branchData.facultyIncharge, photo: base64 }
                              });
                            } catch (err) {
                              console.error(err);
                            }
                          }
                        }}
                        style={{ fontSize: '11px', width: '150px' }}
                      />
                      <input
                        type="text"
                        placeholder="Or paste photo URL..."
                        value={branchData.facultyIncharge?.photo || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          facultyIncharge: { ...branchData.facultyIncharge, photo: e.target.value }
                        })}
                        style={{ width: '100%', padding: '6px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Name:</label>
                        <input
                          type="text"
                          value={branchData.facultyIncharge?.name || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            facultyIncharge: { ...branchData.facultyIncharge, name: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Position:</label>
                        <input
                          type="text"
                          value={branchData.facultyIncharge?.position || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            facultyIncharge: { ...branchData.facultyIncharge, position: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Department:</label>
                        <input
                          type="text"
                          value={branchData.facultyIncharge?.department || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            facultyIncharge: { ...branchData.facultyIncharge, department: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Phone Number:</label>
                        <input
                          type="text"
                          value={branchData.facultyIncharge?.phone || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            facultyIncharge: { ...branchData.facultyIncharge, phone: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        />
                      </div>
                      <div style={{ gridColumn: 'span 2' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Email Address:</label>
                        <input
                          type="email"
                          value={branchData.facultyIncharge?.email || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            facultyIncharge: { ...branchData.facultyIncharge, email: e.target.value }
                          })}
                          style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Leadership (Chairman & Vice Chairman) Section */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  
                  {/* Chairman Card */}
                  <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ fontSize: '14.5px', color: '#0a385b', fontWeight: '800', marginBottom: '16px' }}>Chairman Profile</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        {branchData.chairman?.photo ? (
                          <img src={branchData.chairman.photo} alt="Chairman" style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '60px', height: '60px', borderRadius: '8px', backgroundColor: '#cbd5e1' }} />
                        )}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files[0];
                              if (file) {
                                try {
                                  const base64 = await compressImage(file);
                                  setBranchData({
                                    ...branchData,
                                    chairman: { ...branchData.chairman, photo: base64 }
                                  });
                                } catch (err) {
                                  console.error(err);
                                }
                              }
                            }}
                            style={{ fontSize: '10px', width: '140px' }}
                          />
                          <input
                            type="text"
                            placeholder="Photo URL"
                            value={branchData.chairman?.photo || ''}
                            onChange={(e) => setBranchData({
                              ...branchData,
                              chairman: { ...branchData.chairman, photo: e.target.value }
                            })}
                            style={{ width: '140px', padding: '4px', fontSize: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                          />
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <input
                          type="text"
                          placeholder="Name"
                          value={branchData.chairman?.name || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            chairman: { ...branchData.chairman, name: e.target.value }
                          })}
                          style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                        />
                        <input
                          type="text"
                          placeholder="Position"
                          value={branchData.chairman?.position || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            chairman: { ...branchData.chairman, position: e.target.value }
                          })}
                          style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                        />
                        <input
                          type="text"
                          placeholder="Year (e.g. IV Year)"
                          value={branchData.chairman?.year || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            chairman: { ...branchData.chairman, year: e.target.value }
                          })}
                          style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                        />
                        <input
                          type="text"
                          placeholder="Department"
                          value={branchData.chairman?.department || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            chairman: { ...branchData.chairman, department: e.target.value }
                          })}
                          style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Vice Chairman Card */}
                  <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ fontSize: '14.5px', color: '#0a385b', fontWeight: '800', marginBottom: '16px' }}>Vice Chairman Profile</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        {branchData.viceChairman?.photo ? (
                          <img src={branchData.viceChairman.photo} alt="Vice Chairman" style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '60px', height: '60px', borderRadius: '8px', backgroundColor: '#cbd5e1' }} />
                        )}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files[0];
                              if (file) {
                                try {
                                  const base64 = await compressImage(file);
                                  setBranchData({
                                    ...branchData,
                                    viceChairman: { ...branchData.viceChairman, photo: base64 }
                                  });
                                } catch (err) {
                                  console.error(err);
                                }
                              }
                            }}
                            style={{ fontSize: '10px', width: '140px' }}
                          />
                          <input
                            type="text"
                            placeholder="Photo URL"
                            value={branchData.viceChairman?.photo || ''}
                            onChange={(e) => setBranchData({
                              ...branchData,
                              viceChairman: { ...branchData.viceChairman, photo: e.target.value }
                            })}
                            style={{ width: '140px', padding: '4px', fontSize: '10px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                          />
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <input
                          type="text"
                          placeholder="Name"
                          value={branchData.viceChairman?.name || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            viceChairman: { ...branchData.viceChairman, name: e.target.value }
                          })}
                          style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                        />
                        <input
                          type="text"
                          placeholder="Position"
                          value={branchData.viceChairman?.position || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            viceChairman: { ...branchData.viceChairman, position: e.target.value }
                          })}
                          style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                        />
                        <input
                          type="text"
                          placeholder="Year (e.g. IV Year)"
                          value={branchData.viceChairman?.year || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            viceChairman: { ...branchData.viceChairman, year: e.target.value }
                          })}
                          style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                        />
                        <input
                          type="text"
                          placeholder="Department"
                          value={branchData.viceChairman?.department || ''}
                          onChange={(e) => setBranchData({
                            ...branchData,
                            viceChairman: { ...branchData.viceChairman, department: e.target.value }
                          })}
                          style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                        />
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* Sub-Tab 4: Rosters & Members */}
            {branchSubTab === 'rosters' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                
                {/* Office Bearers List */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Office Bearers List</h3>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const colName = window.prompt("Enter new column name for Office Bearers:");
                          if (colName && colName.trim()) {
                            const customCols = branchData.officeBearersCustomCols ? [...branchData.officeBearersCustomCols] : [];
                            if (customCols.includes(colName.trim())) {
                              alert("Column already exists!");
                              return;
                            }
                            customCols.push(colName.trim());
                            setBranchData({ ...branchData, officeBearersCustomCols: customCols });
                          }
                        }}
                        style={{ padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', border: '1px solid #cbd5e1', borderRadius: '4px', backgroundColor: '#ffffff', color: '#475569' }}
                      >
                        + Add Column
                      </button>
                      <button
                        onClick={() => {
                          const officeBearers = branchData.officeBearers ? [...branchData.officeBearers] : [];
                          officeBearers.unshift({
                            name: "New Roster...",
                            position: "Secretary",
                            year: "III Year",
                            department: "ECE Department",
                            photo: "https://i.pravatar.cc/300?img=15",
                            ieeeMembershipNo: "",
                            customFields: {}
                          });
                          setBranchData({ ...branchData, officeBearers });
                        }}
                        style={{ padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e2fbe8', color: '#15803d' }}
                      >
                        + Add Office Bearer
                      </button>
                    </div>
                  </div>

                  <div style={{ maxHeight: '420px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #cbd5e1' }}>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>Photo</th>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>Name</th>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>Position</th>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>Year</th>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>Department</th>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>IEEE No</th>
                          {branchData.officeBearersCustomCols && branchData.officeBearersCustomCols.map((col, cIdx) => (
                            <th key={cIdx} style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {col}
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (window.confirm(`Are you sure you want to delete the column "${col}"?`)) {
                                      const customCols = branchData.officeBearersCustomCols.filter(c => c !== col);
                                      const officeBearers = branchData.officeBearers.map(item => {
                                        const cleaned = { ...item };
                                        if (cleaned.customFields) {
                                          delete cleaned.customFields[col];
                                        }
                                        return cleaned;
                                      });
                                      setBranchData({ ...branchData, officeBearersCustomCols: customCols, officeBearers });
                                    }
                                  }}
                                  style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}
                                  title="Delete Column"
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            </th>
                          ))}
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b', textAlign: 'center' }}>Remove</th>
                        </tr>
                      </thead>
                      <tbody>
                        {branchData.officeBearers && branchData.officeBearers.map((ob, index) => (
                          <tr key={index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '8px 12px' }}>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <img src={ob.photo} alt={ob.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={async (e) => {
                                      const file = e.target.files[0];
                                      if (file) {
                                        try {
                                          const base64 = await compressImage(file);
                                          const officeBearers = [...branchData.officeBearers];
                                          officeBearers[index].photo = base64;
                                          setBranchData({ ...branchData, officeBearers });
                                        } catch (err) {
                                          console.error(err);
                                        }
                                      }
                                    }}
                                    style={{ fontSize: '9px', width: '80px' }}
                                  />
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '8px 12px' }}>
                              <input
                                type="text"
                                value={ob.name || ''}
                                onChange={(e) => {
                                  const officeBearers = [...branchData.officeBearers];
                                  officeBearers[index].name = e.target.value;
                                  setBranchData({ ...branchData, officeBearers });
                                }}
                                style={{ width: '90%', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                              />
                            </td>
                            <td style={{ padding: '8px 12px' }}>
                              <input
                                type="text"
                                value={ob.position || ''}
                                onChange={(e) => {
                                  const officeBearers = [...branchData.officeBearers];
                                  officeBearers[index].position = e.target.value;
                                  setBranchData({ ...branchData, officeBearers });
                                }}
                                style={{ width: '90%', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                              />
                            </td>
                            <td style={{ padding: '8px 12px' }}>
                              <input
                                type="text"
                                value={ob.year || ''}
                                onChange={(e) => {
                                  const officeBearers = [...branchData.officeBearers];
                                  officeBearers[index].year = e.target.value;
                                  setBranchData({ ...branchData, officeBearers });
                                }}
                                style={{ width: '80px', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                              />
                            </td>
                            <td style={{ padding: '8px 12px' }}>
                              <input
                                type="text"
                                value={ob.department || ''}
                                onChange={(e) => {
                                  const officeBearers = [...branchData.officeBearers];
                                  officeBearers[index].department = e.target.value;
                                  setBranchData({ ...branchData, officeBearers });
                                }}
                                style={{ width: '90%', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                              />
                            </td>
                            <td style={{ padding: '8px 12px' }}>
                              <input
                                type="text"
                                placeholder="IEEE Membership No"
                                value={ob.ieeeMembershipNo || ''}
                                onChange={(e) => {
                                  const officeBearers = [...branchData.officeBearers];
                                  officeBearers[index].ieeeMembershipNo = e.target.value;
                                  setBranchData({ ...branchData, officeBearers });
                                }}
                                style={{ width: '120px', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                              />
                            </td>
                            {branchData.officeBearersCustomCols && branchData.officeBearersCustomCols.map((col, cIdx) => (
                              <td key={cIdx} style={{ padding: '8px 12px' }}>
                                <input
                                  type="text"
                                  placeholder={col}
                                  value={(ob.customFields && ob.customFields[col]) || ''}
                                  onChange={(e) => {
                                    const officeBearers = [...branchData.officeBearers];
                                    if (!officeBearers[index].customFields) {
                                      officeBearers[index].customFields = {};
                                    }
                                    officeBearers[index].customFields[col] = e.target.value;
                                    setBranchData({ ...branchData, officeBearers });
                                  }}
                                  style={{ width: '90%', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                                />
                              </td>
                            ))}
                            <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                              <button
                                onClick={() => {
                                  const officeBearers = branchData.officeBearers.filter((_, i) => i !== index);
                                  setBranchData({ ...branchData, officeBearers });
                                }}
                                style={{ border: 'none', borderRadius: '4px', padding: '6px 8px', cursor: 'pointer', backgroundColor: '#fee2e2', color: '#ef4444' }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Committee Members List */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Committee Members List</h3>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const colName = window.prompt("Enter new column name for Committee Members:");
                          if (colName && colName.trim()) {
                            const customCols = branchData.membersCustomCols ? [...branchData.membersCustomCols] : [];
                            if (customCols.includes(colName.trim())) {
                              alert("Column already exists!");
                              return;
                            }
                            customCols.push(colName.trim());
                            setBranchData({ ...branchData, membersCustomCols: customCols });
                          }
                        }}
                        style={{ padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', border: '1px solid #cbd5e1', borderRadius: '4px', backgroundColor: '#ffffff', color: '#475569' }}
                      >
                        + Add Column
                      </button>
                      <button
                        onClick={() => {
                          const members = branchData.members ? [...branchData.members] : [];
                          members.unshift({
                            name: "New Member...",
                            year: "II Year",
                            department: "ECE Department",
                            photo: "https://i.pravatar.cc/300?img=22",
                            socials: { linkedin: "#", instagram: "#", facebook: "#" },
                            ieeeMembershipNo: "",
                            customFields: {}
                          });
                          setBranchData({ ...branchData, members });
                        }}
                        style={{ padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e2fbe8', color: '#15803d' }}
                      >
                        + Add Committee Member
                      </button>
                    </div>
                  </div>

                  <div style={{ maxHeight: '420px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #cbd5e1' }}>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>Photo</th>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>Name</th>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>Year</th>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>Department</th>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>IEEE No</th>
                          {branchData.membersCustomCols && branchData.membersCustomCols.map((col, cIdx) => (
                            <th key={cIdx} style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {col}
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (window.confirm(`Are you sure you want to delete the column "${col}"?`)) {
                                      const customCols = branchData.membersCustomCols.filter(c => c !== col);
                                      const members = branchData.members.map(item => {
                                        const cleaned = { ...item };
                                        if (cleaned.customFields) {
                                          delete cleaned.customFields[col];
                                        }
                                        return cleaned;
                                      });
                                      setBranchData({ ...branchData, membersCustomCols: customCols, members });
                                    }
                                  }}
                                  style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', padding: 0 }}
                                  title="Delete Column"
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            </th>
                          ))}
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b' }}>Social Profiles (LN / IG / FB)</th>
                          <th style={{ padding: '12px', fontWeight: '700', color: '#0a385b', textAlign: 'center' }}>Remove</th>
                        </tr>
                      </thead>
                      <tbody>
                        {branchData.members && branchData.members.map((mem, index) => (
                          <tr key={index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '8px 12px' }}>
                              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <img src={mem.photo} alt={mem.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={async (e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                      try {
                                        const base64 = await compressImage(file);
                                        const members = [...branchData.members];
                                        members[index].photo = base64;
                                        setBranchData({ ...branchData, members });
                                      } catch (err) {
                                        console.error(err);
                                      }
                                    }
                                  }}
                                  style={{ fontSize: '9px', width: '80px' }}
                                />
                              </div>
                            </td>
                            <td style={{ padding: '8px 12px' }}>
                              <input
                                type="text"
                                value={mem.name || ''}
                                onChange={(e) => {
                                  const members = [...branchData.members];
                                  members[index].name = e.target.value;
                                  setBranchData({ ...branchData, members });
                                }}
                                style={{ width: '90%', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                              />
                            </td>
                            <td style={{ padding: '8px 12px' }}>
                              <input
                                type="text"
                                value={mem.year || ''}
                                onChange={(e) => {
                                  const members = [...branchData.members];
                                  members[index].year = e.target.value;
                                  setBranchData({ ...branchData, members });
                                }}
                                style={{ width: '80px', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                              />
                            </td>
                            <td style={{ padding: '8px 12px' }}>
                              <input
                                type="text"
                                value={mem.department || ''}
                                onChange={(e) => {
                                  const members = [...branchData.members];
                                  members[index].department = e.target.value;
                                  setBranchData({ ...branchData, members });
                                }}
                                style={{ width: '90%', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                              />
                            </td>
                            <td style={{ padding: '8px 12px' }}>
                              <input
                                type="text"
                                placeholder="IEEE Membership No"
                                value={mem.ieeeMembershipNo || ''}
                                onChange={(e) => {
                                  const members = [...branchData.members];
                                  members[index].ieeeMembershipNo = e.target.value;
                                  setBranchData({ ...branchData, members });
                                }}
                                style={{ width: '120px', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                              />
                            </td>
                            {branchData.membersCustomCols && branchData.membersCustomCols.map((col, cIdx) => (
                              <td key={cIdx} style={{ padding: '8px 12px' }}>
                                <input
                                  type="text"
                                  placeholder={col}
                                  value={(mem.customFields && mem.customFields[col]) || ''}
                                  onChange={(e) => {
                                    const members = [...branchData.members];
                                    if (!members[index].customFields) {
                                      members[index].customFields = {};
                                    }
                                    members[index].customFields[col] = e.target.value;
                                    setBranchData({ ...branchData, members });
                                  }}
                                  style={{ width: '90%', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                                />
                              </td>
                            ))}
                            <td style={{ padding: '8px 12px' }}>
                              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                <input
                                  type="text"
                                  placeholder="LinkedIn"
                                  value={mem.socials?.linkedin || ''}
                                  onChange={(e) => {
                                    const members = [...branchData.members];
                                    members[index].socials = { ...members[index].socials, linkedin: e.target.value };
                                    setBranchData({ ...branchData, members });
                                  }}
                                  style={{ width: '90px', padding: '4px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                                />
                                <input
                                  type="text"
                                  placeholder="Instagram"
                                  value={mem.socials?.instagram || ''}
                                  onChange={(e) => {
                                    const members = [...branchData.members];
                                    members[index].socials = { ...members[index].socials, instagram: e.target.value };
                                    setBranchData({ ...branchData, members });
                                  }}
                                  style={{ width: '90px', padding: '4px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                                />
                                <input
                                  type="text"
                                  placeholder="Facebook"
                                  value={mem.socials?.facebook || ''}
                                  onChange={(e) => {
                                    const members = [...branchData.members];
                                    members[index].socials = { ...members[index].socials, facebook: e.target.value };
                                    setBranchData({ ...branchData, members });
                                  }}
                                  style={{ width: '90px', padding: '4px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                                />
                              </div>
                            </td>
                            <td style={{ padding: '8px 12px', textAlign: 'center' }}>
                              <button
                                onClick={() => {
                                  const members = branchData.members.filter((_, i) => i !== index);
                                  setBranchData({ ...branchData, members });
                                }}
                                style={{ border: 'none', borderRadius: '4px', padding: '6px 8px', cursor: 'pointer', backgroundColor: '#fee2e2', color: '#ef4444' }}
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* Sub-Tab 5: Gallery & Contact */}
            {branchSubTab === 'gallery-contact' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                
                {/* Masonry Gallery Manager */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '800', margin: 0 }}>
                      Edit Gallery Photos ({branchData.gallery ? branchData.gallery.length : 0} items)
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        const gallery = branchData.gallery ? [...branchData.gallery] : [];
                        gallery.push({ url: '', caption: 'New Gallery Photo' });
                        setBranchData({ ...branchData, gallery });
                      }}
                      style={{
                        backgroundColor: '#02619a',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 12px',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 2px 5px rgba(2,97,154,0.2)'
                      }}
                    >
                      <Plus size={14} /> Add Gallery Photo
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    {branchData.gallery && branchData.gallery.map((img, idx) => (
                      <div key={idx} style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div style={{ width: '80px', height: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#cbd5e1', borderRadius: '6px', overflow: 'hidden', flexShrink: 0 }}>
                          {img.url ? (
                            <img src={img.url} alt={`Gallery ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <span style={{ fontSize: '11px', color: '#475569' }}>No Image</span>
                          )}
                        </div>
                        <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={async (e) => {
                                const file = e.target.files[0];
                                if (file) {
                                  try {
                                    const base64 = await compressImage(file);
                                    const gallery = [...branchData.gallery];
                                    gallery[idx].url = base64;
                                    setBranchData({ ...branchData, gallery });
                                  } catch (err) {
                                    console.error(err);
                                  }
                                }
                              }}
                              style={{ fontSize: '10px', width: '130px' }}
                            />
                            <input
                              type="text"
                              placeholder="Photo URL"
                              value={img.url || ''}
                              onChange={(e) => {
                                const gallery = [...branchData.gallery];
                                gallery[idx].url = e.target.value;
                                setBranchData({ ...branchData, gallery });
                              }}
                              style={{ flexGrow: 1, padding: '4px 6px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                            />
                          </div>
                          <input
                            type="text"
                            placeholder="Caption / Description"
                            value={img.caption || ''}
                            onChange={(e) => {
                              const gallery = [...branchData.gallery];
                              gallery[idx].caption = e.target.value;
                              setBranchData({ ...branchData, gallery });
                            }}
                            style={{ padding: '6px 10px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const gallery = branchData.gallery.filter((_, i) => i !== idx);
                            setBranchData({ ...branchData, gallery });
                          }}
                          style={{
                            padding: '8px',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            backgroundColor: '#fee2e2',
                            color: '#ef4444',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                          title="Delete Photo"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Contact Coordinates */}
                <div>
                  <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '800', borderTop: '1px solid #f1f5f9', paddingTop: '16px', marginBottom: '14px' }}>Contact Coordinates & Social Portals</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Email Address:</label>
                      <input
                        type="email"
                        value={branchData.contact?.email || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          contact: { ...branchData.contact, email: e.target.value }
                        })}
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Phone Number:</label>
                      <input
                        type="text"
                        value={branchData.contact?.phone || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          contact: { ...branchData.contact, phone: e.target.value }
                        })}
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                      />
                    </div>
                  </div>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Physical Office Location:</label>
                    <input
                      type="text"
                      value={branchData.contact?.location || ''}
                      onChange={(e) => setBranchData({
                        ...branchData,
                        contact: { ...branchData.contact, location: e.target.value }
                      })}
                      style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>LinkedIn:</label>
                      <input
                        type="text"
                        value={branchData.contact?.socials?.linkedin || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          contact: {
                            ...branchData.contact,
                            socials: { ...branchData.contact.socials, linkedin: e.target.value }
                          }
                        })}
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Instagram:</label>
                      <input
                        type="text"
                        value={branchData.contact?.socials?.instagram || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          contact: {
                            ...branchData.contact,
                            socials: { ...branchData.contact.socials, instagram: e.target.value }
                          }
                        })}
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Facebook:</label>
                      <input
                        type="text"
                        value={branchData.contact?.socials?.facebook || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          contact: {
                            ...branchData.contact,
                            socials: { ...branchData.contact.socials, facebook: e.target.value }
                          }
                        })}
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Official Website:</label>
                      <input
                        type="text"
                        value={branchData.contact?.socials?.website || ''}
                        onChange={(e) => setBranchData({
                          ...branchData,
                          contact: {
                            ...branchData.contact,
                            socials: { ...branchData.contact.socials, website: e.target.value }
                          }
                        })}
                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                      />
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* Sub-Tab 6: Milestones & Achievements */}
            {branchSubTab === 'milestones' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '800', margin: 0 }}>
                      Edit Milestones & Achievements ({branchData.milestones ? branchData.milestones.length : 0} items)
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        const milestones = branchData.milestones ? [...branchData.milestones] : [];
                        milestones.push({ title: 'New Milestone', date: '2026', description: 'Describe the milestone achievement here.', image: '' });
                        setBranchData({ ...branchData, milestones });
                      }}
                      style={{
                        backgroundColor: '#02619a',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 12px',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: '0 2px 5px rgba(2,97,154,0.2)'
                      }}
                    >
                      <Plus size={14} /> Add Milestone
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                    {branchData.milestones && branchData.milestones.map((ms, idx) => (
                      <div key={idx} style={{ padding: '20px', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                        <div style={{ width: '100px', height: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#cbd5e1', borderRadius: '6px', overflow: 'hidden', flexShrink: 0 }}>
                          {ms.image ? (
                            <img src={ms.image} alt={`Milestone ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <span style={{ fontSize: '11px', color: '#475569' }}>No Image</span>
                          )}
                        </div>
                        <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '12px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '11px', fontWeight: '750', color: '#475569', marginBottom: '4px' }}>Milestone Title:</label>
                              <input
                                type="text"
                                placeholder="Milestone Title"
                                value={ms.title || ''}
                                onChange={(e) => {
                                  const milestones = [...branchData.milestones];
                                  milestones[idx].title = e.target.value;
                                  setBranchData({ ...branchData, milestones });
                                }}
                                style={{ width: '100%', padding: '6px 10px', fontSize: '13px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '11px', fontWeight: '750', color: '#475569', marginBottom: '4px' }}>Date / Year:</label>
                              <input
                                type="text"
                                placeholder="Date / Year (e.g. 2026)"
                                value={ms.date || ''}
                                onChange={(e) => {
                                  const milestones = [...branchData.milestones];
                                  milestones[idx].date = e.target.value;
                                  setBranchData({ ...branchData, milestones });
                                }}
                                style={{ width: '100%', padding: '6px 10px', fontSize: '13px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                              />
                            </div>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '12px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '11px', fontWeight: '750', color: '#475569', marginBottom: '4px' }}>Upload Cover Image:</label>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                  const file = e.target.files[0];
                                  if (file) {
                                    try {
                                      const base64 = await compressImage(file);
                                      const milestones = [...branchData.milestones];
                                      milestones[idx].image = base64;
                                      setBranchData({ ...branchData, milestones });
                                    } catch (err) {
                                      console.error(err);
                                    }
                                  }
                                }}
                                style={{ fontSize: '11px', width: '100%' }}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: '11px', fontWeight: '750', color: '#475569', marginBottom: '4px' }}>Or Paste Image URL:</label>
                              <input
                                type="text"
                                placeholder="Image URL"
                                value={ms.image || ''}
                                onChange={(e) => {
                                  const milestones = [...branchData.milestones];
                                  milestones[idx].image = e.target.value;
                                  setBranchData({ ...branchData, milestones });
                                }}
                                style={{ width: '100%', padding: '6px 10px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                              />
                            </div>
                          </div>

                          <div>
                            <label style={{ display: 'block', fontSize: '11px', fontWeight: '750', color: '#475569', marginBottom: '4px' }}>Description:</label>
                            <textarea
                              rows="2"
                              placeholder="Description of the milestone..."
                              value={ms.description || ''}
                              onChange={(e) => {
                                const milestones = [...branchData.milestones];
                                milestones[idx].description = e.target.value;
                                setBranchData({ ...branchData, milestones });
                              }}
                              style={{ width: '100%', padding: '8px 10px', fontSize: '13px', borderRadius: '4px', border: '1px solid #cbd5e1', resize: 'vertical' }}
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const milestones = branchData.milestones.filter((_, i) => i !== idx);
                            setBranchData({ ...branchData, milestones });
                          }}
                          style={{
                            padding: '8px',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            backgroundColor: '#fee2e2',
                            color: '#ef4444',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            alignSelf: 'center',
                            flexShrink: 0
                          }}
                          title="Delete Milestone"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Operational Committees */}
        {activeTab === 'committees' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage Operational Committees</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Operational subcommittees and core volunteer groups (Total: {committees.length})</p>
              </div>
              <button
                onClick={() => openAddModal('committee')}
                style={{
                  backgroundColor: '#02619a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '10px 20px',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(2,97,154,0.2)'
                }}
                className="admin-add-btn"
              >
                <Plus size={16} /> Add Committee
              </button>
            </div>

            {/* Committees Philosophy & CTA Editor */}
            <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Committees Volunteer Philosophy & Recruitment CTA</h3>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.setItem('ieee_committees_philosophy_v1', JSON.stringify(committeesPhilosophy));
                    localStorage.setItem('ieee_committees_cta_v1', JSON.stringify(committeesCta));
                    alert("Committees philosophy & CTA saved successfully!");
                  }}
                  style={{ padding: '6px 14px', fontSize: '12px', fontWeight: '750', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e0f2fe', color: '#0369a1' }}
                >
                  Save Philosophy & CTA
                </button>
              </div>

              {/* Philosophy block */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Philosophy Title:</label>
                  <input
                    type="text"
                    value={committeesPhilosophy?.title || ''}
                    onChange={(e) => setCommitteesPhilosophy({ ...committeesPhilosophy, title: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Philosophy Text:</label>
                  <textarea
                    rows="2"
                    value={committeesPhilosophy?.text || ''}
                    onChange={(e) => setCommitteesPhilosophy({ ...committeesPhilosophy, text: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit' }}
                  />
                </div>
              </div>

              {/* CTA block */}
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                <h4 style={{ fontSize: '13.5px', color: '#0a385b', fontWeight: '800', margin: '0 0 12px 0' }}>Recruitment Call-To-Action</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px', marginBottom: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>CTA Title:</label>
                    <input
                      type="text"
                      value={committeesCta?.title || ''}
                      onChange={(e) => setCommitteesCta({ ...committeesCta, title: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>CTA Text:</label>
                    <textarea
                      rows="2"
                      value={committeesCta?.text || ''}
                      onChange={(e) => setCommitteesCta({ ...committeesCta, text: e.target.value })}
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit' }}
                    />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Btn 1 Text:</label>
                    <input
                      type="text"
                      value={committeesCta?.btnText || ''}
                      onChange={(e) => setCommitteesCta({ ...committeesCta, btnText: e.target.value })}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Btn 1 Link:</label>
                    <input
                      type="text"
                      value={committeesCta?.btnLink || ''}
                      onChange={(e) => setCommitteesCta({ ...committeesCta, btnLink: e.target.value })}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Btn 2 Text:</label>
                    <input
                      type="text"
                      value={committeesCta?.btnMailText || ''}
                      onChange={(e) => setCommitteesCta({ ...committeesCta, btnMailText: e.target.value })}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Btn 2 Link:</label>
                    <input
                      type="text"
                      value={committeesCta?.btnMailLink || ''}
                      onChange={(e) => setCommitteesCta({ ...committeesCta, btnMailLink: e.target.value })}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Committee Name</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Lead Officer</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Co-Lead Officer</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center' }}>Volunteers Count</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {committees.map((item, idx) => {
                      const isEditing = editingCommitteeId === item.id;
                      return (
                        <tr key={item.id} style={{ borderBottom: idx < committees.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                          {isEditing ? (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top', minWidth: '180px' }}>
                                <input
                                  type="text"
                                  value={commName}
                                  onChange={(e) => setCommName(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', marginBottom: '6px' }}
                                  placeholder="Name"
                                />
                                <textarea
                                  value={commDesc}
                                  onChange={(e) => setCommDesc(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', fontFamily: 'inherit', resize: 'vertical' }}
                                  rows="2"
                                  placeholder="Description"
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <input
                                  type="text"
                                  value={commLead}
                                  onChange={(e) => setCommLead(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                  placeholder="Lead"
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <input
                                  type="text"
                                  value={commCoLead}
                                  onChange={(e) => setCommCoLead(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px' }}
                                  placeholder="Co-Lead"
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top', textAlign: 'center' }}>
                                <input
                                  type="number"
                                  value={commTeamCount}
                                  onChange={(e) => setCommTeamCount(e.target.value)}
                                  style={{ width: '80px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13px', textAlign: 'center' }}
                                  placeholder="Volunteers"
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                  <button
                                    onClick={() => saveInlineCommittee(item.id)}
                                    style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingCommitteeId(null)}
                                    style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td style={{ padding: '16px 20px', fontWeight: '600', color: '#0a385b', verticalAlign: 'middle', minWidth: '180px' }}>
                                <div>{item.name}</div>
                                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'normal', marginTop: '4px' }}>{item.desc}</div>
                              </td>
                              <td style={{ padding: '16px 20px', color: '#475569', fontWeight: '550', verticalAlign: 'middle' }}>
                                <User size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />{item.lead}
                              </td>
                              <td style={{ padding: '16px 20px', color: '#475569', fontWeight: '550', verticalAlign: 'middle' }}>
                                <User size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />{item.coLead}
                              </td>
                              <td style={{ padding: '16px 20px', color: 'var(--secondary)', fontWeight: '700', verticalAlign: 'middle', textAlign: 'center' }}>
                                {item.teamCount} Volunteers
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center', width: '130px' }}>
                                <div style={{ display: 'inline-flex', gap: '8px' }}>
                                  <button
                                    onClick={() => startInlineEditCommittee(item)}
                                    style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-edit"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteItem('committee', item.id)}
                                    style={{ color: '#ef4444', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-delete"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: News Clippings Management */}
        {activeTab === 'news' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>News Clippings Manager</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Manage and publish news updates and announcements (Total: {newsItems.length})</p>
              </div>
              <button
                onClick={() => openAddModal('news')}
                style={{
                  backgroundColor: '#02619a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '10px 20px',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(2,97,154,0.2)'
                }}
                className="admin-add-btn"
              >
                <Plus size={16} /> Add News
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
              {newsItems.map(news => (
                <div key={news.id} className="card" style={{ padding: '0', display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 4px 15px rgba(10, 56, 91, 0.1)', overflow: 'hidden', transition: 'all 0.3s ease' }}>
                  <div style={{ height: '100px', background: news.image ? 'none' : `linear-gradient(135deg, ${news.color} 0%, ${news.color}dd 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                    {news.image ? (
                      <img src={news.image} alt={news.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <>
                        <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(255, 255, 255, 0.15)', position: 'absolute', right: '-15px', top: '-15px' }} />
                        <FileText size={40} color="#ffffff" style={{ opacity: 0.9 }} />
                      </>
                    )}
                  </div>
                  <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '11px', fontWeight: '700', color: '#ffffff', backgroundColor: news.color, padding: '4px 10px', borderRadius: '18px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{news.source}</span>
                        <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '500' }}>{news.date}</span>
                      </div>
                      <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0a385b', marginBottom: '8px', lineHeight: '1.4', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{news.title}</h3>
                    </div>
                    <p style={{ fontSize: '12.5px', color: '#64748b', lineHeight: '1.5', marginBottom: '12px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{news.snippet}</p>
                    <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
                      <button onClick={() => openEditModal('news', news)} style={{ flex: 1, backgroundColor: '#f0f4f8', color: '#02619a', border: 'none', borderRadius: '6px', padding: '8px 12px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }} className="action-btn-hover-edit"><Edit3 size={14} /> Edit</button>
                      <button onClick={() => handleDeleteItem('news', news.id)} style={{ flex: 1, backgroundColor: '#fef2f2', color: '#ef4444', border: 'none', borderRadius: '6px', padding: '8px 12px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }} className="action-btn-hover-delete"><Trash2 size={14} /> Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {newsItems.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
                <FileText size={48} style={{ opacity: 0.4, marginBottom: '16px' }} />
                <p style={{ fontSize: '15px', fontWeight: '600' }}>No news items added yet</p>
                <p style={{ fontSize: '13px', marginTop: '8px' }}>Click "Add News" to publish news updates and announcements</p>
              </div>
            )}
          </div>
        )}

        {/* Tab 7: Research Papers Management */}
        {activeTab === 'researchpapers' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Research Papers & Projects Repository</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Student research work submissions and publications (Total: {researchPapers.length})</p>
              </div>
              <button
                onClick={() => openAddModal('researchpaper')}
                style={{
                  backgroundColor: '#02619a',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '10px 20px',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 12px rgba(2,97,154,0.2)'
                }}
                className="admin-add-btn"
              >
                <Plus size={16} /> Add Paper
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
              {researchPapers.map(paper => (
                <div key={paper.id} className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: 'var(--shadow-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '8px',
                        backgroundColor: '#f0f4f8',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#02619a'
                      }}>
                        <FileText size={24} />
                      </div>
                      <div>
                        <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--secondary)', textTransform: 'uppercase' }}>{paper.category}</span>
                        <p style={{ fontSize: '12px', color: '#64748b', margin: '2px 0 0 0' }}><Calendar size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />{paper.year}</p>
                      </div>
                    </div>
                  </div>
                  
                  <h3 style={{ fontSize: '15px', color: '#0a385b', fontWeight: '700', marginBottom: '8px', lineHeight: '1.4' }}>{paper.title}</h3>
                  
                  <p style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '12px', lineHeight: '1.4' }}><Users size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />{paper.authors}</p>
                  
                  <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.5', marginBottom: '16px', flex: 1 }}>{paper.desc}</p>
                  
                  <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                    <button
                      onClick={() => openEditModal('researchpaper', paper)}
                      style={{
                        flex: 1,
                        backgroundColor: '#f0f4f8',
                        color: '#02619a',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '8px 12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                      className="action-btn-hover-edit"
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteItem('researchpaper', paper.id)}
                      style={{
                        flex: 1,
                        backgroundColor: '#fef2f2',
                        color: '#ef4444',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '8px 12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                      className="action-btn-hover-delete"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {researchPapers.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
                <FileText size={48} style={{ opacity: 0.4, marginBottom: '16px' }} />
                <p style={{ fontSize: '15px', fontWeight: '600' }}>No research papers or projects added yet</p>
                <p style={{ fontSize: '13px', marginTop: '8px' }}>Click "Add Item" to submit student research work or projects</p>
              </div>
            )}
          </div>
        )}

        {/* Tab 8: Impact Stats Panel */}
        {activeTab === 'impact_stats' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage Our Impact in Numbers</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Add, edit, reorder, or delete the statistics displayed on the homepage.</p>
              </div>
            </div>

            {/* Inline Add Form */}
            <form onSubmit={handleAddImpact} style={{ display: 'flex', gap: '12px', marginBottom: '24px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '150px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px' }}>Stat Value (e.g., 45+)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 500+"
                  value={newImpactValue}
                  onChange={(e) => setNewImpactValue(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                />
              </div>
              <div style={{ flex: 2, minWidth: '200px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px' }}>Stat Label</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Active Volunteers"
                  value={newImpactLabel}
                  onChange={(e) => setNewImpactLabel(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                />
              </div>
              <button
                type="submit"
                style={{ padding: '8px 20px', backgroundColor: '#02619a', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', height: '38px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Plus size={16} /> Add Stat
              </button>
            </form>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '80px', textAlign: 'center' }}>Order</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '150px' }}>Value</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Label</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '180px' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {impactStats.map((item, idx) => {
                      const isEditing = editingImpactId === item.id;
                      return (
                        <tr key={item.id} style={{ borderBottom: idx < impactStats.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                          <td style={{ padding: '16px 20px', textAlign: 'center', verticalAlign: 'middle' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveImpactUp(idx)}
                                style={{ border: 'none', background: 'transparent', color: idx === 0 ? '#cbd5e1' : '#02619a', cursor: idx === 0 ? 'not-allowed' : 'pointer', padding: '2px' }}
                              >
                                <ArrowUp size={16} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === impactStats.length - 1}
                                onClick={() => handleMoveImpactDown(idx)}
                                style={{ border: 'none', background: 'transparent', color: idx === impactStats.length - 1 ? '#cbd5e1' : '#02619a', cursor: idx === impactStats.length - 1 ? 'not-allowed' : 'pointer', padding: '2px' }}
                              >
                                <ArrowDown size={16} />
                              </button>
                            </div>
                          </td>
                          {isEditing ? (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <input
                                  type="text"
                                  value={impactValueInput}
                                  onChange={(e) => setImpactValueInput(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <input
                                  type="text"
                                  value={impactLabelInput}
                                  onChange={(e) => setImpactLabelInput(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                  <button
                                    onClick={() => saveInlineImpact(item.id)}
                                    style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingImpactId(null)}
                                    style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', fontWeight: '700', color: 'var(--secondary)' }}>
                                {item.value}
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', color: '#0a385b', fontWeight: '600' }}>
                                {item.label}
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'inline-flex', gap: '8px' }}>
                                  <button
                                    onClick={() => startInlineEditImpact(item)}
                                    style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-edit"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteImpact(item.id)}
                                    style={{ color: '#ef4444', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-delete"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            {impactStats.length === 0 && (
              <p style={{ textAlign: 'center', color: '#64748b', fontSize: '14px', marginTop: '16px' }}>No impact stats configured.</p>
            )}
          </div>
        )}

        {/* Tab 9: Testimonials Panel */}
        {activeTab === 'testimonials' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage Member Testimonials</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Configure reviews and testimonials shown on the member slider.</p>
              </div>
            </div>

            {/* Inline Add Form */}
            <form onSubmit={handleAddTestimonial} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px' }}>Testimonial Quote</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Enter the testimonial quote here..."
                  value={newTestimonialText}
                  onChange={(e) => setNewTestimonialText(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px' }}>Author Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Rajesh Kumar"
                    value={newTestimonialAuthor}
                    onChange={(e) => setNewTestimonialAuthor(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px' }}>Role / Designation</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., IEEE Student Chair"
                    value={newTestimonialRole}
                    onChange={(e) => setNewTestimonialRole(e.target.value)}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button
                  type="submit"
                  style={{ padding: '8px 20px', backgroundColor: '#02619a', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus size={16} /> Add Testimonial
                </button>
              </div>
            </form>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '45%' }}>Quote Text</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '20%' }}>Author</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '20%' }}>Role</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '15%' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testimonials.map((item, idx) => {
                      const isEditing = editingTestimonialId === item.id;
                      return (
                        <tr key={item.id} style={{ borderBottom: idx < testimonials.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                          {isEditing ? (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <textarea
                                  value={testimonialTextInput}
                                  onChange={(e) => setTestimonialTextInput(e.target.value)}
                                  rows="2"
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px', resize: 'vertical', fontFamily: 'inherit' }}
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <input
                                  type="text"
                                  value={testimonialAuthorInput}
                                  onChange={(e) => setTestimonialAuthorInput(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <input
                                  type="text"
                                  value={testimonialRoleInput}
                                  onChange={(e) => setTestimonialRoleInput(e.target.value)}
                                  style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                                />
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                  <button
                                    onClick={() => saveInlineTestimonial(item.id)}
                                    style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingTestimonialId(null)}
                                    style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', color: '#475569', fontSize: '13px', lineHeight: '1.4' }}>
                                "{item.text}"
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', fontWeight: '700', color: '#0a385b' }}>
                                {item.author}
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', color: 'var(--secondary)', fontWeight: '600' }}>
                                {item.role}
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'inline-flex', gap: '8px' }}>
                                  <button
                                    onClick={() => startInlineEditTestimonial(item)}
                                    style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-edit"
                                  >
                                    <Edit3 size={15} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteTestimonial(item.id)}
                                    style={{ color: '#ef4444', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                    className="action-btn-hover-delete"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            {testimonials.length === 0 && (
              <p style={{ textAlign: 'center', color: '#64748b', fontSize: '14px', marginTop: '16px' }}>No testimonials configured.</p>
            )}
          </div>
        )}

        {/* Tab 10: Documents Repository Panel */}
        {activeTab === 'documents' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage Documents Repository</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Configure the Google Drive connected folder, sync files, and customize details like featured sorting, visibility, and categories.</p>
              </div>
            </div>

            {/* Google Drive Configuration Card */}
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '32px' }}>
              <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '750', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Settings size={18} /> Google Drive Settings
              </h3>
              
              <form onSubmit={handleSaveDriveUrl} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#0a385b', marginBottom: '8px' }}>Connected Google Drive Folder Link</label>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      required
                      placeholder="e.g., https://drive.google.com/drive/folders/1mdrfLwOWprcKEB5PbK6BhWgv1MrrSE-m"
                      value={driveFolderUrl}
                      onChange={(e) => setDriveFolderUrl(e.target.value)}
                      style={{ flex: 1, minWidth: '300px', padding: '10px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '14px', outline: 'none' }}
                    />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="submit"
                        style={{ padding: '10px 20px', backgroundColor: '#02619a', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                      >
                        Save Link
                      </button>
                      <button
                        type="button"
                        onClick={handleValidateLink}
                        style={{ padding: '10px 20px', backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                      >
                        Validate Link
                      </button>
                      <button
                        type="button"
                        disabled={isSyncing}
                        onClick={handleSyncDocuments}
                        style={{
                          padding: '10px 20px',
                          backgroundColor: '#10b981',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          fontSize: '13px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          opacity: isSyncing ? 0.7 : 1
                        }}
                      >
                        <RefreshCw size={14} className={isSyncing ? 'spin-anim' : ''} /> {isSyncing ? 'Syncing...' : 'Sync Documents'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {/* Validation Status message */}
              {validationMessage && (
                <div style={{
                  marginTop: '16px',
                  padding: '12px 16px',
                  backgroundColor: isLinkValid ? '#f0fdf4' : '#fef2f2',
                  color: isLinkValid ? '#15803d' : '#b91c1c',
                  border: `1px solid ${isLinkValid ? '#bbf7d0' : '#fca5a5'}`,
                  borderRadius: '8px',
                  fontSize: '13.5px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  {isLinkValid ? <Check size={16} /> : <AlertCircle size={16} />}
                  {validationMessage}
                </div>
              )}

              {/* Sync message */}
              {syncMessage && (
                <div style={{
                  marginTop: '16px',
                  padding: '12px 16px',
                  backgroundColor: syncMessage.startsWith('Error') ? '#fef2f2' : '#f0fdf4',
                  color: syncMessage.startsWith('Error') ? '#b91c1c' : '#15803d',
                  border: `1px solid ${syncMessage.startsWith('Error') ? '#fca5a5' : '#bbf7d0'}`,
                  borderRadius: '8px',
                  fontSize: '13.5px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  {syncMessage.startsWith('Error') ? <AlertCircle size={16} /> : <Check size={16} />}
                  {syncMessage}
                </div>
              )}
            </div>

            {/* Documents List Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '750', margin: 0 }}>Documents List</h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => toggleAllConfidentialDocs(true)}
                  style={{ padding: '6px 12px', backgroundColor: '#ef4444', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Lock size={12} /> Mark All Confidential
                </button>
                <button
                  type="button"
                  onClick={() => toggleAllConfidentialDocs(false)}
                  style={{ padding: '6px 12px', backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Unlock size={12} /> Unmark All
                </button>
              </div>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '25%' }}>Document Info</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '15%' }}>Category</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '25%' }}>Description</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '10%' }}>Visibility</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '10%' }}>Featured</th>
                      <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '15%' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documents.map((item, idx) => {
                      const isEditing = editingDocId === item.id;
                      const featuredList = documents.filter(d => d.isFeatured).sort((a, b) => a.featuredOrder - b.featuredOrder);
                      const featuredIdx = featuredList.findIndex(f => f.id === item.id);
                      
                      return (
                        <tr key={item.id} style={{ borderBottom: idx < documents.length - 1 ? '1px solid #e2e8f0' : 'none' }}>
                          {isEditing ? (
                            <>
                              {/* Edit Mode */}
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <input
                                  type="text"
                                  value={docTitleInput}
                                  onChange={(e) => setDocTitleInput(e.target.value)}
                                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', marginBottom: '6px', outline: 'none' }}
                                  placeholder="Document Title"
                                />
                                <span style={{ fontSize: '11px', color: '#64748b', display: 'block' }}>File: {item.name}</span>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }}>
                                <select
                                  value={docCategoryInput}
                                  onChange={(e) => setDocCategoryInput(e.target.value)}
                                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', backgroundColor: '#ffffff' }}
                                >
                                  <option value="IEEE Forms">IEEE Forms</option>
                                  <option value="Membership Documents">Membership Documents</option>
                                  <option value="Event Resources">Event Resources</option>
                                  <option value="Workshop Materials">Workshop Materials</option>
                                  <option value="Reports">Reports</option>
                                  <option value="Certificates">Certificates</option>
                                  <option value="Others">Others</option>
                                </select>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'top' }} colSpan={3}>
                                <textarea
                                  value={docDescInput}
                                  onChange={(e) => setDocDescInput(e.target.value)}
                                  style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', fontFamily: 'inherit', resize: 'vertical', marginBottom: '8px' }}
                                  rows="2"
                                  placeholder="Optional description"
                                />
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <input
                                    type="checkbox"
                                    id={`confidential-doc-${item.id}`}
                                    checked={docConfidentialInput}
                                    onChange={(e) => setDocConfidentialInput(e.target.checked)}
                                    style={{ cursor: 'pointer' }}
                                  />
                                  <label htmlFor={`confidential-doc-${item.id}`} style={{ fontSize: '12px', fontWeight: '600', color: '#475569', cursor: 'pointer' }}>
                                    Requires Access PIN (Confidential)
                                  </label>
                                </div>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                  <button
                                    onClick={() => saveInlineDoc(item.id)}
                                    style={{ backgroundColor: '#10b981', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingDocId(null)}
                                    style={{ backgroundColor: '#64748b', color: '#ffffff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              {/* Display Mode */}
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <div style={{ fontWeight: '700', color: '#0a385b', fontSize: '14.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  {item.title}
                                  {item.is_confidential && <Lock size={14} color="#ef4444" />}
                                </div>
                                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px', wordBreak: 'break-all' }}>{item.name}</div>
                                <div style={{ display: 'flex', gap: '8px', marginTop: '6px', alignItems: 'center' }}>
                                  <span style={{ fontSize: '10px', backgroundColor: '#e2e8f0', padding: '2px 6px', borderRadius: '4px', color: '#475569', fontWeight: '600' }}>{item.size}</span>
                                  <span style={{ fontSize: '10px', color: '#94a3b8' }}>Synced: {item.uploadDate}</span>
                                </div>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                                <span style={{
                                  fontSize: '11.5px',
                                  fontWeight: '700',
                                  padding: '4px 10px',
                                  borderRadius: '20px',
                                  color: '#0369a1',
                                  backgroundColor: '#f0f9ff',
                                  border: '1px solid #bae6fd',
                                  display: 'inline-block'
                                }}>
                                  {item.category}
                                </span>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', color: '#475569', fontSize: '13px', lineHeight: '1.4' }}>
                                {item.description || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>No description</span>}
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <button
                                  type="button"
                                  onClick={() => toggleDocVisibility(item.id)}
                                  style={{
                                    border: 'none',
                                    borderRadius: '20px',
                                    padding: '4px 12px',
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    cursor: 'pointer',
                                    backgroundColor: item.isVisible ? '#dcfce7' : '#f3f4f6',
                                    color: item.isVisible ? '#15803d' : '#4b5563'
                                  }}
                                >
                                  {item.isVisible ? 'Show' : 'Hide'}
                                </button>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                                  <input
                                    type="checkbox"
                                    checked={item.isFeatured || false}
                                    onChange={() => toggleDocFeatured(item.id)}
                                    style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                                  />
                                  {item.isFeatured && (
                                    <div style={{ display: 'flex', gap: '2px' }}>
                                      <button
                                        disabled={featuredIdx === 0}
                                        onClick={() => moveDocFeatured(item.id, 'up')}
                                        style={{ border: 'none', background: 'transparent', padding: '2px', cursor: featuredIdx === 0 ? 'default' : 'pointer', color: featuredIdx === 0 ? '#cbd5e1' : '#02619a' }}
                                        title="Move featured order up"
                                      >
                                        <ArrowUp size={14} />
                                      </button>
                                      <button
                                        disabled={featuredIdx === featuredList.length - 1}
                                        onClick={() => moveDocFeatured(item.id, 'down')}
                                        style={{ border: 'none', background: 'transparent', padding: '2px', cursor: featuredIdx === featuredList.length - 1 ? 'default' : 'pointer', color: featuredIdx === featuredList.length - 1 ? '#cbd5e1' : '#02619a' }}
                                        title="Move featured order down"
                                      >
                                        <ArrowDown size={14} />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'center' }}>
                                <button
                                  onClick={() => startInlineEditDoc(item)}
                                  style={{ color: '#02619a', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', borderRadius: '4px', padding: '6px', cursor: 'pointer' }}
                                  className="action-btn-hover-edit"
                                  title="Edit document properties"
                                >
                                  <Edit3 size={15} />
                                </button>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            {documents.length === 0 && (
              <p style={{ textAlign: 'center', color: '#64748b', fontSize: '14px', marginTop: '24px', fontStyle: 'italic' }}>
                No documents synced yet. Connect a Google Drive folder and click "Sync Documents" above.
              </p>
            )}
          </div>
        )}

        {/* Tab: About KEC SB Page Editor */}
        {activeTab === 'about_kec_sb' && aboutKecSb && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage About KEC SB Page</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Customize the Who We Are introductions, Glance Statistics counters, Journey Milestones, Impact Cards, and recruitment CTA banners.</p>
              </div>
              <button
                onClick={() => {
                  localStorage.setItem('ieee_about_kec_sb_v1', JSON.stringify(aboutKecSb));
                  setAboutSaved(true);
                  setTimeout(() => setAboutSaved(false), 3000);
                }}
                style={{
                  backgroundColor: '#10b981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '10px 22px',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 12px rgba(16,185,129,0.25)'
                }}
              >
                <Save size={15} /> Save Page Content
              </button>
            </div>

            {aboutSaved && (
              <div style={{ padding: '12px 16px', backgroundColor: '#dcfce7', color: '#15803d', borderRadius: '8px', fontSize: '14px', fontWeight: '600', marginBottom: '24px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Check size={16} /> About Page settings saved successfully!
              </div>
            )}

            {/* Who We Are Sub-block */}
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '800', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Who We Are Overview</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Section Title:</label>
                  <input
                    type="text"
                    value={aboutKecSb.whoWeAre.title}
                    onChange={(e) => setAboutKecSb({
                      ...aboutKecSb,
                      whoWeAre: { ...aboutKecSb.whoWeAre, title: e.target.value }
                    })}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Primary Introduction Text:</label>
                  <textarea
                    rows="4"
                    value={aboutKecSb.whoWeAre.intro}
                    onChange={(e) => setAboutKecSb({
                      ...aboutKecSb,
                      whoWeAre: { ...aboutKecSb.whoWeAre, intro: e.target.value }
                    })}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Secondary Introduction Text:</label>
                  <textarea
                    rows="3"
                    value={aboutKecSb.whoWeAre.introSecondary}
                    onChange={(e) => setAboutKecSb({
                      ...aboutKecSb,
                      whoWeAre: { ...aboutKecSb.whoWeAre, introSecondary: e.target.value }
                    })}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Mission statement:</label>
                    <textarea
                      rows="3"
                      value={aboutKecSb.whoWeAre.mission}
                      onChange={(e) => setAboutKecSb({
                        ...aboutKecSb,
                        whoWeAre: { ...aboutKecSb.whoWeAre, mission: e.target.value }
                      })}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Vision statement:</label>
                    <textarea
                      rows="3"
                      value={aboutKecSb.whoWeAre.vision}
                      onChange={(e) => setAboutKecSb({
                        ...aboutKecSb,
                        whoWeAre: { ...aboutKecSb.whoWeAre, vision: e.target.value }
                      })}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Glance Statistics */}
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '800', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>At a Glance Statistics</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
                {aboutKecSb.stats.map((stat, idx) => (
                  <div key={idx} style={{ backgroundColor: '#ffffff', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Label:</label>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => {
                        const stats = [...aboutKecSb.stats];
                        stats[idx].label = e.target.value;
                        setAboutKecSb({ ...aboutKecSb, stats });
                      }}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '8px' }}
                    />
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Value (e.g. 120+):</label>
                    <input
                      type="text"
                      value={stat.count}
                      onChange={(e) => {
                        const stats = [...aboutKecSb.stats];
                        stats[idx].count = e.target.value;
                        setAboutKecSb({ ...aboutKecSb, stats });
                      }}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Journey Timeline */}
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Journey Timeline Milestones</h3>
                <button
                  onClick={() => {
                    const timeline = [...aboutKecSb.timeline];
                    timeline.push({ year: '2026', title: 'New Milestone', desc: '' });
                    setAboutKecSb({ ...aboutKecSb, timeline });
                  }}
                  style={{ padding: '4px 10px', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e2fbe8', color: '#15803d' }}
                >
                  + Add Milestone
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {aboutKecSb.timeline.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '12px', backgroundColor: '#ffffff', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1', position: 'relative' }}>
                    <div style={{ width: '80px', flexShrink: 0 }}>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Year:</label>
                      <input
                        type="text"
                        value={item.year}
                        onChange={(e) => {
                          const timeline = [...aboutKecSb.timeline];
                          timeline[idx].year = e.target.value;
                          setAboutKecSb({ ...aboutKecSb, timeline });
                        }}
                        style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                      />
                    </div>
                    <div style={{ flexGrow: 1 }}>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Milestone Title:</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => {
                          const timeline = [...aboutKecSb.timeline];
                          timeline[idx].title = e.target.value;
                          setAboutKecSb({ ...aboutKecSb, timeline });
                        }}
                        style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '8px' }}
                      />
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Description:</label>
                      <textarea
                        rows="2"
                        value={item.desc}
                        onChange={(e) => {
                          const timeline = [...aboutKecSb.timeline];
                          timeline[idx].desc = e.target.value;
                          setAboutKecSb({ ...aboutKecSb, timeline });
                        }}
                        style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }}
                      />
                    </div>
                    <button
                      onClick={() => {
                        const timeline = aboutKecSb.timeline.filter((_, i) => i !== idx);
                        setAboutKecSb({ ...aboutKecSb, timeline });
                      }}
                      style={{ alignSelf: 'start', padding: '8px', border: 'none', borderRadius: '4px', cursor: 'pointer', backgroundColor: '#fee2e2', color: '#ef4444' }}
                      title="Delete Milestone"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Impact Areas */}
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '800', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Branch Impact Cards</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {aboutKecSb.impact.map((imp, idx) => (
                  <div key={idx} style={{ backgroundColor: '#ffffff', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px', marginBottom: '8px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Title:</label>
                        <input
                          type="text"
                          value={imp.title}
                          onChange={(e) => {
                            const impact = [...aboutKecSb.impact];
                            impact[idx].title = e.target.value;
                            setAboutKecSb({ ...aboutKecSb, impact });
                          }}
                          style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Icon:</label>
                        <select
                          value={imp.icon || 'Cpu'}
                          onChange={(e) => {
                            const impact = [...aboutKecSb.impact];
                            impact[idx].icon = e.target.value;
                            setAboutKecSb({ ...aboutKecSb, impact });
                          }}
                          style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff' }}
                        >
                          {['Cpu', 'Target', 'Heart', 'Users', 'BookOpen', 'Globe', 'Award'].map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Description:</label>
                    <textarea
                      rows="2"
                      value={imp.desc}
                      onChange={(e) => {
                        const impact = [...aboutKecSb.impact];
                        impact[idx].desc = e.target.value;
                        setAboutKecSb({ ...aboutKecSb, impact });
                      }}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', resize: 'vertical', fontFamily: 'inherit' }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Why Join IEEE Benefits */}
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '800', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Why Join IEEE Perks</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {aboutKecSb.whyJoin.map((item, idx) => (
                  <div key={idx} style={{ backgroundColor: '#ffffff', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Perk Title:</label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const whyJoin = [...aboutKecSb.whyJoin];
                        whyJoin[idx].title = e.target.value;
                        setAboutKecSb({ ...aboutKecSb, whyJoin });
                      }}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '8px' }}
                    />
                    <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Description:</label>
                    <textarea
                      rows="2"
                      value={item.desc}
                      onChange={(e) => {
                        const whyJoin = [...aboutKecSb.whyJoin];
                        whyJoin[idx].desc = e.target.value;
                        setAboutKecSb({ ...aboutKecSb, whyJoin });
                      }}
                      style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', resize: 'vertical', fontFamily: 'inherit' }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Banner */}
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
              <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '800', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Registration CTA Banner</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>CTA Banner Title:</label>
                  <input
                    type="text"
                    value={aboutKecSb.cta.title}
                    onChange={(e) => setAboutKecSb({
                      ...aboutKecSb,
                      cta: { ...aboutKecSb.cta, title: e.target.value }
                    })}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>CTA Banner Text:</label>
                  <textarea
                    rows="3"
                    value={aboutKecSb.cta.text}
                    onChange={(e) => setAboutKecSb({
                      ...aboutKecSb,
                      cta: { ...aboutKecSb.cta, text: e.target.value }
                    })}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Button 1 Label:</label>
                    <input
                      type="text"
                      value={aboutKecSb.cta.btn1Text}
                      onChange={(e) => setAboutKecSb({
                        ...aboutKecSb,
                        cta: { ...aboutKecSb.cta, btn1Text: e.target.value }
                      })}
                      style={{ width: '100%', padding: '8px', fontSize: '12.5px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '8px' }}
                    />
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Button 1 Link:</label>
                    <input
                      type="text"
                      value={aboutKecSb.cta.btn1Link}
                      onChange={(e) => setAboutKecSb({
                        ...aboutKecSb,
                        cta: { ...aboutKecSb.cta, btn1Link: e.target.value }
                      })}
                      style={{ width: '100%', padding: '8px', fontSize: '12.5px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Button 2 Label:</label>
                    <input
                      type="text"
                      value={aboutKecSb.cta.btn2Text}
                      onChange={(e) => setAboutKecSb({
                        ...aboutKecSb,
                        cta: { ...aboutKecSb.cta, btn2Text: e.target.value }
                      })}
                      style={{ width: '100%', padding: '8px', fontSize: '12.5px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '8px' }}
                    />
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Button 2 Link:</label>
                    <input
                      type="text"
                      value={aboutKecSb.cta.btn2Link}
                      onChange={(e) => setAboutKecSb({
                        ...aboutKecSb,
                        cta: { ...aboutKecSb.cta, btn2Link: e.target.value }
                      })}
                      style={{ width: '100%', padding: '8px', fontSize: '12.5px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Contact & FAQ Page Editor */}
        {activeTab === 'contact_page' && contactPage && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800' }}>Manage Contact & FAQ Page</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px' }}>Edit office timing schedules, update social media link integrations, and compile accordion-style Frequently Asked Questions.</p>
              </div>
              <button
                onClick={() => {
                  localStorage.setItem('ieee_contact_page_v1', JSON.stringify(contactPage));
                  setContactSaved(true);
                  setTimeout(() => setContactSaved(false), 3000);
                }}
                style={{
                  backgroundColor: '#10b981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '30px',
                  padding: '10px 22px',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 12px rgba(16,185,129,0.25)'
                }}
              >
                <Save size={15} /> Save Contact Details
              </button>
            </div>

            {contactSaved && (
              <div style={{ padding: '12px 16px', backgroundColor: '#dcfce7', color: '#15803d', borderRadius: '8px', fontSize: '14px', fontWeight: '600', marginBottom: '24px', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Check size={16} /> Contact & FAQ page settings saved!
              </div>
            )}

            {/* Office Hours Details */}
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '800', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Office Hours Coordinates</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Office Timings Schedule:</label>
                  <input
                    type="text"
                    value={contactPage.officeHours.timings}
                    onChange={(e) => setContactPage({
                      ...contactPage,
                      officeHours: { ...contactPage.officeHours, timings: e.target.value }
                    })}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Office Venue / Room:</label>
                  <input
                    type="text"
                    value={contactPage.officeHours.venue}
                    onChange={(e) => setContactPage({
                      ...contactPage,
                      officeHours: { ...contactPage.officeHours, venue: e.target.value }
                    })}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>Available Advisors / Coordinators:</label>
                  <input
                    type="text"
                    value={contactPage.officeHours.coordinator}
                    onChange={(e) => setContactPage({
                      ...contactPage,
                      officeHours: { ...contactPage.officeHours, coordinator: e.target.value }
                    })}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                  />
                </div>
              </div>
            </div>

            {/* Social Media Connections */}
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '800', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Social Media Channel Integrations</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {Object.keys(contactPage.socials).map((key) => (
                  <div key={key}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px', textTransform: 'capitalize' }}>{key} Profile URL:</label>
                    <input
                      type="text"
                      value={contactPage.socials[key]}
                      onChange={(e) => {
                        const socials = { ...contactPage.socials, [key]: e.target.value };
                        setContactPage({ ...contactPage, socials });
                      }}
                      placeholder={`https://${key}.com/...`}
                      style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px' }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* FAQs Accordion Manager */}
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '10px', border: '1px solid #cbd5e1' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Frequently Asked Questions</h3>
                <button
                  onClick={() => {
                    const faqs = [...contactPage.faqs];
                    faqs.push({ q: 'New question?', a: 'Response answer...' });
                    setContactPage({ ...contactPage, faqs });
                  }}
                  style={{ padding: '4px 10px', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer', border: 'none', borderRadius: '4px', backgroundColor: '#e2fbe8', color: '#15803d' }}
                >
                  + Add FAQ Accordion Item
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {contactPage.faqs.map((faq, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '12px', backgroundColor: '#ffffff', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1', position: 'relative' }}>
                    <div style={{ flexGrow: 1 }}>
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Question:</label>
                      <input
                        type="text"
                        value={faq.q}
                        onChange={(e) => {
                          const faqs = [...contactPage.faqs];
                          faqs[idx].q = e.target.value;
                          setContactPage({ ...contactPage, faqs });
                        }}
                        style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', marginBottom: '8px', fontWeight: '600' }}
                      />
                      <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Answer:</label>
                      <textarea
                        rows="3"
                        value={faq.a}
                        onChange={(e) => {
                          const faqs = [...contactPage.faqs];
                          faqs[idx].a = e.target.value;
                          setContactPage({ ...contactPage, faqs });
                        }}
                        style={{ width: '100%', padding: '6px', fontSize: '12px', borderRadius: '4px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }}
                      />
                    </div>
                    <button
                      onClick={() => {
                        const faqs = contactPage.faqs.filter((_, i) => i !== idx);
                        setContactPage({ ...contactPage, faqs });
                      }}
                      style={{ alignSelf: 'start', padding: '8px', border: 'none', borderRadius: '4px', cursor: 'pointer', backgroundColor: '#fee2e2', color: '#ef4444' }}
                      title="Delete FAQ"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {activeTab === 'request_forms' && (
          <div className="animate-fade-in admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '20px', color: '#0a385b', fontWeight: '800', margin: 0 }}>Request Forms & Embeds</h2>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '2px', margin: 0 }}>
                  Manage the Google Forms embedded on the website. Toggle their visibility in the navigation bar and update URLs instantly.
                </p>
              </div>
            </div>

            {/* Sub-tabs for Requests */}
            <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '24px' }}>
              <button
                type="button"
                onClick={() => setRequestFormsSubTab('templates')}
                style={{
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: requestFormsSubTab === 'templates' ? 'rgba(var(--secondary-rgb), 0.08)' : 'transparent',
                  color: requestFormsSubTab === 'templates' ? 'var(--secondary)' : 'var(--text-muted)'
                }}
              >
                Form Templates
              </button>
              <button
                type="button"
                onClick={() => {
                  setRequestFormsSubTab('submissions');
                  const stored = localStorage.getItem('ieee_form_submissions');
                  if (stored) setSubmissions(JSON.parse(stored));
                }}
                style={{
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: requestFormsSubTab === 'submissions' ? 'rgba(var(--secondary-rgb), 0.08)' : 'transparent',
                  color: requestFormsSubTab === 'submissions' ? 'var(--secondary)' : 'var(--text-muted)'
                }}
              >
                Form Submissions ({submissions.length})
              </button>
            </div>

            {requestFormsSubTab === 'templates' && (
              <>
                {/* Add New Form Button Row - when NOT editing/adding */}
                {!editingFormId && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
                    <button
                      type="button"
                      onClick={handleAddNewFormClick}
                      style={{
                        padding: '10px 20px',
                        backgroundColor: 'var(--primary)',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: '700',
                        color: '#ffffff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: 'var(--shadow-glow)'
                      }}
                      className="admin-add-btn"
                    >
                      <Plus size={14} /> Add New Request Form
                    </button>
                  </div>
                )}

                {/* Editing/Adding Form Card - visible when editingFormId is set */}
                {editingFormId ? (
                  <form onSubmit={handleSaveRequestForm} className="card" style={{ padding: '24px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', marginBottom: '32px' }}>
                    <h3 style={{ fontSize: '16px', color: '#0a385b', fontWeight: '800', marginBottom: '16px', borderBottom: '1px solid #cbd5e1', paddingBottom: '8px' }}>
                      {editingFormId === 'new' ? 'Add New Request Form' : `Edit Form: ${formNameInput}`}
                    </h3>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '750', color: '#0a385b', marginBottom: '6px' }}>Form Name</label>
                        <input
                          type="text"
                          required
                          value={formNameInput}
                          onChange={(e) => setFormNameInput(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '750', color: '#0a385b', marginBottom: '6px' }}>Route Slug (slug used in URL)</label>
                        <input
                          type="text"
                          required
                          value={formSlugInput}
                          onChange={(e) => setFormSlugInput(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                          placeholder="e.g. event-pre-proposal"
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '750', color: '#0a385b', marginBottom: '6px' }}>Category</label>
                        <select
                          value={formCategoryInput}
                          onChange={(e) => setFormCategoryInput(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', backgroundColor: '#ffffff', cursor: 'pointer' }}
                        >
                          <option value="Membership">Membership</option>
                          <option value="Finance">Finance</option>
                          <option value="Event Management">Event Management</option>
                          <option value="Administration">Administration</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '750', color: '#0a385b', marginBottom: '6px' }}>Display Order</label>
                        <input
                          type="number"
                          required
                          min="1"
                          value={formDisplayOrderInput}
                          onChange={(e) => setFormDisplayOrderInput(e.target.value)}
                          style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                        />
                      </div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '750', color: '#0a385b', marginBottom: '6px' }}>Google Form URL (Publish/Viewform Link - Optional if onscreen form)</label>
                      <input
                        type="text"
                        value={formUrlInput}
                        onChange={(e) => {
                          setFormUrlInput(e.target.value);
                          setPreviewFormUrl(e.target.value);
                        }}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                        placeholder="https://docs.google.com/forms/d/e/.../viewform?embedded=true"
                      />
                      {formUrlInput && formUrlInput.includes('forms.gle') && (
                        <p style={{ fontSize: '11px', color: '#b45309', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <AlertCircle size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '6px' }} /><strong>Note:</strong> Short URLs (forms.gle) might be blocked from embedding in iframes due to security redirect headers. It is highly recommended to use the full <code>docs.google.com/forms</code> link.
                        </p>
                      )}
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '750', color: '#0a385b', marginBottom: '6px' }}>Form Purpose / Description</label>
                      <textarea
                        rows="2"
                        value={formDescInput}
                        onChange={(e) => setFormDescInput(e.target.value)}
                        style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', resize: 'vertical' }}
                        placeholder="Describe what this form is for..."
                      />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <input
                        type="checkbox"
                        id="formActiveInput"
                        checked={formActiveInput}
                        onChange={(e) => setFormActiveInput(e.target.checked)}
                        style={{ cursor: 'pointer' }}
                      />
                      <label htmlFor="formActiveInput" style={{ fontSize: '13px', fontWeight: '700', color: '#475569', cursor: 'pointer' }}>
                        Active (Show in Request Forms listing page)
                      </label>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                      <input
                        type="checkbox"
                        id="formConfidentialInput"
                        checked={formConfidentialInput}
                        onChange={(e) => setFormConfidentialInput(e.target.checked)}
                        style={{ cursor: 'pointer' }}
                      />
                      <label htmlFor="formConfidentialInput" style={{ fontSize: '13px', fontWeight: '700', color: '#475569', cursor: 'pointer' }}>
                        Mark as Confidential (Requires Access PIN)
                      </label>
                    </div>

                    {/* Live Preview Section */}
                    {previewFormUrl && (
                      <div style={{ marginBottom: '20px', border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                        <div style={{ backgroundColor: '#f1f5f9', padding: '8px 16px', fontSize: '12px', color: '#475569', fontWeight: '700', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Live Preview (Form Iframe Container)</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>{formUrlInput.includes('forms.gle') ? <><X size={13} /> Short URL preview disabled</> : <><CheckCircle2 size={13} /> Load preview</>}</span>
                        </div>
                        {!formUrlInput.includes('forms.gle') ? (
                          <iframe
                            src={formUrlInput.includes('embedded=true') ? formUrlInput : `${formUrlInput}${formUrlInput.includes('?') ? '&' : '?'}embedded=true`}
                            width="100%"
                            height="300"
                            style={{ border: 'none', display: 'block', backgroundColor: '#ffffff' }}
                            title="Form Preview"
                          />
                        ) : (
                          <div style={{ padding: '30px', textAlign: 'center', color: '#b45309', fontSize: '13px', backgroundColor: '#fef3c7' }}>
                            Iframe previews for <code>forms.gle</code> short URLs are restricted by browser policies. Save this form to verify loading in public routes.
                          </div>
                        )}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={() => { setEditingFormId(null); setPreviewFormUrl(''); }}
                        style={{ padding: '8px 18px', backgroundColor: '#e2e8f0', border: 'none', borderRadius: '20px', fontSize: '12.5px', fontWeight: 'bold', color: '#475569', cursor: 'pointer' }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        style={{ padding: '8px 18px', backgroundColor: '#02619a', border: 'none', borderRadius: '20px', fontSize: '12.5px', fontWeight: 'bold', color: '#ffffff', cursor: 'pointer' }}
                      >
                        {editingFormId === 'new' ? 'Add Form' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                ) : null}

                {/* List Table */}
                <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Form Name</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Route Slug</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Category</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '80px' }}>Order</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Description</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', width: '90px', textAlign: 'center' }}>Status</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '220px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {requestForms.length > 0 ? (
                          [...requestForms]
                            .sort((a, b) => (a.display_order !== undefined ? Number(a.display_order) : 999) - (b.display_order !== undefined ? Number(b.display_order) : 999))
                            .map(form => (
                              <tr key={form.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '16px 20px', fontWeight: '600' }}>{form.form_name}</td>
                                <td style={{ padding: '16px 20px', color: '#02619a', fontFamily: 'monospace', fontSize: '12.5px' }}>
                                  /request/{form.route_slug}
                                </td>
                                <td style={{ padding: '16px 20px', color: '#475569', fontSize: '13px', fontWeight: '500' }}>{form.category || 'Membership'}</td>
                                <td style={{ padding: '16px 20px', color: '#475569', fontSize: '13px', textAlign: 'center' }}>{form.display_order !== undefined ? form.display_order : 1}</td>
                                <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '13px' }}>{form.description}</td>
                                <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                                  <span style={{
                                    display: 'inline-block',
                                    padding: '3px 8px',
                                    borderRadius: '12px',
                                    fontSize: '11px',
                                    fontWeight: '700',
                                    backgroundColor: form.is_active ? '#dcfce7' : '#fee2e2',
                                    color: form.is_active ? '#15803d' : '#b91c1c'
                                  }}>
                                    {form.is_active ? 'Active' : 'Inactive'}
                                  </span>
                                </td>
                                <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                    <button
                                      onClick={() => handleEditFormClick(form)}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '6px 12px',
                                        border: '1px solid #cbd5e1',
                                        borderRadius: '6px',
                                        backgroundColor: '#ffffff',
                                        color: 'var(--secondary)',
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        cursor: 'pointer'
                                      }}
                                      className="action-btn-hover-edit"
                                    >
                                      <Edit3 size={12} /> Edit
                                    </button>
                                    <button
                                      onClick={() => handleDeleteRequestForm(form.id)}
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '6px 12px',
                                        border: '1px solid #fee2e2',
                                        borderRadius: '6px',
                                        backgroundColor: '#fef2f2',
                                        color: '#ef4444',
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      <Trash2 size={12} /> Delete
                                    </button>
                                    <a
                                      href={`/request/${form.route_slug}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '6px 12px',
                                        border: '1px solid #cbd5e1',
                                        borderRadius: '6px',
                                        backgroundColor: '#ffffff',
                                        color: '#475569',
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        textDecoration: 'none',
                                        cursor: 'pointer'
                                      }}
                                      className="action-btn-hover-edit"
                                    >
                                      Preview
                                    </a>
                                  </div>
                                </td>
                              </tr>
                            ))
                        ) : (
                          <tr>
                            <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8' }}>
                              No request forms configured.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {requestFormsSubTab === 'submissions' && (
              <>
                <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Ref Number</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Form Type</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Title / Event</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Submitted By</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b' }}>Submitted At</th>
                          <th style={{ padding: '16px 20px', fontWeight: '700', color: '#0a385b', textAlign: 'center', width: '200px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {submissions.length > 0 ? (
                          submissions.map((sub, idx) => (
                            <tr key={sub.id} style={{ borderBottom: idx < submissions.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                              <td style={{ padding: '16px 20px', fontWeight: '700', color: 'var(--secondary)', fontFamily: 'monospace' }}>
                                {sub.refNum || 'N/A'}
                              </td>
                              <td style={{ padding: '16px 20px', fontWeight: '600' }}>{sub.form_name}</td>
                              <td style={{ padding: '16px 20px', color: '#334155' }}>
                                {sub.form_slug === 'membership'
                                   ? `${sub.data?.name || 'N/A'} (${sub.data?.rollNumber || 'N/A'})`
                                   : (sub.form_slug === 'event-pre-proposal' ? sub.data?.title : sub.data?.eventName)}
                              </td>
                              <td style={{ padding: '16px 20px', fontSize: '13px' }}>
                                <div style={{ fontWeight: '600' }}>
                                  {sub.form_slug === 'membership' ? sub.data?.name : sub.data?.coordinatorName}
                                </div>
                                <div style={{ color: '#64748b' }}>
                                  {sub.form_slug === 'membership' ? sub.data?.collegeEmail : sub.data?.coordinatorEmail}
                                </div>
                              </td>
                              <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '13px' }}>
                                {new Date(sub.submitted_at).toLocaleString()}
                              </td>
                              <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                  <button
                                    onClick={() => {
                                      setSelectedSubmission(sub);
                                      setIsSubModalOpen(true);
                                    }}
                                    style={{
                                      padding: '6px 12px',
                                      border: '1px solid #cbd5e1',
                                      borderRadius: '6px',
                                      backgroundColor: '#ffffff',
                                      color: 'var(--secondary)',
                                      fontSize: '12px',
                                      fontWeight: '600',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    View Details
                                  </button>
                                  <button
                                    onClick={() => handleDeleteSubmission(sub.id)}
                                    style={{
                                      padding: '6px 12px',
                                      border: '1px solid #fee2e2',
                                      borderRadius: '6px',
                                      backgroundColor: '#fef2f2',
                                      color: '#ef4444',
                                      fontSize: '12px',
                                      fontWeight: '600',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8', fontStyle: 'italic' }}>
                              No onscreen submissions recorded yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Submission Detail Modal */}
                {isSubModalOpen && selectedSubmission && (
                  <div 
                    style={{
                      position: 'fixed',
                      top: 0, left: 0, right: 0, bottom: 0,
                      backgroundColor: 'rgba(15, 23, 42, 0.6)',
                      backdropFilter: 'blur(8px)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 99999,
                      padding: '20px'
                    }}
                    onClick={() => setIsSubModalOpen(false)}
                  >
                    <div 
                      style={{
                        maxWidth: '650px',
                        width: '100%',
                        backgroundColor: '#ffffff',
                        borderRadius: '16px',
                        boxShadow: 'var(--shadow-premium)',
                        border: '1px solid var(--border-subtle)',
                        overflow: 'hidden',
                        maxHeight: '90vh',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div style={{
                        padding: '20px 24px',
                        background: 'var(--gradient-primary)',
                        color: '#ffffff',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#ffffff' }}>
                          Submission Details: {selectedSubmission.refNum}
                        </h3>
                        <button
                          onClick={() => setIsSubModalOpen(false)}
                          style={{ background: 'transparent', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex' }}
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <div style={{ padding: '24px', overflowY: 'auto', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '14.5px', textAlign: 'left' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                          <span style={{ fontWeight: '750', color: 'var(--secondary)' }}>Form Type:</span>
                          <span style={{ fontWeight: '600' }}>{selectedSubmission.form_name}</span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
                          <span style={{ fontWeight: '750', color: 'var(--secondary)' }}>Submitted At:</span>
                          <span>{new Date(selectedSubmission.submitted_at).toLocaleString()}</span>
                        </div>

                        <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#0a385b', marginTop: '12px', marginBottom: '4px', textTransform: 'uppercase' }}>Collected Data:</h4>
                        
                        {selectedSubmission.form_slug === 'event-pre-proposal' ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Event Title:</span>
                              <span style={{ fontWeight: '600', color: 'var(--primary)' }}>{selectedSubmission.data?.title}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Society (Chapter):</span>
                              <span>{selectedSubmission.data?.society}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Event Type:</span>
                              <span>{selectedSubmission.data?.eventType || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Category:</span>
                              <span>{selectedSubmission.data?.eventCategory || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Mode:</span>
                              <span>{selectedSubmission.data?.eventMode || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Scope:</span>
                              <span>{selectedSubmission.data?.eventScope || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Coordinator:</span>
                              <span>{selectedSubmission.data?.coordinatorName} ({selectedSubmission.data?.coordinatorPhone})</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Coordinator Email:</span>
                              <span>{selectedSubmission.data?.coordinatorEmail}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Acknowledge Email:</span>
                              <span>{selectedSubmission.data?.mailForAcknowledge || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Proposed Dates:</span>
                              <span>{selectedSubmission.data?.eventStartDate || selectedSubmission.data?.eventDate || 'N/A'} to {selectedSubmission.data?.eventEndDate || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Venue:</span>
                              <span>{selectedSubmission.data?.venue}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Expected Crowd:</span>
                              <span>{selectedSubmission.data?.participantCount || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Estimated Budget:</span>
                              <span style={{ fontWeight: '700', color: '#16a34a' }}>INR {selectedSubmission.data?.budget}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Contact Phone:</span>
                              <span>{selectedSubmission.data?.contactPersonPhone || 'N/A'}</span>
                            </div>
 
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Guest Speakers Details:</span>
                              <span style={{ whiteSpace: 'pre-wrap', backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}>
                                {selectedSubmission.data?.speakerDetails || 'No speaker details provided.'}
                              </span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Description & Syllabus:</span>
                              <span style={{ whiteSpace: 'pre-wrap', backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}>
                                {selectedSubmission.data?.description}
                              </span>
                            </div>
                          </div>
                        ) : selectedSubmission.form_slug === 'bill-settlement' ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Event Name:</span>
                              <span style={{ fontWeight: '600', color: 'var(--primary)' }}>{selectedSubmission.data?.eventName}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Organizer (Society):</span>
                              <span>{selectedSubmission.data?.organizer || selectedSubmission.data?.society || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Event Type:</span>
                              <span>{selectedSubmission.data?.eventType || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Category:</span>
                              <span>{selectedSubmission.data?.eventCategory || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Mode:</span>
                              <span>{selectedSubmission.data?.eventMode || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Scope:</span>
                              <span>{selectedSubmission.data?.eventScope || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Coordinator:</span>
                              <span>{selectedSubmission.data?.coordinatorName} ({selectedSubmission.data?.coordinatorPhone})</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Coordinator Email:</span>
                              <span>{selectedSubmission.data?.coordinatorEmail}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Acknowledge Email:</span>
                              <span>{selectedSubmission.data?.mailForAcknowledge || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Event Dates:</span>
                              <span>{selectedSubmission.data?.eventStartDate} to {selectedSubmission.data?.eventEndDate}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Venue:</span>
                              <span>{selectedSubmission.data?.venue || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Total Attendees:</span>
                              <span>{selectedSubmission.data?.actualParticipants}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Total Expenses:</span>
                              <span style={{ fontWeight: '700', color: '#dc2626' }}>INR {selectedSubmission.data?.totalExpenses || selectedSubmission.data?.expenses}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Contact Phone:</span>
                              <span>{selectedSubmission.data?.contactPersonPhone || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Bank Account Details:</span>
                              <span style={{ whiteSpace: 'pre-wrap', backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13.5px', fontFamily: 'monospace' }}>
                                {selectedSubmission.data?.bankDetails}
                              </span>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Settlement Remarks:</span>
                              <span style={{ whiteSpace: 'pre-wrap', backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13.5px' }}>
                                {selectedSubmission.data?.remarks || 'No remarks provided.'}
                              </span>
                            </div>
                            {selectedSubmission.data?.voucherUrl && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <span style={{ fontWeight: '700', color: '#475569' }}>Uploaded Voucher/Invoice:</span>
                                <div>
                                  <a
                                    href={selectedSubmission.data.voucherUrl}
                                    download={selectedSubmission.data.voucherName || 'voucher'}
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '8px',
                                      padding: '8px 16px',
                                      backgroundColor: 'rgba(var(--secondary-rgb), 0.05)',
                                      border: '1px solid var(--border-subtle)',
                                      borderRadius: '8px',
                                      color: 'var(--secondary)',
                                      fontWeight: '600',
                                      textDecoration: 'none',
                                      fontSize: '13px',
                                      cursor: 'pointer'
                                    }}
                                  >
                                    <FileText size={16} /> Download {selectedSubmission.data.voucherName || 'Attachment'}
                                  </a>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : selectedSubmission.form_slug === 'membership' ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Student Name:</span>
                              <span style={{ fontWeight: '600', color: 'var(--primary)' }}>{selectedSubmission.data?.name}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Roll Number:</span>
                              <span style={{ fontWeight: '600' }}>{selectedSubmission.data?.rollNumber}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Year:</span>
                              <span>{selectedSubmission.data?.year}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Department:</span>
                              <span>
                                {selectedSubmission.data?.department === 'Other' 
                                  ? `Other (${selectedSubmission.data?.customDepartment || 'N/A'})` 
                                  : (selectedSubmission.data?.department || 'N/A')}
                              </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>College Email:</span>
                              <span>{selectedSubmission.data?.collegeEmail}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Personal Email:</span>
                              <span>{selectedSubmission.data?.personalEmail}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Contact Number:</span>
                              <span>{selectedSubmission.data?.contactNumber}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Transaction ID:</span>
                              <span style={{ fontFamily: 'monospace', fontWeight: '600' }}>{selectedSubmission.data?.transactionId}</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>Payment Status:</span>
                              <span style={{ 
                                fontWeight: '700', 
                                color: selectedSubmission.data?.paymentStatus === 'Paid' ? '#16a34a' : '#dc2626',
                                backgroundColor: selectedSubmission.data?.paymentStatus === 'Paid' ? '#f0fdf4' : '#fef2f2',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                width: 'fit-content'
                              }}>
                                {selectedSubmission.data?.paymentStatus}
                              </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                              <span style={{ fontWeight: '700', color: '#475569' }}>IEEE Membership:</span>
                              <span>{selectedSubmission.data?.membershipType}</span>
                            </div>
                            
                            {selectedSubmission.data?.paymentScreenshotUrl && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid #f1f5f9', paddingTop: '12px' }}>
                                <span style={{ fontWeight: '700', color: '#475569' }}>Uploaded Payment Screenshot:</span>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  <div>
                                    <a
                                      href={selectedSubmission.data.paymentScreenshotUrl}
                                      download={selectedSubmission.data.paymentScreenshotName || 'payment_screenshot'}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        padding: '8px 16px',
                                        backgroundColor: 'rgba(var(--secondary-rgb), 0.05)',
                                        border: '1px solid var(--border-subtle)',
                                        borderRadius: '8px',
                                        color: 'var(--secondary)',
                                        fontWeight: '600',
                                        textDecoration: 'none',
                                        fontSize: '13px',
                                        cursor: 'pointer'
                                      }}
                                    >
                                      <FileText size={16} /> Download {selectedSubmission.data.paymentScreenshotName || 'Screenshot'}
                                    </a>
                                  </div>
                                  {selectedSubmission.data.paymentScreenshotUrl.startsWith('data:image/') && (
                                    <div style={{ marginTop: '8px' }}>
                                      <img 
                                        src={selectedSubmission.data.paymentScreenshotUrl} 
                                        alt="Payment Screenshot Preview" 
                                        style={{ maxWidth: '100%', maxHeight: '300px', objectFit: 'contain', borderRadius: '8px', border: '1px solid #cbd5e1' }} 
                                      />
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {Object.entries(selectedSubmission.data || {}).map(([key, val]) => (
                              <div key={key} style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '8px' }}>
                                <span style={{ fontWeight: '700', color: '#475569', textTransform: 'capitalize' }}>{key.replace(/([A-Z])/g, ' $1')}:</span>
                                <span>{typeof val === 'string' ? val : JSON.stringify(val)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={{
                        padding: '16px 24px',
                        borderTop: '1px solid #e2e8f0',
                        display: 'flex',
                        justifyContent: 'flex-end',
                        backgroundColor: '#f8fafc'
                      }}>
                        <button
                          onClick={() => setIsSubModalOpen(false)}
                          style={{
                            padding: '8px 20px',
                            backgroundColor: 'var(--secondary)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '20px',
                            fontWeight: '700',
                            fontSize: '13px',
                            cursor: 'pointer',
                            boxShadow: 'var(--shadow-glow)'
                          }}
                        >
                          Close Details
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
        {/* Tab: Database Inbox & Submissions (Contacts, Membership Joins, Feedback, Subscribers) */}
        {activeTab === 'db_inbox' && (
          <div className="animate-fade-in">
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '19px', margin: 0 }}>Database Submissions &amp; Inbox</h2>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>
                    View, update status, or delete MongoDB records submitted by website visitors.
                  </p>
                </div>
                <button type="button" className="admin-add-btn" onClick={loadDatabaseInbox} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <RefreshCw size={14} />
                  <span>Refresh from MongoDB</span>
                </button>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
                {[
                  { id: 'contact', label: `Contact Messages (${dbContacts.length})` },
                  { id: 'join', label: `Membership Joins (${dbJoins.length})` },
                  { id: 'feedback', label: `Feedback (${dbFeedbacks.length})` },
                  { id: 'newsletter', label: `Subscribers (${dbSubscribers.length})` }
                ].map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setInboxSection(sub.id)}
                    className={inboxSection === sub.id ? 'admin-add-btn' : 'action-btn-hover-edit'}
                    style={{ padding: '8px 14px' }}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {inboxError && (
                <div style={{ padding: '12px 16px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: '8px', marginBottom: '16px', fontSize: '13px' }}>
                  {inboxError}
                </div>
              )}

              {inboxLoading ? (
                <p style={{ color: '#64748b', fontSize: '13.5px' }}>Loading records from MongoDB...</p>
              ) : (
                <>
                  {inboxSection === 'contact' && (
                    <div style={{ overflowX: 'auto' }}>
                      <table>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Subject / Dept</th>
                            <th>Message</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dbContacts.length === 0 ? (
                            <tr><td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>No contact messages found.</td></tr>
                          ) : dbContacts.map((c) => (
                            <tr key={c._id}>
                              <td style={{ fontWeight: 600 }}>{c.fullName || c.name}</td>
                              <td>{c.email}</td>
                              <td>{c.department || c.subject || '-'}</td>
                              <td style={{ maxWidth: '320px' }}>{c.message}</td>
                              <td>
                                <button
                                  type="button"
                                  className="action-btn-hover-delete"
                                  onClick={async () => {
                                    if (!window.confirm('Delete this contact message from MongoDB?')) return;
                                    const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
                                    const res = await fetch(`${API}/contact/${c._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
                                    if (res.ok) setDbContacts((prev) => prev.filter((item) => item._id !== c._id));
                                  }}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {inboxSection === 'join' && (
                    <div style={{ overflowX: 'auto' }}>
                      <table>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email / Phone</th>
                            <th>Department / Year</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dbJoins.length === 0 ? (
                            <tr><td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>No membership applications found.</td></tr>
                          ) : dbJoins.map((j) => (
                            <tr key={j._id}>
                              <td style={{ fontWeight: 600 }}>{j.fullName || j.name}</td>
                              <td>{j.email}<br /><span style={{ fontSize: '12px', color: '#64748b' }}>{j.phone || ''}</span></td>
                              <td>{j.department || '-'} {j.year ? `• ${j.year}` : ''}</td>
                              <td>
                                <select
                                  value={j.status || 'Pending'}
                                  onChange={async (e) => {
                                    const status = e.target.value;
                                    const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
                                    const res = await fetch(`${API}/join/${j._id}`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                                      body: JSON.stringify({ status })
                                    });
                                    if (res.ok) setDbJoins((prev) => prev.map((item) => item._id === j._id ? { ...item, status } : item));
                                  }}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Approved">Approved</option>
                                  <option value="Rejected">Rejected</option>
                                </select>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="action-btn-hover-delete"
                                  onClick={async () => {
                                    if (!window.confirm('Delete this membership application from MongoDB?')) return;
                                    const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
                                    const res = await fetch(`${API}/join/${j._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
                                    if (res.ok) setDbJoins((prev) => prev.filter((item) => item._id !== j._id));
                                  }}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {inboxSection === 'feedback' && (
                    <div style={{ overflowX: 'auto' }}>
                      <table>
                        <thead>
                          <tr>
                            <th>Name / Email</th>
                            <th>Rating</th>
                            <th>Message</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dbFeedbacks.length === 0 ? (
                            <tr><td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>No feedback submissions found.</td></tr>
                          ) : dbFeedbacks.map((f) => (
                            <tr key={f._id}>
                              <td>{f.name || 'Anonymous'}<br /><span style={{ fontSize: '12px', color: '#64748b' }}>{f.email || ''}</span></td>
                              <td>{f.rating || '-'}</td>
                              <td>{f.message || f.comments}</td>
                              <td>
                                <button
                                  type="button"
                                  className="action-btn-hover-delete"
                                  onClick={async () => {
                                    if (!window.confirm('Delete this feedback from MongoDB?')) return;
                                    const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
                                    const res = await fetch(`${API}/feedback/${f._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
                                    if (res.ok) setDbFeedbacks((prev) => prev.filter((item) => item._id !== f._id));
                                  }}
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {inboxSection === 'newsletter' && (
                    <div style={{ overflowX: 'auto' }}>
                      <table>
                        <thead>
                          <tr>
                            <th>Subscriber Email</th>
                            <th>Subscribed At</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {dbSubscribers.length === 0 ? (
                            <tr><td colSpan={3} style={{ textAlign: 'center', color: '#64748b' }}>No newsletter subscribers found.</td></tr>
                          ) : dbSubscribers.map((s) => (
                            <tr key={s._id}>
                              <td style={{ fontWeight: 600 }}>{s.email}</td>
                              <td>{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : '-'}</td>
                              <td>
                                <button
                                  type="button"
                                  className="action-btn-hover-delete"
                                  onClick={async () => {
                                    if (!window.confirm('Remove this subscriber from MongoDB?')) return;
                                    const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
                                    const res = await fetch(`${API}/newsletter/${s._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
                                    if (res.ok) setDbSubscribers((prev) => prev.filter((item) => item._id !== s._id));
                                  }}
                                >
                                  Remove
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
        {/* Tab: Header, Footer & Branding Editor */}
        {activeTab === 'site_chrome' && (
          <div className="animate-fade-in">
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '19px', margin: 0 }}>Header, Footer &amp; Global Branding</h2>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>
                    Edit every global detail shown in the website footer, contact bar, and social links.
                  </p>
                </div>
                <button
                  type="button"
                  className="admin-save-btn"
                  onClick={() => {
                    localStorage.setItem('ieee_site_chrome_v1', JSON.stringify(siteChrome));
                    setChromeSaved(true);
                    setTimeout(() => setChromeSaved(false), 2500);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Save size={15} />
                  <span>Save Footer &amp; Branding</span>
                </button>
              </div>

              {chromeSaved && (
                <div style={{ padding: '10px 14px', background: '#dcfce7', color: '#15803d', borderRadius: '8px', marginBottom: '16px', fontSize: '13px', fontWeight: 600 }}>
                  Footer &amp; branding details saved to MongoDB.
                </div>
              )}

              <div className="admin-form-row-2col" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                <div>
                  <label>Student Branch Title</label>
                  <input type="text" value={siteChrome.brandName} onChange={(e) => setSiteChrome({ ...siteChrome, brandName: e.target.value })} style={{ width: '100%', marginTop: '6px' }} />
                </div>
                <div>
                  <label>Student Branch Code</label>
                  <input type="text" value={siteChrome.branchCode} onChange={(e) => setSiteChrome({ ...siteChrome, branchCode: e.target.value })} style={{ width: '100%', marginTop: '6px' }} />
                </div>
                <div>
                  <label>Official Contact Email</label>
                  <input type="email" value={siteChrome.email} onChange={(e) => setSiteChrome({ ...siteChrome, email: e.target.value })} style={{ width: '100%', marginTop: '6px' }} />
                </div>
                <div>
                  <label>Contact Phone Number</label>
                  <input type="text" value={siteChrome.phone} onChange={(e) => setSiteChrome({ ...siteChrome, phone: e.target.value })} style={{ width: '100%', marginTop: '6px' }} />
                </div>
                <div>
                  <label>Instagram URL</label>
                  <input type="text" value={siteChrome.instagramUrl} onChange={(e) => setSiteChrome({ ...siteChrome, instagramUrl: e.target.value })} style={{ width: '100%', marginTop: '6px' }} />
                </div>
                <div>
                  <label>LinkedIn URL</label>
                  <input type="text" value={siteChrome.linkedinUrl} onChange={(e) => setSiteChrome({ ...siteChrome, linkedinUrl: e.target.value })} style={{ width: '100%', marginTop: '6px' }} />
                </div>
                <div>
                  <label>YouTube URL</label>
                  <input type="text" value={siteChrome.youtubeUrl} onChange={(e) => setSiteChrome({ ...siteChrome, youtubeUrl: e.target.value })} style={{ width: '100%', marginTop: '6px' }} />
                </div>
                <div>
                  <label>Footer Logo URL or Upload</label>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    <input type="text" value={siteChrome.logoUrl} onChange={(e) => setSiteChrome({ ...siteChrome, logoUrl: e.target.value })} style={{ flex: 1 }} />
                    <label className="action-btn-hover-edit" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', margin: 0 }}>
                      <UploadCloud size={14} />
                      <span>Upload</span>
                      <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const b64 = await compressImage(f);
                        setSiteChrome((prev) => ({ ...prev, logoUrl: b64 }));
                      }} />
                    </label>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '16px', display: 'grid', gap: '14px' }}>
                <div>
                  <label>Footer Tagline</label>
                  <textarea rows={2} value={siteChrome.tagline} onChange={(e) => setSiteChrome({ ...siteChrome, tagline: e.target.value })} style={{ width: '100%', marginTop: '6px' }} />
                </div>
                <div>
                  <label>Campus Address</label>
                  <textarea rows={3} value={siteChrome.address} onChange={(e) => setSiteChrome({ ...siteChrome, address: e.target.value })} style={{ width: '100%', marginTop: '6px' }} />
                </div>
                <div>
                  <label>Custom Copyright Text (leave blank for automatic year)</label>
                  <input type="text" value={siteChrome.copyright} onChange={(e) => setSiteChrome({ ...siteChrome, copyright: e.target.value })} placeholder="© 2026 KEC IEEE Student Branch..." style={{ width: '100%', marginTop: '6px' }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab: All Database Settings (Raw & Small Details CRUD) */}
        {activeTab === 'all_settings' && (
          <div className="animate-fade-in">
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
                <div>
                  <h2 style={{ fontSize: '19px', margin: 0 }}>All Website Settings (Direct MongoDB CRUD)</h2>
                  <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0' }}>
                    Create, edit, or delete any setting key stored in MongoDB without opening the database console.
                  </p>
                </div>
                <button type="button" className="admin-add-btn" onClick={loadAllSettings} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <RefreshCw size={14} />
                  <span>Reload All Keys ({allSettingsList.length})</span>
                </button>
              </div>

              {/* Add / Upsert New Setting Key */}
              <div style={{ padding: '14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', marginBottom: '18px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>Create or Overwrite a Setting Key</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '10px', alignItems: 'start' }}>
                  <input type="text" value={newSettingKey} onChange={(e) => setNewSettingKey(e.target.value)} placeholder="Key (e.g. ieee_custom_banner)" />
                  <input type="text" value={newSettingVal} onChange={(e) => setNewSettingVal(e.target.value)} placeholder="Text, number, URL, or JSON value" />
                  <button
                    type="button"
                    className="admin-add-btn"
                    onClick={async () => {
                      const k = newSettingKey.trim();
                      if (!k) return;
                      let parsed = newSettingVal;
                      try { parsed = JSON.parse(newSettingVal); } catch {}
                      const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
                      const res = await fetch(`${API}/settings/${encodeURIComponent(k)}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                        body: JSON.stringify({ value: parsed })
                      });
                      if (res.ok) {
                        setNewSettingKey('');
                        setNewSettingVal('');
                        loadAllSettings();
                      }
                    }}
                  >
                    Save Key
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <input
                  type="text"
                  value={settingsFilter}
                  onChange={(e) => setSettingsFilter(e.target.value)}
                  placeholder="Filter settings by key name or value..."
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Setting Key</th>
                      <th>Value Preview</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allSettingsList
                      .filter((s) => {
                        const q = settingsFilter.trim().toLowerCase();
                        if (!q) return true;
                        const valStr = typeof s.value === 'string' ? s.value : JSON.stringify(s.value || '');
                        return (s.key || '').toLowerCase().includes(q) || valStr.toLowerCase().includes(q);
                      })
                      .map((s) => {
                        const valStr = typeof s.value === 'string' ? s.value : JSON.stringify(s.value, null, 2);
                        const isEditing = editingSettingKey === s.key;
                        return (
                          <tr key={s.key}>
                            <td style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '12.5px', verticalAlign: 'top' }}>{s.key}</td>
                            <td style={{ maxWidth: '520px' }}>
                              {isEditing ? (
                                <textarea
                                  rows={6}
                                  value={editingSettingVal}
                                  onChange={(e) => setEditingSettingVal(e.target.value)}
                                  style={{ width: '100%', fontFamily: 'monospace', fontSize: '12px' }}
                                />
                              ) : (
                                <div style={{ fontSize: '12.5px', color: '#475569', maxHeight: '72px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                  {valStr?.slice(0, 260)}{valStr && valStr.length > 260 ? '...' : ''}
                                </div>
                              )}
                            </td>
                            <td style={{ verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                              {isEditing ? (
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <button
                                    type="button"
                                    className="admin-save-btn"
                                    style={{ padding: '6px 12px' }}
                                    onClick={async () => {
                                      let parsed = editingSettingVal;
                                      try { parsed = JSON.parse(editingSettingVal); } catch {}
                                      const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
                                      const res = await fetch(`${API}/settings/${encodeURIComponent(s.key)}`, {
                                        method: 'PUT',
                                        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                                        body: JSON.stringify({ value: parsed })
                                      });
                                      if (res.ok) {
                                        setEditingSettingKey(null);
                                        loadAllSettings();
                                      }
                                    }}
                                  >
                                    Save
                                  </button>
                                  <button type="button" className="action-btn-hover-edit" onClick={() => setEditingSettingKey(null)}>Cancel</button>
                                </div>
                              ) : (
                                <div style={{ display: 'flex', gap: '6px' }}>
                                  <button
                                    type="button"
                                    className="action-btn-hover-edit"
                                    onClick={() => {
                                      setEditingSettingKey(s.key);
                                      setEditingSettingVal(valStr || '');
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="action-btn-hover-delete"
                                    onClick={async () => {
                                      if (!window.confirm(`Delete setting "${s.key}" from MongoDB?`)) return;
                                      const token = sessionStorage.getItem('ieee_admin_token') || localStorage.getItem('ieee_admin_token');
                                      const res = await fetch(`${API}/settings/${encodeURIComponent(s.key)}`, {
                                        method: 'DELETE',
                                        headers: token ? { Authorization: `Bearer ${token}` } : {}
                                      });
                                      if (res.ok) setAllSettingsList((prev) => prev.filter((item) => item.key !== s.key));
                                    }}
                                  >
                                    Delete
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        </main>
      </div>

      {/* CRUD Add/Edit Overlay Modal */}
      {isModalOpen && (
        <div 
          className="modal-overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
        >
          <div 
            className="card modal-card"
            style={{
              maxWidth: '560px',
              width: '100%',
              backgroundColor: 'var(--bg-card)',
              borderRadius: '20px',
              boxShadow: 'var(--shadow-premium)',
              overflow: 'hidden',
              border: '1px solid var(--border-subtle)',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              animation: 'modal-slide-up 0.25s ease-out'
            }}
          >
            {/* Modal Header */}
            <div 
              className="modal-header"
              style={{
                padding: '20px 24px',
                background: 'var(--gradient-primary)',
                color: '#ffffff',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexShrink: 0
              }}
            >
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#ffffff' }}>
                {modalMode === 'add' ? 'Create New Entry' : 'Edit Existing Entry'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex' }}
              >
                <X size={20} />
              </button>
            </div>
            
            {/* Modal Body Container with Scroll support */}
            <form onSubmit={handleSaveItem} style={{ padding: '24px', overflowY: 'auto', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Conditional Form: Gallery */}
              {modalType === 'gallery' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Category/Tag</label>
                    <select
                      value={formCat}
                      onChange={(e) => setFormCat(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', backgroundColor: '#ffffff' }}
                    >
                      <option value="Workshop">Workshop</option>
                      <option value="Exhibition">Exhibition</option>
                      <option value="Seminar">Seminar</option>
                      <option value="Hands-on">Hands-on</option>
                      <option value="Hackathon">Hackathon</option>
                      <option value="Meeting">Meeting</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Flutter Workshop 2026"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Description</label>
                    <textarea
                      required
                      rows="4"
                      placeholder="Provide details about what occurred in this photo log..."
                      value={formText}
                      onChange={(e) => setFormText(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', resize: 'none', fontFamily: 'inherit' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Upload Images</label>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImagesUpload}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', backgroundColor: '#ffffff' }}
                    />
                    {formImages.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px', padding: '8px', backgroundColor: '#f8fafc', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                        {formImages.map((img, idx) => (
                          <div key={idx} style={{ position: 'relative', width: '64px', height: '64px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #cbd5e1' }}>
                            <img src={img} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <button
                              type="button"
                              onClick={() => removeFormImage(idx)}
                              style={{ position: 'absolute', top: '2px', right: '2px', backgroundColor: 'rgba(239, 68, 68, 0.9)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '16px', height: '16px', fontSize: '9px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Conditional Form: Events */}
              {modalType === 'event' && (
                <>
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Event Classification</label>
                      <select
                        value={eventIsUpcoming ? 'upcoming' : 'past'}
                        onChange={(e) => setEventIsUpcoming(e.target.value === 'upcoming')}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', backgroundColor: '#ffffff' }}
                      >
                        <option value="upcoming">Upcoming Event (Accepts registration)</option>
                        <option value="past">Completed Event (Logs event highlights)</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Event Type / Tag</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Workshop, Hackathon"
                        value={eventTag}
                        onChange={(e) => setEventTag(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Event Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Flutter Bootcamp 2026"
                      value={eventTitle}
                      onChange={(e) => setEventTitle(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Description</label>
                    <textarea
                      required
                      rows="3"
                      placeholder="Explain what the event is about..."
                      value={eventDesc}
                      onChange={(e) => setEventDesc(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', resize: 'none', fontFamily: 'inherit' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '4px', textTransform: 'uppercase' }}>Date</label>
                      <input
                        type="text"
                        required
                        placeholder="June 12, 2026"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '4px', textTransform: 'uppercase' }}>Time (Upcoming only)</label>
                      <input
                        type="text"
                        placeholder="09:00 AM - 04:30 PM"
                        disabled={!eventIsUpcoming}
                        value={eventTime}
                        onChange={(e) => setEventTime(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', backgroundColor: eventIsUpcoming ? '#ffffff' : '#f1f5f9' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Venue Location</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Advanced Computing Lab, KEC"
                      value={eventVenue}
                      onChange={(e) => setEventVenue(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>

                  {eventIsUpcoming ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Registration URL</label>
                        <input
                          type="text"
                          required={eventIsUpcoming}
                          placeholder="https://forms.gle/..."
                          value={eventLink}
                          onChange={(e) => setEventLink(e.target.value)}
                          style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                        />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <input
                          type="checkbox"
                          id="eventShowNewBadge"
                          checked={eventShowNewBadge}
                          onChange={(e) => setEventShowNewBadge(e.target.checked)}
                          style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                        <label htmlFor="eventShowNewBadge" style={{ fontSize: '13px', fontWeight: '600', color: '#0f172a', cursor: 'pointer', userSelect: 'none' }}>
                          Highlight with "NEW" Badge / Sticker
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Completed Highlight / Summary</label>
                        <input
                          type="text"
                          required={!eventIsUpcoming}
                          placeholder="e.g. 50+ participants built smart IoT nodes."
                          value={eventHighlights}
                          onChange={(e) => setEventHighlights(e.target.value)}
                          style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                        />
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                        <input
                          type="checkbox"
                          id="isEventHighlighted"
                          checked={isEventHighlighted}
                          onChange={(e) => setIsEventHighlighted(e.target.checked)}
                          style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                        <label htmlFor="isEventHighlighted" style={{ fontSize: '13px', fontWeight: '700', color: '#0a385b', cursor: 'pointer', userSelect: 'none' }}>
                          Feature in Event Highlights Carousel (Max 5)
                        </label>
                      </div>

                      {isEventHighlighted && (
                        <div style={{ padding: '16px', border: '1.5px solid var(--border-subtle)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '16px', backgroundColor: '#ffffff' }} className="animate-fade-in">
                          <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Highlight Description</label>
                            <textarea
                              rows="3"
                              placeholder="Write a custom description specifically for the highlight card..."
                              value={highlightDescription}
                              onChange={(e) => setHighlightDescription(e.target.value)}
                              style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', resize: 'none', fontFamily: 'inherit' }}
                            />
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Card Header Cover Image</label>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                  const file = e.target.files[0];
                                  if (file) {
                                    try {
                                      const compressed = await compressImage(file);
                                      setHighlightImage(compressed);
                                    } catch (err) {
                                      console.error("Compression error:", err);
                                    }
                                  }
                                }}
                                style={{ fontSize: '12px' }}
                              />
                              <p style={{ fontSize: '10.5px', color: '#64748b', marginTop: '4px' }}>Recommended size: 800x600px. Upload overrides gradient theme.</p>
                            </div>
                            
                            <div>
                              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Fallback Gradient Theme</label>
                              <select
                                value={highlightTheme}
                                onChange={(e) => setHighlightTheme(e.target.value)}
                                style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', backgroundColor: '#ffffff' }}
                              >
                                <option value="IEEE Blue">IEEE Blue</option>
                                <option value="Purple">Purple</option>
                                <option value="Cyan">Cyan</option>
                                <option value="Green">Green</option>
                                <option value="Teal">Teal</option>
                              </select>
                            </div>
                          </div>

                          {highlightImage && (
                            <div style={{ position: 'relative', width: '120px', height: '90px', borderRadius: '6px', overflow: 'hidden', border: '1px solid #cbd5e1', marginTop: '8px' }}>
                              <img src={highlightImage} alt="Highlight Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              <button
                                type="button"
                                onClick={() => setHighlightImage(null)}
                                style={{ position: 'absolute', top: '4px', right: '4px', backgroundColor: 'rgba(239, 68, 68, 0.9)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '20px', height: '20px', fontSize: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
                                title="Remove Cover Image"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* Conditional Form: Achievements */}
              {modalType === 'achievement' && (
                <>
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Category/Tag</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Student Accomplishment"
                        value={achCategory}
                        onChange={(e) => setAchCategory(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Lucide Icon Type</label>
                      <select
                        value={achIconType}
                        onChange={(e) => setAchIconType(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', backgroundColor: '#ffffff' }}
                      >
                        <option value="trophy">Trophy (Gold)</option>
                        <option value="award">Award (Silver)</option>
                        <option value="star">Star (Orange)</option>
                        <option value="sparkles">Sparkles (Bronze)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Achievement Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. First Prize in Hackathon"
                      value={achTitle}
                      onChange={(e) => setAchTitle(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Description</label>
                    <textarea
                      required
                      rows="4"
                      placeholder="Details of the accomplishment, prize won, or recognition received..."
                      value={achDesc}
                      onChange={(e) => setAchDesc(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', resize: 'none', fontFamily: 'inherit' }}
                    />
                  </div>
                </>
              )}

              {/* Conditional Form: Societies (Faculties) */}
              {modalType === 'society' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '60vh', overflowY: 'auto', paddingRight: '4px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Society Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Computer Society (CS Society)"
                      value={societyName}
                      onChange={(e) => setSocietyName(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>

                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', backgroundColor: '#f8fafc' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#0a385b', marginTop: 0, marginBottom: '10px', textTransform: 'uppercase' }}>Faculty In-Charge 1</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <input
                        type="text"
                        required
                        placeholder="Name"
                        value={fac1Name}
                        onChange={(e) => setFac1Name(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                      />
                      <input
                        type="text"
                        required
                        placeholder="Position (e.g. Society Chairman)"
                        value={fac1Position}
                        onChange={(e) => setFac1Position(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                      />
                      <input
                        type="text"
                        required
                        placeholder="Phone Number"
                        value={fac1Phone}
                        onChange={(e) => setFac1Phone(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                      />
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Profile Image</label>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          {fac1Image && <AvatarThumb src={fac1Image} name={fac1Name || 'Faculty 1'} size={40} style={{ borderRadius: '50%' }} />}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files[0];
                              if (file) {
                                try {
                                  const base64 = await compressImage(file);
                                  setFac1Image(base64);
                                } catch (err) {
                                  console.error("Compression error:", err);
                                }
                              }
                            }}
                            style={{ fontSize: '12px' }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '12px', backgroundColor: '#f8fafc' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#0a385b', marginTop: 0, marginBottom: '10px', textTransform: 'uppercase' }}>Faculty In-Charge 2</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <input
                        type="text"
                        required
                        placeholder="Name"
                        value={fac2Name}
                        onChange={(e) => setFac2Name(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                      />
                      <input
                        type="text"
                        required
                        placeholder="Position (e.g. Society Vice Chairman)"
                        value={fac2Position}
                        onChange={(e) => setFac2Position(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                      />
                      <input
                        type="text"
                        required
                        placeholder="Phone Number"
                        value={fac2Phone}
                        onChange={(e) => setFac2Phone(e.target.value)}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                      />
                      <div>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>Profile Image</label>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          {fac2Image && <AvatarThumb src={fac2Image} name={fac2Name || 'Faculty 2'} size={40} style={{ borderRadius: '50%' }} />}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={async (e) => {
                              const file = e.target.files[0];
                              if (file) {
                                try {
                                  const base64 = await compressImage(file);
                                  setFac2Image(base64);
                                } catch (err) {
                                  console.error("Compression error:", err);
                                }
                              }
                            }}
                            style={{ fontSize: '12px' }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional Form: Students */}
              {modalType === 'student' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sneha R."
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Department</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Computer Science"
                        value={studentDept}
                        onChange={(e) => setStudentDept(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Year of Study</label>
                      <select
                        value={studentYear}
                        onChange={(e) => setStudentYear(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', backgroundColor: '#ffffff' }}
                      >
                        <option value="">Select Year</option>
                        <option value="I">I</option>
                        <option value="II">II</option>
                        <option value="III">III</option>
                        <option value="IV">IV</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>IEEE Membership Number</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 92837482"
                        value={studentIeeeNumber}
                        onChange={(e) => setStudentIeeeNumber(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Position</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Chairman, Society Chairman..."
                        value={studentPosition}
                        onChange={(e) => setStudentPosition(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Email</label>
                      <input type="email" placeholder="e.g. student@kongu.edu" value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Phone</label>
                      <input type="text" placeholder="e.g. +91 9876543210" value={studentPhone} onChange={(e) => setStudentPhone(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }} />
                    </div>
                  </div>
                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>LinkedIn Profile</label>
                    <input type="url" placeholder="e.g. https://linkedin.com/in/username" value={studentLinkedin} onChange={(e) => setStudentLinkedin(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Society</label>
                    <select
                      value={studentSociety}
                      onChange={(e) => setStudentSociety(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', backgroundColor: '#ffffff' }}
                    >
                      <option value="IEEE KEC SB">IEEE KEC SB</option>
                      {societies.map((s) => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Profile Image</label>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      {studentImage && <AvatarThumb src={studentImage} name={studentName || 'Student'} size={46} style={{ borderRadius: '50%' }} />}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (file) {
                            try {
                              const base64 = await compressImage(file);
                              setStudentImage(base64);
                            } catch (err) {
                              console.error("Compression error:", err);
                            }
                          }
                        }}
                        style={{ width: '100%', fontSize: '13px' }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional Form: Committees */}
              {modalType === 'committee' && (
                <>
                  <div style={{ display: 'flex', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Committee Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Technical Committee"
                        value={commName}
                        onChange={(e) => setCommName(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Volunteers Count</label>
                      <input
                        type="number"
                        required
                        value={commTeamCount}
                        onChange={(e) => setCommTeamCount(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Description / Focus Area</label>
                    <textarea
                      required
                      rows="3"
                      placeholder="Outline what this volunteer group handles..."
                      value={commDesc}
                      onChange={(e) => setCommDesc(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', resize: 'none', fontFamily: 'inherit' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '4px', textTransform: 'uppercase' }}>Committee Lead</label>
                      <input
                        type="text"
                        required
                        placeholder="Manoj Kumar K. (Final ECE)"
                        value={commLead}
                        onChange={(e) => setCommLead(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '4px', textTransform: 'uppercase' }}>Committee Co-Lead</label>
                      <input
                        type="text"
                        required
                        placeholder="Sandhiya R. (Third CSE)"
                        value={commCoLead}
                        onChange={(e) => setCommCoLead(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                  </div>
                </>
              )}

              {modalType === 'researchpaper' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Paper Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Smart Assistive Glove for Quadriplegic Patients"
                      value={paperTitle}
                      onChange={(e) => setPaperTitle(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Authors / Student Names</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Abhishek M., Sneha R."
                      value={paperAuthors}
                      onChange={(e) => setPaperAuthors(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Category</label>
                      <select
                        value={paperCategory}
                        onChange={(e) => setPaperCategory(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      >
                        <option value="IEEE">IEEE</option>
                        <option value="Conference">Conference</option>
                        <option value="Journal">Journal</option>
                        <option value="Thesis">Thesis</option>
                        <option value="Workshop">Workshop</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Year</label>
                      <input
                        type="number"
                        value={paperYear}
                        onChange={(e) => setPaperYear(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Abstract / Description</label>
                    <textarea
                      required
                      rows="3"
                      placeholder="Brief summary of the research paper..."
                      value={paperDesc}
                      onChange={(e) => setPaperDesc(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', resize: 'none', fontFamily: 'inherit' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Paper File (Optional)</label>
                    <input
                      type="text"
                      placeholder="paper_filename.pdf or URL"
                      value={paperFile || ''}
                      onChange={(e) => setPaperFile(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                    <p style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}><Paperclip size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />Provide file name or download link</p>
                  </div>
                </>
              )}

              {modalType === 'news' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>News Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. IEEE KEC wins Best Branch Award"
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>News Source / Publication</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Erode Daily, Tech Journal"
                        value={newsSource}
                        onChange={(e) => setNewsSource(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>Date</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Oct 14, 2025"
                        value={newsDate}
                        onChange={(e) => setNewsDate(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>News Summary / Snippet</label>
                    <textarea
                      required
                      rows="3"
                      placeholder="Brief description of the news..."
                      value={newsSnippet}
                      onChange={(e) => setNewsSnippet(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', resize: 'none', fontFamily: 'inherit' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '8px', textTransform: 'uppercase' }}>Cover Image Options</label>
                    <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer', fontWeight: '600', color: '#475569' }}>
                        <input
                          type="radio"
                          name="newsCoverStyle"
                          checked={newsCoverType === 'color'}
                          onChange={() => setNewsCoverType('color')}
                        />
                        Use Color Theme
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: 'pointer', fontWeight: '600', color: '#475569' }}>
                        <input
                          type="radio"
                          name="newsCoverStyle"
                          checked={newsCoverType === 'image'}
                          onChange={() => setNewsCoverType('image')}
                        />
                        Upload Custom Image
                      </label>
                    </div>

                    {newsCoverType === 'color' ? (
                      <div>
                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                          {['#f59e0b', '#8b5cf6', '#10b981', '#ef4444', '#06b6d4', '#ec4899', '#3b82f6', '#f97316'].map(color => (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setNewsColor(color)}
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '8px',
                                backgroundColor: color,
                                border: newsColor === color ? '3px solid #0a385b' : '2px solid #e2e8f0',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                              }}
                              title={`Select color ${color}`}
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleNewsImageUpload}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', backgroundColor: '#ffffff' }}
                        />
                        {newsImage && (
                          <div style={{ position: 'relative', width: '150px', height: '90px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #cbd5e1', marginTop: '4px' }}>
                            <img src={newsImage} alt="News Cover Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <button
                              type="button"
                              onClick={() => setNewsImage(null)}
                              style={{ position: 'absolute', top: '4px', right: '4px', backgroundColor: 'rgba(239, 68, 68, 0.9)', color: '#ffffff', border: 'none', borderRadius: '50%', width: '20px', height: '20px', fontSize: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}

              {modalType === 'newsletter' && (
                <>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Newsletter Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. KEC IEEE SB Horizon - Annual Newsletter"
                      value={newsletterTitle}
                      onChange={(e) => setNewsletterTitle(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>
                        Society / Chapter *
                      </label>
                      <select
                        value={newsletterSociety}
                        onChange={(e) => setNewsletterSociety(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px', backgroundColor: '#ffffff' }}
                      >
                        <option value="KEC IEEE SB">KEC IEEE SB</option>
                        <option value="IEEE Computer Society(CS)">IEEE Computer Society(CS)</option>
                        <option value="IEEE Antennas & Propagation Society">IEEE Antennas & Propagation Society</option>
                        <option value="IEEE Women in Engineering">IEEE Women in Engineering</option>
                        <option value="IEEE Robotics & Automation Society">IEEE Robotics & Automation Society</option>
                        <option value="IEEE Power & Energy Society">IEEE Power & Energy Society</option>
                        <option value="IEEE Communications Society">IEEE Communications Society</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>
                        Volume & Issue *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Volume 8 • Issue 1"
                        value={newsletterVolume}
                        onChange={(e) => setNewsletterVolume(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>
                        Publication Date *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. January 2026"
                        value={newsletterDate}
                        onChange={(e) => setNewsletterDate(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>
                        Pages Count
                      </label>
                      <input
                        type="number"
                        min="1"
                        placeholder="e.g. 28"
                        value={newsletterPages}
                        onChange={(e) => setNewsletterPages(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Editor / Editorial Committee Desk
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Student Branch Editorial Board"
                      value={newsletterEditor}
                      onChange={(e) => setNewsletterEditor(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Cover Image (URL or Upload)
                    </label>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/... or /assets/..."
                        value={newsletterCover}
                        onChange={(e) => setNewsletterCover(e.target.value)}
                        style={{ flex: 1, padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px' }}
                      />
                      <label style={{
                        padding: '10px 14px',
                        backgroundColor: '#f1f5f9',
                        color: '#0a385b',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        whiteSpace: 'nowrap'
                      }}>
                        <UploadCloud size={14} /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleNewsletterCoverUpload}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>

                    {newsletterCover && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <img
                          src={newsletterCover}
                          alt="Cover Preview"
                          style={{ width: '50px', height: '65px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                          onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=800&auto=format&fit=max'; }}
                        />
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                          <span style={{ fontSize: '12px', fontWeight: '600', color: '#0f172a', display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                            Cover Image Loaded
                          </span>
                          <span style={{ fontSize: '11px', color: '#64748b' }}>Preview dimensions fit 3:4 newsletter portrait</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setNewsletterCover('')}
                          style={{ padding: '4px 8px', backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '4px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Editorial Summary *
                    </label>
                    <textarea
                      required
                      rows="3"
                      placeholder="Brief summary of this edition, highlighting the overarching theme and achievements..."
                      value={newsletterEditorial}
                      onChange={(e) => setNewsletterEditorial(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px', resize: 'none', fontFamily: 'inherit' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Key Featured Highlights (One per line)
                    </label>
                    <textarea
                      rows="4"
                      placeholder="IEEE Madras Section Outstanding Branch Recognition&#10;Student Branch Executive Committee Inductions&#10;Over 12 student research papers published in IEEE Xplore"
                      value={newsletterHighlights}
                      onChange={(e) => setNewsletterHighlights(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '13.5px', fontFamily: 'inherit' }}
                    />
                    <p style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}><Lightbulb size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />Enter each key article/topic on a separate line</p>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#0a385b', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Downloadable File URL (Optional PDF Link)
                    </label>
                    <input
                      type="text"
                      placeholder="https://drive.google.com/... or /docs/newsletter_vol8.pdf"
                      value={newsletterFileUrl}
                      onChange={(e) => setNewsletterFileUrl(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '14px' }}
                    />
                  </div>
                </>
              )}

              {/* Modal Actions */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{ padding: '10px 22px', fontSize: '13.5px', fontWeight: '700', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)', backgroundColor: 'transparent', borderRadius: '30px', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px 22px', fontSize: '13.5px', fontWeight: '700', color: '#ffffff', backgroundColor: 'var(--secondary)', border: 'none', borderRadius: '30px', cursor: 'pointer' }}
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Image Preview Modal */}
      {selectedPreviewImage && (
        <div 
          className="modal-overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '24px'
          }}
          onClick={() => setSelectedPreviewImage(null)}
        >
          <div 
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '16px',
              maxWidth: '860px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid #e2e8f0',
              animation: 'modal-slide-up 0.2s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 22px',
              backgroundColor: '#0B192C',
              color: '#ffffff'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ImageIcon size={18} style={{ color: '#38bdf8' }} />
                <span style={{ fontSize: '14px', fontWeight: 600 }}>{selectedPreviewImage.name || 'Image Preview'}</span>
              </div>
              <button 
                type="button"
                onClick={() => setSelectedPreviewImage(null)}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: 'none',
                  color: '#ffffff',
                  borderRadius: '50%',
                  width: '30px',
                  height: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                title="Close"
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '20px', backgroundColor: '#09121f', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '320px', maxHeight: '72vh' }}>
              <img 
                src={resolveAsset(selectedPreviewImage.url)} 
                alt="Full View" 
                style={{ maxWidth: '100%', maxHeight: '68vh', objectFit: 'contain', borderRadius: '8px' }}
                onError={(e) => {
                  if (!e.target.dataset.tried) {
                    e.target.dataset.tried = '1';
                    if (selectedPreviewImage.url && !selectedPreviewImage.url.startsWith('data:') && !selectedPreviewImage.url.startsWith('http')) {
                      const cleanName = selectedPreviewImage.url.split('/').pop();
                      e.target.src = `/assets/${cleanName}`;
                      return;
                    }
                  }
                  e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop';
                }}
              />
            </div>
            <div style={{ padding: '14px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                Aspect Ratio: 16:7 (1440 × 600 px recommended for Hero Carousel)
              </span>
              <button
                type="button"
                onClick={() => setSelectedPreviewImage(null)}
                className="admin-btn-secondary"
                style={{ padding: '7px 18px', fontSize: '13px' }}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes modal-slide-up {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin 1.5s linear infinite;
        }
        /* Keyframes */
        @keyframes modal-slide-up {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin 1.5s linear infinite;
        }

        /* Unified styling across entire admin shell */
        .admin-shell {
          color: #0f172a !important;
        }

        /* Clean titles with balanced weights */
        .admin-shell h2, 
        .admin-shell h3, 
        .admin-shell h4 {
          font-weight: 600 !important;
          color: #0f172a !important;
        }

        .admin-shell label {
          font-weight: 500 !important;
          color: #334155 !important;
          font-size: 13px !important;
        }

        /* Cards across all tabs */
        .admin-shell .card {
          background-color: #ffffff !important;
          border: 1px solid #e2e8f0 !important;
          border-radius: 14px !important;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.02) !important;
          padding: 26px 30px !important;
          margin-bottom: 24px !important;
        }

        /* Inputs, selects, textareas */
        .admin-shell input:not([type="checkbox"]):not([type="radio"]),
        .admin-shell select,
        .admin-shell textarea {
          border: 1px solid #cbd5e1 !important;
          background-color: #ffffff !important;
          border-radius: 8px !important;
          color: #0f172a !important;
          padding: 10px 14px !important;
          font-size: 13.5px !important;
          font-weight: 400 !important;
          outline: none !important;
          transition: border-color 0.15s ease, box-shadow 0.15s ease !important;
        }

        .admin-shell input:not([type="checkbox"]):not([type="radio"]):focus,
        .admin-shell select:focus,
        .admin-shell textarea:focus {
          border-color: #0284c7 !important;
          background-color: #ffffff !important;
          box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.12) !important;
        }

        /* Buttons across all pages */
        .admin-shell .admin-add-btn,
        .admin-shell .admin-save-btn,
        .admin-shell button[type="submit"] {
          background: linear-gradient(135deg, #0284c7 0%, #00629B 100%) !important;
          color: #ffffff !important;
          border-radius: 8px !important;
          font-weight: 600 !important;
          font-size: 13.5px !important;
          padding: 10px 20px !important;
          box-shadow: 0 2px 8px rgba(2, 132, 199, 0.24) !important;
          border: 1px solid transparent !important;
          cursor: pointer !important;
          transition: all 0.15s ease !important;
        }

        .admin-shell .admin-add-btn:hover,
        .admin-shell .admin-save-btn:hover,
        .admin-shell button[type="submit"]:hover {
          background: linear-gradient(135deg, #0369a1 0%, #004e7c 100%) !important;
          box-shadow: 0 4px 14px rgba(2, 132, 199, 0.32) !important;
          transform: translateY(-1px) !important;
        }

        /* Table headers & rows across all 16 tabs */
        .admin-shell table {
          border-collapse: collapse !important;
          width: 100% !important;
          text-align: left !important;
        }
        .admin-shell thead tr {
          background-color: #f8fafc !important;
          border-bottom: 1px solid #e2e8f0 !important;
        }
        .admin-shell th {
          padding: 14px 18px !important;
          font-weight: 600 !important;
          font-size: 12px !important;
          letter-spacing: 0.5px !important;
          text-transform: uppercase !important;
          color: #64748b !important;
          background-color: #f8fafc !important;
        }
        .admin-shell tbody tr {
          border-bottom: 1px solid #f1f5f9 !important;
          transition: background-color 0.15s ease !important;
        }
        .admin-shell tbody tr:hover {
          background-color: #f8fafc !important;
        }
        .admin-shell td {
          padding: 14px 18px !important;
          color: #334155 !important;
          font-size: 13.5px !important;
          font-weight: 400 !important;
        }

        /* Action buttons in tables */
        .action-btn-hover-edit {
          color: #0284c7 !important;
          border: 1px solid #bae6fd !important;
          background-color: #eff6ff !important;
          border-radius: 6px !important;
          padding: 6px 10px !important;
          font-size: 12.5px !important;
          font-weight: 500 !important;
          cursor: pointer !important;
          transition: all 0.15s ease !important;
        }
        .action-btn-hover-edit:hover {
          background-color: #e0f2fe !important;
          border-color: #7dd3fc !important;
          color: #0369a1 !important;
        }

        .action-btn-hover-delete {
          color: #ef4444 !important;
          border: 1px solid #fecaca !important;
          background-color: #fef2f2 !important;
          border-radius: 6px !important;
          padding: 6px 10px !important;
          font-size: 12.5px !important;
          font-weight: 500 !important;
          cursor: pointer !important;
          transition: all 0.15s ease !important;
        }
        .action-btn-hover-delete:hover {
          background-color: #fee2e2 !important;
          border-color: #fca5a5 !important;
          color: #dc2626 !important;
        }

        /* Overlay Modals */
        .modal-overlay {
          backdrop-filter: blur(6px) !important;
          background-color: rgba(15, 23, 42, 0.5) !important;
        }
        .modal-card {
          border-radius: 16px !important;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04) !important;
          border: 1px solid #e2e8f0 !important;
          background: #ffffff !important;
        }
        .modal-header {
          background: #0B192C !important;
          color: #ffffff !important;
          padding: 18px 24px !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
        }
      `}</style>
    </div>
  );
};

export default Admin;
