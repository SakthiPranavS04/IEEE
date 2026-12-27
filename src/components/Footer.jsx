import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import API from '../services/api';

const defaultChrome = {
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
};

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [chrome, setChrome] = useState(defaultChrome);

  useEffect(() => {
    const stored = localStorage.getItem('ieee_site_chrome_v1');
    if (stored) {
      try { setChrome({ ...defaultChrome, ...JSON.parse(stored) }); } catch {}
    }
    fetch(`${API}/settings/ieee_site_chrome_v1`)
      .then((res) => (res.ok ? res.json() : null))
      .then((doc) => {
        if (doc && doc.value && typeof doc.value === 'object') {
          const merged = { ...defaultChrome, ...doc.value };
          setChrome(merged);
          localStorage.setItem('ieee_site_chrome_v1', JSON.stringify(merged));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <footer style={{
      background: 'linear-gradient(180deg, #0f172a 0%, #030712 100%)',
      color: '#c2d5e3',
      padding: '70px 0 30px',
      borderTop: '1px solid rgba(255,255,255,0.08)',
      position: 'relative'
    }}>
      {/* Decorative top colored line */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'var(--gradient-colorful)' }}></div>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '32px',
          marginBottom: '50px'
        }} className="footer-grid">
          {/* Brand/About Column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <div style={{
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                overflow: 'hidden',
                padding: '2px',
                background: 'rgba(255, 255, 255, 0.92)',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <img 
                  src={chrome.logoUrl || "/assets/kec_ieee_emblem.jpg"} 
                  alt="IEEE KEC SB" 
                  onError={(e) => { e.target.onerror = null; e.target.src = '/assets/ieee_kec_logo.svg'; }}
                  style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', transform: 'scale(1.06)' }} 
                />
              </div>
              <div>
                <h3 style={{ color: '#ffffff', fontSize: '19px', fontWeight: '800', lineHeight: '1.2', margin: 0 }}>{chrome.brandName}</h3>
              </div>
            </div>
            <p style={{ fontSize: '14px', lineHeight: '1.6', marginBottom: '24px', color: '#a6bac5' }}>
              {chrome.tagline}
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <a href={chrome.linkedinUrl} target="_blank" rel="noopener noreferrer" className="social-icon-btn" title="LinkedIn">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
              <a href={chrome.instagramUrl} target="_blank" rel="noopener noreferrer" className="social-icon-btn" title="Instagram">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
              <a href={chrome.youtubeUrl} target="_blank" rel="noopener noreferrer" className="social-icon-btn" title="YouTube">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z"/><path d="m10 15 5-3-5-3z"/></svg>
              </a>
            </div>
          </div>

          {/* Contact Us Column */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: '700', marginBottom: '24px', borderBottom: '2px solid rgba(255, 255, 255, 0.08)', paddingBottom: '10px' }}>
              Contact Details
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '14px' }}>
                <MapPin size={18} style={{ color: 'var(--secondary)', flexShrink: 0, marginTop: '2px' }} />
                <span style={{ whiteSpace: 'pre-line' }}>
                  {chrome.address}
                </span>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '14px' }}>
                <Phone size={18} style={{ color: 'var(--secondary)', flexShrink: 0 }} />
                <a href={`tel:${(chrome.phone || '').replace(/\s+/g, '')}`} style={{ color: '#a6bac5', textDecoration: 'none' }}>{chrome.phone}</a>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '14px' }}>
                <Mail size={18} style={{ color: 'var(--secondary)', flexShrink: 0 }} />
                <a href={`mailto:${chrome.email}`} style={{ color: '#a6bac5', textDecoration: 'none' }}>{chrome.email}</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', margin: '40px 0 24px' }}></div>

        {/* Copyright section */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          fontSize: '13px',
          color: '#829ab9'
        }} className="footer-copyright">
          <div>
            {chrome.copyright || `© ${currentYear} ${chrome.brandName} Student Branch (Branch Code: ${chrome.branchCode}). All rights reserved.`}
          </div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <a href="https://www.ieee.org" target="_blank" rel="noopener noreferrer" style={{ color: '#829ab9', textDecoration: 'none' }} className="bottom-link-hover">IEEE.org</a>
            <a href="https://www.ieee.org/security-privacy.html" target="_blank" rel="noopener noreferrer" style={{ color: '#829ab9', textDecoration: 'none' }} className="bottom-link-hover">Privacy Policy</a>
            <a href="https://www.kongu.ac.in" target="_blank" rel="noopener noreferrer" style={{ color: '#829ab9', textDecoration: 'none' }} className="bottom-link-hover">Kongu Engineering College</a>
          </div>
        </div>
      </div>

      <style>{`
        .social-icon-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background-color: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #a6bac5;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .social-icon-btn:hover {
          background: var(--secondary);
          border-color: var(--secondary);
          color: #fff;
          transform: translateY(-3px);
          box-shadow: 0 4px 12px rgba(var(--secondary-rgb), 0.3);
        }
        .social-icon-btn[title="LinkedIn"]:hover,
        .social-icon-btn[href*="linkedin"]:hover {
          background: #0a66c2 !important;
          border-color: #0a66c2 !important;
          color: #ffffff !important;
          box-shadow: 0 4px 14px rgba(10, 102, 194, 0.45) !important;
        }
        .social-icon-btn[title="YouTube"]:hover,
        .social-icon-btn[href*="youtube"]:hover {
          background: #ff0000 !important;
          border-color: #ff0000 !important;
          color: #ffffff !important;
          box-shadow: 0 4px 14px rgba(255, 0, 0, 0.4) !important;
        }
        .social-icon-btn[title="Instagram"]:hover,
        .social-icon-btn[href*="instagram"]:hover {
          background: linear-gradient(135deg, #f58529, #dd2a7b, #8134af) !important;
          border-color: #dd2a7b !important;
          color: #ffffff !important;
          box-shadow: 0 4px 14px rgba(221, 42, 123, 0.4) !important;
        }
        footer a[href^="tel:"]:hover {
          color: #22c55e !important;
        }
        footer a[href^="mailto:"]:hover {
          color: #ef4444 !important;
        }
        .footer-link-hover:hover {
          color: #fff !important;
          padding-left: 4px;
        }
        .bottom-link-hover:hover {
          color: #fff !important;
          text-decoration: underline !important;
        }

        /* Responsive Footer */
        @media (max-width: 1024px) {
          .footer-grid {
            gap: 28px !important;
          }
        }

        @media (max-width: 768px) {
          footer {
            padding: 50px 0 20px !important;
          }
          .footer-grid {
            gridTemplateColumns: repeat(auto-fit, minmax(200px, 1fr)) !important;
            gap: 24px !important;
            marginBottom: 30px !important;
          }
          h4 {
            fontSize: 14px !important;
          }
          p {
            fontSize: 13px !important;
          }
          .footer-copyright {
            flexDirection: column !important;
            justifyContent: center !important;
            textAlign: center !important;
          }
          .footer-copyright > div:last-child {
            flexDirection: column !important;
          }
        }

        @media (max-width: 480px) {
          footer {
            padding: 40px 0 16px !important;
          }
          .footer-grid {
            gridTemplateColumns: 1fr !important;
            gap: 20px !important;
            marginBottom: 20px !important;
          }
          h3 {
            fontSize: 16px !important;
          }
          h4 {
            fontSize: 13px !important;
            marginBottom: 16px !important;
          }
          p, ul li {
            fontSize: 12px !important;
          }
          .footer-copyright {
            fontSize: 11px !important;
          }
          .social-icon-btn {
            width: 32px !important;
            height: 32px !important;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
