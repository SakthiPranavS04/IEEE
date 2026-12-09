import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowRight } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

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
                height: '48px',
                padding: '4px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}>
                <img 
                  src="/assets/ieee_kec_logo.png" 
                  alt="KEC IEEE SB Logo" 
                  onError={(e) => { e.target.onerror = null; e.target.src = '/assets/ieee-logo.png'; }}
                  style={{ height: '100%', objectFit: 'contain' }} 
                />
              </div>
              <div>
                <h3 style={{ color: '#fff', fontSize: '19px', fontWeight: '800', lineHeight: '1.2' }}>KEC IEEE SB</h3>
                <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Student Branch Code: 30041
                </span>
              </div>
            </div>
            <p style={{ fontSize: '14px', lineHeight: '1.6', marginBottom: '24px', color: '#a6bac5' }}>
              Fostering innovation, developing technical skillsets, and establishing professional leadership amongst the students of Kongu Engineering College.
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <a href="https://www.linkedin.com/company/ieee-kec-sb/" target="_blank" rel="noopener noreferrer" className="social-icon-btn" title="LinkedIn" aria-label="KEC IEEE SB on LinkedIn">
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
              </a>
              <a href="https://www.instagram.com/ieee_kec_sb/" target="_blank" rel="noopener noreferrer" className="social-icon-btn" title="Instagram" aria-label="KEC IEEE SB on Instagram">
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
              <a href="https://youtube.com/@ieeekecsb" target="_blank" rel="noopener noreferrer" className="social-icon-btn" title="YouTube" aria-label="KEC IEEE SB on YouTube">
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z"/><path d="m10 15 5-3-5-3z"/></svg>
              </a>
            </div>
          </div>

          {/* Quick Links Column */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: '700', marginBottom: '24px', borderBottom: '2px solid rgba(255, 255, 255, 0.08)', paddingBottom: '10px' }}>
              Quick Links
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { name: 'Home', link: '/' },
                { name: 'About KEC IEEE SB & Portal', link: '/about/ieee-kec-sb' },
                { name: 'Upcoming Events', link: '/events/upcoming' },
                { name: 'Past Events', link: '/events/past' },
                { name: 'Achievements', link: '/achievements' },
                { name: 'Executive Committee', link: '/execomm' },
                { name: 'Media Center', link: '/media' },
                { name: 'Membership Registration', link: '/request/membership' },
              ].map((item, idx) => (
                <li key={idx}>
                  <Link to={item.link} className="footer-link-hover" style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '14px',
                    color: '#cbd5e1',
                    textDecoration: 'none',
                    transition: 'var(--transition-fast)'
                  }}>
                    <ArrowRight size={12} aria-hidden="true" style={{ color: 'var(--accent)' }} />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us Column */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: '700', marginBottom: '24px', borderBottom: '2px solid rgba(255, 255, 255, 0.08)', paddingBottom: '10px' }}>
              Contact Details
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', fontSize: '14px' }}>
                <MapPin size={18} style={{ color: 'var(--secondary)', flexShrink: 0, marginTop: '2px' }} />
                <span>
                  IEEE Student Branch,<br />
                  Kongu Engineering College Campus,<br />
                  Perundurai, Erode - 638060,<br />
                  Tamil Nadu, India.
                </span>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '14px' }}>
                <Phone size={18} style={{ color: 'var(--secondary)', flexShrink: 0 }} />
                <a href="tel:+914294226555" style={{ color: '#a6bac5', textDecoration: 'none' }}>+91 4294 226555</a>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'center', fontSize: '14px' }}>
                <Mail size={18} style={{ color: 'var(--secondary)', flexShrink: 0 }} />
                <a href="mailto:ieee@kongu.edu" style={{ color: '#a6bac5', textDecoration: 'none' }}>ieee@kongu.edu</a>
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
            © {currentYear} KEC IEEE Student Branch (Branch Code: 30041). All rights reserved.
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
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)) !important;
            gap: 24px !important;
            margin-bottom: 30px !important;
          }
          footer h4 {
            font-size: 14px !important;
          }
          footer p {
            font-size: 13px !important;
          }
          .footer-copyright {
            flex-direction: column !important;
            justify-content: center !important;
            text-align: center !important;
          }
          .footer-copyright > div:last-child {
            flex-direction: column !important;
            gap: 10px !important;
          }
        }

        @media (max-width: 480px) {
          footer {
            padding: 40px 0 16px !important;
          }
          .footer-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
            margin-bottom: 20px !important;
          }
          footer h3 {
            font-size: 16px !important;
          }
          footer h4 {
            font-size: 13px !important;
            margin-bottom: 16px !important;
          }
          footer p, footer ul li {
            font-size: 12.5px !important;
          }
          .footer-copyright {
            font-size: 12px !important;
          }
          .social-icon-btn {
            width: 38px !important;
            height: 38px !important;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
