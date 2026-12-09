import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Award, Trophy, Star, Sparkles, ArrowRight, ExternalLink, X, RefreshCw, AlertCircle } from 'lucide-react';
import API from '../services/api';
import { useSiteStats } from '../hooks/useSiteStats';
import { isValidAchievement, isPlaceholderText } from '../utils/contentUtils';

const PageHeader = ({ title, subtitle }) => (
  <div style={{
    background: 'var(--gradient-primary)',
    color: '#ffffff',
    padding: '70px 0',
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
    <div style={{
      position: 'absolute',
      top: '-10%',
      right: '-10%',
      width: '300px',
      height: '300px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(var(--secondary-rgb), 0.12) 0%, transparent 70%)',
      pointerEvents: 'none'
    }} />
    <div style={{
      position: 'absolute',
      bottom: '-20%',
      left: '-5%',
      width: '250px',
      height: '250px',
      borderRadius: '50%',
      background: 'radial-gradient(circle, rgba(6, 182, 212, 0.12) 0%, transparent 70%)',
      pointerEvents: 'none'
    }} />
    <div className="container" style={{ position: 'relative', zIndex: 1 }}>
      <h1 className="font-serif" style={{ fontSize: '38px', color: '#ffffff', marginBottom: '12px', fontWeight: '800' }}>{title}</h1>
      {subtitle && <p style={{ fontSize: '16px', color: '#d0e4f2', maxWidth: '600px', margin: '0 auto' }}>{subtitle}</p>}
    </div>
    {/* Decorative Wave Bottom */}
    <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', overflow: 'hidden', lineHeight: 0, transform: 'translateY(1px)', zIndex: 2 }}>
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" style={{ position: 'relative', display: 'block', width: 'calc(100% + 1.3px)', height: '40px' }}>
        <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V120H0V95.8C59.71,118,152.47,101.4,227.14,83.56,258.14,76.22,290.41,68.22,321.39,56.44Z" fill="var(--bg-light)"></path>
      </svg>
    </div>
  </div>
);

const renderIcon = (type, size = 28, color = '#ffffff') => {
  switch (type) {
    case 'trophy': return <Trophy size={size} style={{ color }} />;
    case 'award': return <Award size={size} style={{ color }} />;
    case 'star': return <Star size={size} style={{ color }} />;
    default: return <Sparkles size={size} style={{ color }} />;
  }
};

const getGradient = (index) => {
  const gradients = [
    { start: '#4f46e5', end: '#8b5cf6' }, // Indigo to Violet
    { start: '#8b5cf6', end: '#ec4899' }, // Violet to Pink
    { start: '#06b6d4', end: '#3b82f6' }, // Cyan to Blue
    { start: '#10b981', end: '#06b6d4' }, // Emerald to Cyan
    { start: '#f59e0b', end: '#ec4899' }  // Amber to Pink
  ];
  return gradients[index % gradients.length];
};

const Achievements = () => {
  const siteStats = useSiteStats();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalAch, setModalAch] = useState(null);
  const [successStories, setSuccessStories] = useState([]);

  const fetchAchievementsAndStories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [achRes, settingsRes] = await Promise.allSettled([
        fetch(`${API}/achievements`),
        fetch(`${API}/settings`),
      ]);

      if (achRes.status === 'fulfilled' && achRes.value.ok) {
        const data = await achRes.value.json();
        const items = Array.isArray(data) ? data : (data.achievements || []);
        setAchievements(items.filter(isValidAchievement));
      } else {
        setError('Unable to reach the achievements service.');
        setAchievements([]);
      }

      if (settingsRes.status === 'fulfilled' && settingsRes.value.ok) {
        const settings = await settingsRes.value.json();
        const getVal = (key) => {
          const s = Array.isArray(settings) ? settings.find((item) => item.key === key) : null;
          return s ? s.value : null;
        };
        const stories = getVal('ieee_success_stories_v1');
        if (stories) {
          try {
            const parsed = typeof stories === 'string' ? JSON.parse(stories) : stories;
            if (Array.isArray(parsed)) {
              setSuccessStories(
                parsed.filter((s) => s && !isPlaceholderText(s.title) && !isPlaceholderText(s.story))
              );
            }
          } catch {}
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load achievements.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAchievementsAndStories();
  }, [fetchAchievementsAndStories]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isModalOpen) {
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen]);

  return (
    <div className="animate-fade-in" style={{ backgroundColor: 'var(--bg-light)', paddingBottom: '90px', minHeight: '80vh' }}>
      <PageHeader
        title="Student & Branch Achievements"
        subtitle="Verified technical awards, travel grants, and section-level recognitions with supporting documentation"
      />

      <div className="container">
        {/* Unified Branch Summary Strip */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          marginBottom: '12px'
        }}>
          {[
            { label: 'Recognitions & Awards', value: siteStats.awards },
            { label: 'Technical Events', value: siteStats.events },
            { label: 'Research Publications', value: siteStats.papers },
            { label: 'Active Members', value: siteStats.members },
          ].map((item) => (
            <div key={item.label} className="card" style={{ padding: '18px 20px', textAlign: 'center', backgroundColor: '#ffffff' }}>
              <div style={{ fontSize: '26px', fontWeight: '800', color: 'var(--primary)', lineHeight: 1.2 }}>{item.value}</div>
              <div style={{ fontSize: '12.5px', fontWeight: '600', color: '#475569', marginTop: '4px' }}>{item.label}</div>
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', fontSize: '12px', color: '#475569', marginBottom: '36px', fontWeight: '600' }}>
          {siteStats.asOfLabel}
        </p>

        {/* Historical Gallery of Achievements */}
        <div style={{ marginBottom: '24px' }}>
          <h2 className="font-serif" style={{ fontSize: '24px', color: 'var(--primary)', fontWeight: '800', marginBottom: '8px' }}>
            Verified Achievements & Recognitions
          </h2>
          <p style={{ color: '#475569', fontSize: '14px', marginBottom: '30px' }}>
            Official awards and recognitions published by KEC IEEE Student Branch with links or references where available.
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 20px' }} role="status" aria-live="polite">
            <div style={{ width: '40px', height: '40px', border: '3px solid #e2e8f0', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
            <p style={{ marginTop: '16px', color: '#475569', fontWeight: '600' }}>Loading verified achievements...</p>
          </div>
        ) : error ? (
          <div className="card" role="alert" style={{ padding: '40px 24px', textAlign: 'center', maxWidth: '640px', margin: '0 auto', backgroundColor: '#ffffff' }}>
            <AlertCircle size={32} aria-hidden="true" style={{ color: '#dc2626', marginBottom: '12px' }} />
            <h3 style={{ fontSize: '19px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px' }}>
              Unable to Load Achievements Right Now
            </h3>
            <p style={{ color: '#475569', fontSize: '14px', lineHeight: '1.6', marginBottom: '20px' }}>
              We could not retrieve achievement records from the server. Please try again or view our past events and research publications.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" onClick={fetchAchievementsAndStories} className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '10px 20px', fontSize: '13.5px' }}>
                <RefreshCw size={14} aria-hidden="true" /> Retry
              </button>
              <Link to="/media" className="btn btn-outline" style={{ padding: '10px 20px', fontSize: '13.5px' }}>
                Media & Research
              </Link>
            </div>
          </div>
        ) : achievements.length > 0 ? (
          <div className="timeline-container" style={{ position: 'relative', margin: '40px auto 0', padding: '20px 0' }}>
            {/* Vertical line spine */}
            <div style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              top: 0,
              bottom: 0,
              width: '4px',
              background: 'linear-gradient(to bottom, var(--secondary) 0%, rgba(var(--secondary-rgb), 0.2) 100%)',
              borderRadius: '2px',
              zIndex: 1
            }} className="timeline-spine" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '40px', position: 'relative', zIndex: 2 }}>
              {achievements.map((ach, idx) => {
                const isLeft = idx % 2 === 0;
                const MILESTONE_COLORS = [
                  { primary: '#4f46e5', light: 'rgba(79, 70, 229, 0.12)', border: '#c7d2fe', glow: 'rgba(79, 70, 229, 0.2)' },
                  { primary: '#059669', light: 'rgba(5, 150, 105, 0.12)', border: '#a7f3d0', glow: 'rgba(5, 150, 105, 0.2)' },
                  { primary: '#d97706', light: 'rgba(217, 119, 6, 0.12)', border: '#fde68a', glow: 'rgba(217, 119, 6, 0.2)' },
                  { primary: '#e11d48', light: 'rgba(225, 29, 72, 0.12)', border: '#fecdd3', glow: 'rgba(225, 29, 72, 0.2)' },
                  { primary: '#0284c7', light: 'rgba(2, 132, 199, 0.12)', border: '#bae6fd', glow: 'rgba(2, 132, 199, 0.2)' },
                  { primary: '#9333ea', light: 'rgba(147, 51, 234, 0.12)', border: '#e9d5ff', glow: 'rgba(147, 51, 234, 0.2)' }
                ];
                const itemColor = MILESTONE_COLORS[idx % MILESTONE_COLORS.length];
                const openModal = () => {
                  setModalAch(ach);
                  setIsModalOpen(true);
                };

                return (
                  <div
                    key={ach._id || ach.id || idx}
                    role="button"
                    tabIndex={0}
                    aria-label={`View details for ${ach.title}`}
                    onClick={openModal}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openModal();
                      }
                    }}
                    className={`timeline-item ${isLeft ? 'left' : 'right'}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-start',
                      width: '100%',
                      cursor: 'pointer',
                      position: 'relative'
                    }}
                  >
                    {/* Timeline Dot */}
                    <div
                      style={{
                        position: 'absolute',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        top: '24px',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        backgroundColor: '#ffffff',
                        border: `4px solid ${itemColor.primary}`,
                        boxShadow: `0 0 0 4px ${itemColor.glow}`,
                        zIndex: 3,
                        transition: 'all 0.3s ease'
                      }}
                      className="timeline-dot"
                    />

                    {/* Timeline Content Card */}
                    <div
                      className="timeline-card-wrapper"
                      style={{
                        width: '45%',
                        marginLeft: isLeft ? '0' : 'auto',
                        marginRight: isLeft ? 'auto' : '0',
                        paddingLeft: isLeft ? '0' : '20px',
                        paddingRight: isLeft ? '20px' : '0'
                      }}
                    >
                      <div
                        className="card timeline-card"
                        style={{
                          backgroundColor: '#ffffff',
                          border: '1px solid var(--border-subtle)',
                          borderTop: `4px solid ${itemColor.primary}`,
                          borderRadius: '16px',
                          padding: '24px',
                          boxShadow: `0 4px 18px ${itemColor.glow}`,
                          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                          position: 'relative',
                          display: 'flex',
                          gap: '16px',
                          alignItems: 'start'
                        }}
                      >
                        {/* Card Arrow */}
                        <div
                          style={{
                            position: 'absolute',
                            top: '24px',
                            [isLeft ? 'right' : 'left']: '-8px',
                            width: '16px',
                            height: '16px',
                            backgroundColor: '#ffffff',
                            borderLeft: isLeft ? 'none' : '1px solid var(--border-subtle)',
                            borderBottom: isLeft ? 'none' : '1px solid var(--border-subtle)',
                            borderRight: isLeft ? '1px solid var(--border-subtle)' : 'none',
                            borderTop: isLeft ? '1px solid var(--border-subtle)' : 'none',
                            transform: 'rotate(45deg)',
                            zIndex: 2
                          }}
                          className="timeline-arrow"
                        />

                        <div aria-hidden="true" style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '12px',
                          backgroundColor: itemColor.light,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: itemColor.primary,
                          flexShrink: 0
                        }}>
                          {renderIcon(ach.iconType, 20, itemColor.primary)}
                        </div>

                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '8px' }}>
                            {ach.category && (
                              <span style={{
                                fontSize: '11px',
                                fontWeight: '800',
                                color: itemColor.primary,
                                backgroundColor: itemColor.light,
                                padding: '3px 8px',
                                borderRadius: '10px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.8px',
                              }}>
                                {ach.category}
                              </span>
                            )}
                            {ach.year && (
                              <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#475569' }}>
                                {ach.year}
                              </span>
                            )}
                          </div>
                          <h3 style={{
                            fontSize: '16px',
                            color: 'var(--primary)',
                            fontWeight: '800',
                            margin: '0 0 8px 0',
                            lineHeight: '1.4'
                          }}>
                            {ach.title}
                          </h3>
                          <p style={{
                            color: '#475569',
                            fontSize: '13px',
                            lineHeight: '1.6',
                            margin: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical'
                          }}>
                            {ach.desc}
                          </p>
                          <div style={{
                            marginTop: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '14px',
                            flexWrap: 'wrap'
                          }}>
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '12px',
                              color: itemColor.primary,
                              fontWeight: '700'
                            }}>
                              Read Details <ArrowRight size={12} aria-hidden="true" />
                            </span>
                            {ach.evidenceUrl && (
                              <a
                                href={ach.evidenceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontSize: '12px',
                                  color: '#0369a1',
                                  fontWeight: '700',
                                  textDecoration: 'underline'
                                }}
                              >
                                {ach.evidenceLabel || 'Supporting Record'} <ExternalLink size={11} aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="card" style={{ padding: '48px 24px', textAlign: 'center', maxWidth: '640px', margin: '0 auto', backgroundColor: '#ffffff' }}>
            <Trophy size={36} aria-hidden="true" style={{ color: 'var(--secondary)', marginBottom: '12px', opacity: 0.75 }} />
            <h3 style={{ fontSize: '19px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px' }}>
              Verified Achievement Records Pending Update
            </h3>
            <p style={{ color: '#475569', fontSize: '14px', lineHeight: '1.65', marginBottom: '20px' }}>
              No verified awards or grant records with supporting documentation are published in the database right now. Confirmed laurels and citations added by the branch coordinators will appear here.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/events/past" className="btn btn-primary" style={{ padding: '10px 20px', fontSize: '13.5px' }}>
                View Past Events
              </Link>
              <Link to="/media" className="btn btn-outline" style={{ padding: '10px 20px', fontSize: '13.5px' }}>
                Research & Newsletters
              </Link>
            </div>
          </div>
        )}

        {/* Student Success Stories & Media Mentions */}
        <div style={{ marginTop: '64px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <span style={{
              padding: '4px 12px',
              backgroundColor: 'var(--accent-light)',
              color: 'var(--primary)',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '700',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              Success Narratives
            </span>
            <h2 className="font-serif" style={{ fontSize: '26px', color: 'var(--primary)', marginTop: '10px' }}>Student Breakthrough Stories</h2>
            <p style={{ color: '#475569', fontSize: '14px', marginTop: '6px' }}>Documented research milestones and verified press mentions</p>
          </div>

          {successStories.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
              {successStories.map((item, idx) => (
                <div key={idx} className="card scroll-reveal fade-up" style={{ padding: '32px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '4px solid var(--secondary)', boxShadow: 'var(--shadow-sm)' }}>
                  <div>
                    {item.category && (
                      <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: '8px' }}>
                        {item.category}
                      </span>
                    )}
                    <h3 style={{ fontSize: '18px', color: 'var(--primary)', margin: '0 0 12px 0', fontWeight: '800' }}>
                      {item.title}
                    </h3>
                    <p style={{ color: '#475569', fontSize: '13.5px', lineHeight: '1.65', margin: '0 0 20px 0' }}>
                      {item.story}
                    </p>
                  </div>
                  {(item.media || item.evidenceUrl) && (
                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '16px', fontSize: '12.5px', color: '#475569', fontWeight: '600', display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                      {item.media && <span>Reference: {item.media}</span>}
                      {item.evidenceUrl && (
                        <a href={item.evidenceUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--secondary)', fontWeight: '700' }}>
                          View Source ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="card" style={{ padding: '32px 24px', textAlign: 'center', maxWidth: '640px', margin: '0 auto', backgroundColor: '#ffffff' }}>
              <p style={{ color: '#475569', fontSize: '14px', lineHeight: '1.6', margin: 0 }}>
                No verified student spotlight stories are published yet. Confirmed project outcomes and external references added in branch settings will appear here.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Achievement Details Modal */}
      {isModalOpen && modalAch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="achievement-modal-title"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
            animation: 'fadeIn 0.2s ease-out'
          }}
          onClick={() => setIsModalOpen(false)}
        >
          <div style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            maxWidth: '600px',
            width: '100%',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            overflow: 'hidden',
            position: 'relative',
            animation: 'modalScale 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          onClick={(e) => e.stopPropagation()}
          >
            {/* Header pattern */}
            <div style={{
              background: 'var(--gradient-primary)',
              padding: '24px 32px',
              color: '#ffffff',
              position: 'relative'
            }}>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close achievement details modal"
                style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  borderRadius: '50%',
                  width: '34px',
                  height: '34px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                className="modal-close-btn"
              >
                <X size={18} aria-hidden="true" />
              </button>
              <span style={{
                fontSize: '11px',
                fontWeight: '800',
                color: '#d0e4f2',
                textTransform: 'uppercase',
                letterSpacing: '1.2px',
                display: 'block',
                marginBottom: '6px'
              }}>
                {modalAch.category}{modalAch.year ? ` • ${modalAch.year}` : ''}
              </span>
              <h3 id="achievement-modal-title" style={{ fontSize: '20px', color: '#ffffff', margin: 0, fontWeight: '800', paddingRight: '36px' }}>
                {modalAch.title}
              </h3>
            </div>
            <div style={{ padding: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                <div aria-hidden="true" style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  backgroundColor: '#eff6ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#02619a'
                }}>
                  {renderIcon(modalAch.iconType, 22, '#02619a')}
                </div>
                <div>
                  <span style={{ fontSize: '13px', color: '#475569', display: 'block' }}>Recognition Category</span>
                  <strong style={{ fontSize: '14px', color: 'var(--primary)' }}>{modalAch.category || 'Branch Recognition'}</strong>
                </div>
              </div>
              <p style={{ color: '#475569', fontSize: '14.5px', lineHeight: '1.7', margin: 0 }}>
                {modalAch.desc}
              </p>
              {modalAch.evidenceUrl && (
                <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                  <a
                    href={modalAch.evidenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 18px', fontSize: '13px' }}
                  >
                    {modalAch.evidenceLabel || 'View Supporting Evidence'} <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Embedded Animations and Keyframes */}
      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .staircase-bar:hover {
          transform: translateX(6px) scale(1.005) !important;
          box-shadow: 0 6px 15px rgba(2,97,154,0.25) !important;
        }
        .timeline-card:hover {
          transform: translateY(-4px) scale(1.01) !important;
          box-shadow: var(--shadow-md) !important;
          border-color: var(--secondary) !important;
        }
        .timeline-item:hover .timeline-dot {
          background-color: var(--secondary) !important;
          box-shadow: 0 0 0 6px rgba(6, 182, 212, 0.3) !important;
        }
        @media (max-width: 768px) {
          .timeline-spine {
            left: 20px !important;
            transform: none !important;
          }
          .timeline-dot {
            left: 20px !important;
            transform: translateX(-50%) !important;
          }
          .timeline-card-wrapper {
            width: calc(100% - 40px) !important;
            margin-left: 40px !important;
            margin-right: 0 !important;
            padding-left: 12px !important;
            padding-right: 0 !important;
          }
          .timeline-arrow {
            left: -8px !important;
            right: auto !important;
            border-left: 1px solid var(--border-subtle) !important;
            border-bottom: 1px solid var(--border-subtle) !important;
            border-right: none !important;
            border-top: none !important;
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalScale {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .modal-close-btn:hover {
          background-color: rgba(255, 255, 255, 0.25) !important;
          transform: scale(1.05);
        }
      `}</style>
    </div>
  );
};

export default Achievements;
