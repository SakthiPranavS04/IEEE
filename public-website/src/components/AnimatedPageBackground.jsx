import React from 'react';
import { useLocation } from 'react-router-dom';

const getThemeForPath = (pathname = '') => {
  if (pathname.includes('/events/past')) {
    return {
      orb1: 'rgba(67, 56, 202, 0.20)',
      orb2: 'rgba(217, 119, 6, 0.16)',
      orb3: 'rgba(99, 102, 241, 0.18)',
      ring: 'rgba(217, 119, 6, 0.22)',
      dot: 'rgba(79, 70, 229, 0.30)',
    };
  }
  if (pathname.includes('/events/upcoming')) {
    return {
      orb1: 'rgba(2, 132, 199, 0.22)',
      orb2: 'rgba(16, 185, 129, 0.20)',
      orb3: 'rgba(2, 132, 199, 0.16)',
      ring: 'rgba(16, 185, 129, 0.24)',
      dot: 'rgba(2, 132, 199, 0.34)',
    };
  }
  if (pathname.includes('/achievements')) {
    return {
      orb1: 'rgba(109, 40, 217, 0.20)',
      orb2: 'rgba(245, 158, 11, 0.18)',
      orb3: 'rgba(139, 92, 246, 0.18)',
      ring: 'rgba(245, 158, 11, 0.24)',
      dot: 'rgba(124, 58, 237, 0.32)',
    };
  }
  if (pathname.includes('/media')) {
    return {
      orb1: 'rgba(2, 132, 199, 0.20)',
      orb2: 'rgba(147, 51, 234, 0.18)',
      orb3: 'rgba(236, 72, 153, 0.14)',
      ring: 'rgba(147, 51, 234, 0.22)',
      dot: 'rgba(2, 132, 199, 0.32)',
    };
  }
  if (pathname.includes('/execomm') || pathname.includes('/faculties')) {
    return {
      orb1: 'rgba(67, 56, 202, 0.20)',
      orb2: 'rgba(124, 58, 237, 0.18)',
      orb3: 'rgba(59, 130, 246, 0.16)',
      ring: 'rgba(124, 58, 237, 0.22)',
      dot: 'rgba(67, 56, 202, 0.32)',
    };
  }
  if (pathname.includes('/committee')) {
    return {
      orb1: 'rgba(5, 150, 105, 0.20)',
      orb2: 'rgba(13, 148, 136, 0.18)',
      orb3: 'rgba(16, 185, 129, 0.16)',
      ring: 'rgba(5, 150, 105, 0.22)',
      dot: 'rgba(13, 148, 136, 0.32)',
    };
  }
  if (pathname.includes('/membership') || pathname.includes('/request')) {
    return {
      orb1: 'rgba(13, 148, 136, 0.22)',
      orb2: 'rgba(2, 132, 199, 0.18)',
      orb3: 'rgba(16, 185, 129, 0.18)',
      ring: 'rgba(16, 185, 129, 0.24)',
      dot: 'rgba(13, 148, 136, 0.32)',
    };
  }
  if (pathname.includes('/documents')) {
    return {
      orb1: 'rgba(29, 78, 216, 0.20)',
      orb2: 'rgba(15, 23, 42, 0.12)',
      orb3: 'rgba(2, 132, 199, 0.18)',
      ring: 'rgba(29, 78, 216, 0.22)',
      dot: 'rgba(2, 132, 199, 0.30)',
    };
  }
  if (pathname === '/') {
    return {
      canvas: 'linear-gradient(135deg, #ebf5fc 0%, #f1f5ff 50%, #e9fbf5 100%)',
      orb1: 'rgba(2, 132, 199, 0.34)',
      orb2: 'rgba(124, 58, 237, 0.24)',
      orb3: 'rgba(16, 185, 129, 0.28)',
      ring: 'rgba(2, 132, 199, 0.28)',
      dot: 'rgba(2, 132, 199, 0.42)',
    };
  }
  return {
    canvas: 'var(--bg-light)',
    orb1: 'rgba(15, 76, 92, 0.22)',
    orb2: 'rgba(2, 132, 199, 0.20)',
    orb3: 'rgba(45, 185, 163, 0.20)',
    ring: 'rgba(2, 132, 199, 0.22)',
    dot: 'rgba(45, 185, 163, 0.34)',
  };
};

const AnimatedPageBackground = () => {
  const { pathname } = useLocation();
  const theme = getThemeForPath(pathname);

  return (
    <div
      className="ieee-animated-bg"
      aria-hidden="true"
      style={theme.canvas ? { background: theme.canvas } : undefined}
    >
      <div className="ieee-bg-grid" />

      <div
        className="ieee-bg-orb ieee-bg-orb-1"
        style={{ background: `radial-gradient(circle, ${theme.orb1} 0%, transparent 70%)` }}
      />
      <div
        className="ieee-bg-orb ieee-bg-orb-2"
        style={{ background: `radial-gradient(circle, ${theme.orb2} 0%, transparent 70%)` }}
      />
      <div
        className="ieee-bg-orb ieee-bg-orb-3"
        style={{ background: `radial-gradient(circle, ${theme.orb3} 0%, transparent 70%)` }}
      />

      <div className="ieee-bg-shape ieee-bg-ring-1" style={{ borderColor: theme.ring }} />
      <div className="ieee-bg-shape ieee-bg-ring-2" style={{ borderColor: theme.ring }} />
      <div className="ieee-bg-shape ieee-bg-hex-1" style={{ borderColor: theme.ring }} />
      <div className="ieee-bg-shape ieee-bg-dot-1" style={{ background: theme.dot }} />
      <div className="ieee-bg-shape ieee-bg-dot-2" style={{ background: theme.dot }} />
    </div>
  );
};

export default AnimatedPageBackground;
