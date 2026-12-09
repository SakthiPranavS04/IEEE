import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight, Menu, X } from 'lucide-react';
import { DEFAULT_REQUEST_FORMS } from '../data/siteConfig';

const CONFIGURED_ADMIN_URL = (import.meta.env.VITE_ADMIN_URL || '').trim();
const HAS_PUBLIC_ADMIN_URL = Boolean(
  CONFIGURED_ADMIN_URL &&
  !CONFIGURED_ADMIN_URL.includes('localhost') &&
  !CONFIGURED_ADMIN_URL.includes('127.0.0.1')
);

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [openDesktopDropdown, setOpenDesktopDropdown] = useState(null);
  const [activeSubDropdown, setActiveSubDropdown] = useState(null);
  const { pathname } = useLocation();
  const [requestForms, setRequestForms] = useState([]);
  const navRef = useRef(null);

  useEffect(() => {
    const defaultRequestForms = DEFAULT_REQUEST_FORMS;

    const stored = localStorage.getItem('ieee_request_forms');
    if (stored) {
      try {
        let parsed = JSON.parse(stored);
        // Inject membership form if not yet present
        if (!parsed.find(f => f.route_slug === 'membership')) {
          parsed = [...parsed, defaultRequestForms.find(f => f.route_slug === 'membership')];
          localStorage.setItem('ieee_request_forms', JSON.stringify(parsed));
        }
        setRequestForms(parsed);
      } catch (e) {
        console.error("Error loading request forms:", e);
        setRequestForms(defaultRequestForms);
      }
    } else {
      localStorage.setItem('ieee_request_forms', JSON.stringify(defaultRequestForms));
      setRequestForms(defaultRequestForms);
    }

    const handleStorage = () => {
      const storedVal = localStorage.getItem('ieee_request_forms');
      if (storedVal) {
        try {
          setRequestForms(JSON.parse(storedVal));
        } catch (e) {
          console.error(e);
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // Close menus on route change or Escape key or outside click
  useEffect(() => {
    setIsOpen(false);
    setOpenDesktopDropdown(null);
    setActiveDropdown(null);
    setActiveSubDropdown(null);
  }, [pathname]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setOpenDesktopDropdown(null);
        setActiveDropdown(null);
        setActiveSubDropdown(null);
      }
    };
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDesktopDropdown(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isItemActive = (name) => {
    switch (name) {
      case 'Home':
        return pathname === '/';
      case 'Events':
        return pathname.startsWith('/events');
      case 'Achievements':
        return pathname.startsWith('/achievements');
      case 'Societies':
        return pathname.startsWith('/execomm/') || pathname === '/committee';
      case 'Execomm':
        return pathname === '/execomm';
      case 'Media':
        return pathname.startsWith('/media');
      case 'Membership':
        return pathname.includes('membership');
      case 'Contact':
        return pathname.startsWith('/contact');
      default:
        return false;
    }
  };

  const toggleMenu = () => {
    setIsOpen(!isOpen);
    setActiveDropdown(null);
    setActiveSubDropdown(null);
  };

  const menuItems = [
    { name: 'Home', link: '/' },
    {
      name: 'Events',
      items: [
        { 
          name: 'Upcoming Events', 
          link: '/events/upcoming',
          icon: <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>
        },
        { 
          name: 'Past Events', 
          link: '/events/past',
          icon: <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><polyline points="3 3 3 8 8 8"/><line x1="12" y1="7" x2="12" y2="12"/><polyline points="12 12 16 14"/></svg>
        },
      ],
    },
    {
      name: 'Achievements',
      link: '/achievements'
    },
    {
      name: 'Societies',
      items: [
        { 
          name: 'IEEE Antennas & Propagation Society (APS)', 
          link: '/execomm/ap-s',
          icon: <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="2"/><path d="M12 12v10"/><path d="M12 2a10 10 0 0 1 10 10"/><path d="M12 6a6 6 0 0 1 6 6"/><path d="M12 2a10 10 0 0 0-10 10"/><path d="M12 6a6 6 0 0 0-6 6"/></svg>
        },
        { 
          name: 'IEEE Computer Society(CS)', 
          link: '/execomm/computer-society',
          icon: <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="12" x2="12" y1="2" y2="22"/></svg>
        },
        { 
          name: 'IEEE Women in Engineering (WIE)', 
          link: '/execomm/wie',
          icon: <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a7 7 0 0 0 5-12h-1.65a4 4 0 1 0-6.7 0H7a7 7 0 0 0 5 12z"/><path d="M12 2v2"/><path d="M12 8v2"/></svg>
        },
        { 
          name: 'IEEE Robotics & Automation Society (RAS)', 
          link: '/execomm/ras',
          icon: <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="12" x="3" y="8" rx="2" ry="2"/><path d="M12 2v6"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/><circle cx="8" cy="14" r="1"/><circle cx="16" cy="14" r="1"/></svg>
        },
        { 
          name: 'IEEE Power & Energy Society (PES)', 
          link: '/execomm/pes',
          icon: <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        },
        { 
          name: 'IEEE Communications Society (ComSoc)', 
          link: '/execomm/comsoc',
          icon: <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 0 1 10 10c0 2.4-1 4.7-2.6 6.4L18 16a6 6 0 0 0 0-8L16.4 6.4c2-2 4.6-3 6.6-3z"/><circle cx="12" cy="12" r="2"/></svg>
        },
        { 
          name: 'Operational Committees', 
          link: '/committee',
          icon: <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polygon points="2 17 12 22 22 17"/><polygon points="2 12 12 17 22 12"/></svg>
        },
      ],
    },
    { name: 'Execomm', link: '/execomm' },
    { name: 'Media', link: '/media' },
    { name: 'Membership', link: '/request/membership' },
    { name: 'Contact', link: '/contact' },
  ];

  const handleDropdownClick = (idx, e) => {
    if (window.innerWidth <= 1024) {
      e.preventDefault();
      setActiveDropdown(activeDropdown === idx ? null : idx);
      setActiveSubDropdown(null);
    } else {
      e.preventDefault();
      setOpenDesktopDropdown(prev => (prev === idx ? null : idx));
    }
  };

  return (
    <header style={{
      background: 'linear-gradient(180deg, #0f172a 0%, #030712 100%)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      minHeight: '80px',
      display: 'flex',
      alignItems: 'center',
      color: '#ffffff'
    }}>
      {/* Background visual container containing grid and floating objects with overflow clip */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0
      }}>
        {/* Blueprint Grid Overlay */}
        <div style={{
          position: 'absolute',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.015) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          zIndex: 0
        }} />

        {/* Floating Geometric Objects */}
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '18%',
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          border: '1.5px solid rgba(var(--secondary-rgb), 0.3)',
          zIndex: 0,
          animation: 'float-slow 8s infinite ease-in-out'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '15px',
          right: '22%',
          width: '14px',
          height: '14px',
          borderRadius: '2px',
          border: '1.5px solid rgba(6, 182, 212, 0.25)',
          zIndex: 0,
          animation: 'float-slow-reverse 10s infinite ease-in-out'
        }} />
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '0 16px' }}>
        
        {/* Left Side: Transparent Logo Banner */}
        <Link to="/" aria-label="KEC IEEE Student Branch Home" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', flexShrink: 0, gap: '8px' }}>
          <img 
            src="/assets/ieee_kec_logo.png" 
            alt="IEEE Kongu Engineering College Student Branch emblem" 
            onError={(e) => { e.target.onerror = null; e.target.src = '/assets/ieee_logo_white.png'; }}
            style={{ height: '48px', display: 'block', maxWidth: '100%', objectFit: 'contain' }} 
          />
        </Link>

        {/* Center: Navigation Menu */}
        <nav ref={navRef} aria-label="Primary navigation" className="header-nav" style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, justifyContent: 'center', marginRight: '16px' }}>
          {menuItems.map((item, idx) => {
            const active = isItemActive(item.name);
            if (item.items) {
              const isExecomm = item.name === 'Execomm';
              const isDropdownOpen = openDesktopDropdown === idx;
              return (
                <div
                  key={idx}
                  className={`dropdown-parent ${isDropdownOpen ? 'dropdown-open' : ''}`}
                  style={{ position: 'relative' }}
                  onMouseEnter={() => setOpenDesktopDropdown(idx)}
                  onMouseLeave={() => setOpenDesktopDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={(e) => handleDropdownClick(idx, e)}
                    aria-expanded={isDropdownOpen}
                    aria-haspopup="true"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: active ? '8px 12px 6px 12px' : '8px 12px',
                      fontSize: '13px',
                      fontWeight: '600',
                      color: active ? '#ffffff' : '#dbeafe',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: active ? '2px solid var(--accent-cyan)' : '2px solid transparent',
                      cursor: 'pointer',
                      borderRadius: active ? '0px' : '4px',
                      transition: 'var(--transition-fast)',
                      whiteSpace: 'nowrap'
                    }}
                    className={active ? '' : 'nav-link-hover'}
                  >
                    {item.name}
                    <ChevronDown size={12} aria-hidden="true" style={{ opacity: 0.8, transform: isDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
                  </button>
                  <div className="dropdown-menu" style={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.98)', 
                    backdropFilter: 'blur(12px)', 
                    borderColor: 'var(--border-subtle)', 
                    borderRadius: '12px', 
                    boxShadow: 'var(--shadow-lg)', 
                    overflow: 'visible',
                    minWidth: isExecomm ? '260px' : (item.name === 'Societies' ? '300px' : '220px')
                  }}>
                    {item.items.map((subItem, sIdx) => {
                      if (subItem.subItems) {
                        return (
                          <div key={sIdx} className="submenu-parent">
                            <button
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                width: '100%',
                                padding: '10px 20px',
                                fontSize: '13px',
                                fontWeight: '600',
                                color: 'var(--text-dark)',
                                backgroundColor: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                textAlign: 'left',
                                borderBottom: '1px solid var(--border-subtle)',
                                borderLeft: '3px solid transparent',
                                whiteSpace: 'nowrap'
                              }}
                              className="dropdown-item-hover-light"
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {subItem.name === 'Members & Coordinators' ? (
                                  <span style={{ display: 'flex', alignItems: 'center', color: 'var(--secondary)' }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                                  </span>
                                ) : (
                                  <span style={{ display: 'flex', alignItems: 'center', color: 'var(--secondary)' }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m4.9 19.1 14.2-14.2"/><path d="M12 2v20"/><path d="M20.2 6.8a10 10 0 0 0-16.4 0"/><path d="M3.8 17.2a10 10 0 0 0 16.4 0"/></svg>
                                  </span>
                                )}
                                <span style={{ whiteSpace: 'nowrap' }}>{subItem.name}</span>
                              </div>
                              <ChevronRight size={12} style={{ opacity: 0.7 }} />
                            </button>
                            <div className="submenu-menu" style={{
                              backgroundColor: 'rgba(255, 255, 255, 0.95)',
                              backdropFilter: 'blur(12px)',
                              border: '1px solid var(--border-subtle)',
                              borderRadius: '12px',
                              boxShadow: 'var(--shadow-lg)',
                              minWidth: '260px'
                            }}>
                              {subItem.subItems.map((nestedItem, nIdx) => (
                                <NavLink
                                  key={nIdx}
                                  to={nestedItem.link}
                                  style={({ isActive }) => ({
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    padding: '10px 20px',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    color: isActive ? 'var(--secondary)' : 'var(--text-dark)',
                                    backgroundColor: isActive ? 'rgba(var(--secondary-rgb), 0.05)' : 'transparent',
                                    textDecoration: 'none',
                                    borderBottom: nIdx === subItem.subItems.length - 1 ? 'none' : '1px solid var(--border-subtle)',
                                    borderLeft: isActive ? '3px solid var(--secondary)' : '3px solid transparent'
                                  })}
                                  className="dropdown-item-hover-light"
                                >
                                  {nestedItem.icon && <span style={{ display: 'flex', alignItems: 'center', color: 'var(--secondary)' }}>{nestedItem.icon}</span>}
                                  <span style={{ whiteSpace: 'nowrap' }}>{nestedItem.name}</span>
                                </NavLink>
                              ))}
                            </div>
                          </div>
                        );
                      }

                      return (
                        <NavLink
                          key={sIdx}
                          to={subItem.link}
                          style={({ isActive }) => ({
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '10px 20px',
                            fontSize: '13px',
                            fontWeight: '600',
                            color: isActive ? 'var(--secondary)' : 'var(--text-dark)',
                            backgroundColor: isActive ? 'rgba(var(--secondary-rgb), 0.05)' : 'transparent',
                            textDecoration: 'none',
                            borderBottom: '1px solid var(--border-subtle)',
                            borderLeft: isActive ? '3px solid var(--secondary)' : '3px solid transparent',
                            whiteSpace: 'nowrap'
                          })}
                          className="dropdown-item-hover-light"
                        >
                          {subItem.icon && <span style={{ display: 'flex', alignItems: 'center', color: 'var(--secondary)' }}>{subItem.icon}</span>}
                          <span style={{ whiteSpace: 'nowrap' }}>{subItem.name}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              );
            }

            return (
              <NavLink
                key={idx}
                to={item.link}
                end={item.link === '/'}
                style={{
                  padding: '6px 0',
                  margin: '0 12px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: active ? '#ffffff' : '#c2d5e3',
                  background: 'transparent',
                  textDecoration: 'none',
                  transition: 'var(--transition-fast)',
                  whiteSpace: 'nowrap',
                  borderBottom: active ? '2px solid var(--accent-cyan)' : '2px solid transparent',
                  borderRadius: '0px'
                }}
                className={active ? '' : 'nav-link-hover'}
              >
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Side: Optional Deployed Admin Portal & KEC College Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }} className="header-right">
          {HAS_PUBLIC_ADMIN_URL && (
            <a 
              href={CONFIGURED_ADMIN_URL} 
              target="_blank" 
              rel="noopener noreferrer"
              className="portal-nav-btn"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 16px',
                borderRadius: '20px',
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                color: '#ffffff',
                fontSize: '12.5px',
                fontWeight: '700',
                textDecoration: 'none',
                boxShadow: '0 2px 10px rgba(2, 132, 199, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                transition: 'all 0.25s ease',
                letterSpacing: '0.3px',
                whiteSpace: 'nowrap'
              }}
            >
              Portal ↗
            </a>
          )}

          {/* KEC logo */}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <a 
              href="https://kongu.ac.in/aboutkec" 
              target="_blank" 
              rel="noopener noreferrer"
              aria-label="Kongu Engineering College Official Website (opens in a new tab)"
              style={{ display: 'block' }}
            >
              <img 
                src="/assets/kec_logo.png" 
                alt="Kongu Engineering College emblem" 
                style={{ 
                  height: '34px', 
                  display: 'block',
                  cursor: 'pointer'
                }} 
              />
            </a>
          </div>
        </div>

        {/* Mobile Hamburger menu */}
        <button
          type="button"
          onClick={toggleMenu}
          className="menu-hamburger-btn"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="mobile-nav-drawer"
          style={{
            display: 'none',
            background: 'transparent',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '8px',
            color: '#ffffff',
            cursor: 'pointer',
            padding: '8px',
            flexShrink: 0,
            minWidth: '44px',
            minHeight: '44px',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Drawer Panel */}
      {isOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          style={{
            position: 'absolute',
            top: '80px',
            left: 0,
            right: 0,
            background: 'linear-gradient(180deg, #0f172a 0%, #030712 100%)',
            backdropFilter: 'blur(16px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '16px',
            maxHeight: 'calc(100vh - 80px)',
            overflowY: 'auto',
            zIndex: 999,
            width: '100%'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {menuItems.map((item, idx) => {
              if (item.items) {
                const isDropdownOpen = activeDropdown === idx;
                const active = isItemActive(item.name);
                const shouldHighlight = active || isDropdownOpen;
                return (
                  <div key={idx} style={{ borderBottom: '1px solid #0f4875' }}>
                    <button
                      onClick={(e) => handleDropdownClick(idx, e)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        padding: '12px 0',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: shouldHighlight ? '#c9ebff' : '#ffffff',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {item.name}
                      <ChevronDown size={16} style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'var(--transition-fast)', color: shouldHighlight ? '#c9ebff' : '#ffffff' }} />
                    </button>
                    {isDropdownOpen && (
                      <div style={{ paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                        {item.items.map((subItem, sIdx) => {
                          if (subItem.subItems) {
                            const isSubDropdownOpen = activeSubDropdown === sIdx;
                            return (
                              <div key={sIdx}>
                                <button
                                  onClick={() => setActiveSubDropdown(isSubDropdownOpen ? null : sIdx)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    width: '100%',
                                    padding: '8px 0',
                                    fontSize: '13px',
                                    fontWeight: '600',
                                    color: 'rgba(255, 255, 255, 0.9)',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    textAlign: 'left'
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {subItem.name === 'Members & Coordinators' ? (
                                      <span style={{ display: 'flex', alignItems: 'center', color: 'rgba(255, 255, 255, 0.6)' }}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                                      </span>
                                    ) : (
                                      <span style={{ display: 'flex', alignItems: 'center', color: 'rgba(255, 255, 255, 0.6)' }}>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m4.9 19.1 14.2-14.2"/><path d="M12 2v20"/><path d="M20.2 6.8a10 10 0 0 0-16.4 0"/><path d="M3.8 17.2a10 10 0 0 0 16.4 0"/></svg>
                                      </span>
                                    )}
                                    <span>{subItem.name}</span>
                                  </div>
                                  <ChevronDown size={14} style={{ transform: isSubDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'var(--transition-fast)', opacity: 0.7 }} />
                                </button>
                                {isSubDropdownOpen && (
                                  <div style={{ paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px', marginBottom: '8px' }}>
                                    {subItem.subItems.map((nestedItem, nIdx) => (
                                      <NavLink
                                        key={nIdx}
                                        to={nestedItem.link}
                                        onClick={() => setIsOpen(false)}
                                        style={({ isActive }) => ({
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '8px',
                                          padding: '6px 8px',
                                          fontSize: '12px',
                                          color: isActive ? '#c9ebff' : 'rgba(255,255,255,0.7)',
                                          textDecoration: 'none',
                                          borderLeft: isActive ? '2px solid #c9ebff' : '2px solid transparent',
                                          paddingLeft: '8px'
                                        })}
                                      >
                                        {({ isActive }) => (
                                          <>
                                            {nestedItem.icon && (
                                              <span style={{ display: 'flex', alignItems: 'center', color: isActive ? '#c9ebff' : 'rgba(255,255,255,0.5)' }}>
                                                {nestedItem.icon}
                                              </span>
                                            )}
                                            <span>{nestedItem.name}</span>
                                          </>
                                        )}
                                      </NavLink>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          }

                          return (
                            <NavLink
                              key={sIdx}
                              to={subItem.link}
                              onClick={() => setIsOpen(false)}
                              style={({ isActive }) => ({
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px',
                                fontSize: '13px',
                                color: isActive ? '#c9ebff' : 'rgba(255,255,255,0.8)',
                                textDecoration: 'none',
                                borderLeft: isActive ? '2px solid #c9ebff' : '2px solid transparent',
                                paddingLeft: '8px'
                              })}
                            >
                              {({ isActive }) => (
                                <>
                                  {subItem.icon && (
                                    <span style={{ display: 'flex', alignItems: 'center', color: isActive ? '#c9ebff' : 'rgba(255,255,255,0.5)' }}>
                                      {subItem.icon}
                                    </span>
                                  )}
                                  <span>{subItem.name}</span>
                                </>
                              )}
                            </NavLink>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const active = isItemActive(item.name);
              return (
                <NavLink
                  key={idx}
                  to={item.link}
                  onClick={() => setIsOpen(false)}
                  style={{
                    display: 'block',
                    padding: '12px 0',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: active ? '#c9ebff' : '#ffffff',
                    textDecoration: 'none',
                    borderBottom: '1px solid #0f4875'
                  }}
                >
                  {item.name}
                </NavLink>
              );
            })}
            {HAS_PUBLIC_ADMIN_URL && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #0f4875' }}>
                <a
                  href={CONFIGURED_ADMIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: '700',
                    textDecoration: 'none'
                  }}
                >
                  Access Admin Portal ↗
                </a>
              </div>
            )}
          </div>
        </nav>
      )}

      <style>{`
        .dropdown-parent.dropdown-open .dropdown-menu,
        .dropdown-parent:focus-within .dropdown-menu {
          opacity: 1 !important;
          visibility: visible !important;
          transform: translateY(0) !important;
        }
        .nav-link-hover:hover {
          background-color: rgba(255,255,255,0.08) !important;
          color: #ffffff !important;
        }
        .dropdown-parent:hover > button,
        .dropdown-parent.dropdown-open > button {
          border-bottom: 2px solid var(--accent-cyan) !important;
          color: #ffffff !important;
          border-radius: 0px !important;
          padding-bottom: 6px !important;
          background-color: transparent !important;
        }
        .dropdown-item-hover-light:hover,
        .dropdown-item-hover-light:focus-visible {
          background-color: #f0f9ff !important;
          color: #02619a !important;
        }
        .rec-btn-hover:hover {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #ffffff !important;
          border-color: #ffffff !important;
          box-shadow: none;
        }
        .admin-btn-hover:hover {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #ffffff !important;
          border-color: #ffffff !important;
          box-shadow: none;
          transform: none;
        }

        /* Keyframes for floating effects */
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(45deg); }
        }
        @keyframes float-slow-reverse {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(8px) rotate(-45deg); }
        }

        /* Tablet and below */
        @media (max-width: 1024px) {
          .header-nav, .header-right {
            display: none !important;
          }
          .menu-hamburger-btn {
            display: inline-flex !important;
          }
        }

        /* Small screens */
        @media (max-width: 480px) {
          header {
            padding: 8px 0 !important;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
