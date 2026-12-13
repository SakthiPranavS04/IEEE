import React from 'react';

/**
 * Animated background layer for PageHeader banners across inner pages:
 * soft diagonal light sweep, drifting glowing orbs, and floating geometric rings.
 */
const AnimatedHeaderDecor = () => (
  <div className="ieee-header-decor" aria-hidden="true">
    <div className="ieee-header-sweep" />
    <div className="ieee-header-orb ieee-header-orb-a" />
    <div className="ieee-header-orb ieee-header-orb-b" />
    <div className="ieee-header-shape ieee-header-sq" />
    <div className="ieee-header-shape ieee-header-ring" />
    <div className="ieee-header-shape ieee-header-diamond" />
    <div className="ieee-header-shape ieee-header-node-1" />
    <div className="ieee-header-shape ieee-header-node-2" />
  </div>
);

export default AnimatedHeaderDecor;
