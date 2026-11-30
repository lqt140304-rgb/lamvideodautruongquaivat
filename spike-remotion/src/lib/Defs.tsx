// Shared gradients, patterns and filters. Put <Defs/> once inside every scene <svg>.
import React from 'react';

export const Defs: React.FC = () => (
  <defs>
    {/* outlines */}
    <filter id="silhouette" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="fat" />
      <feFlood floodColor="#0b0807" />
      <feComposite in2="fat" operator="in" result="ink" />
      <feMerge><feMergeNode in="ink" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    {/* vs01 hand-drawn ink: broken, wobbly outer stroke + a thin inner contour (opt-in via Rig ink="sketch").
        perf: 1-octave noise and no pencil re-trace pass (the re-trace doubled the dilate+displace cost per puppet) */}
    <filter id="sketch" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="fat" />
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="1" seed="7" result="wob" />
      <feDisplacementMap in="fat" in2="wob" scale="9" xChannelSelector="R" yChannelSelector="G" result="fatW" />
      <feTurbulence type="fractalNoise" baseFrequency="0.024 0.02" numOctaves="1" seed="2" result="gapN" />
      <feComponentTransfer in="gapN" result="gapM"><feFuncA type="discrete" tableValues="0 0 0 1 1 1 1 1" /></feComponentTransfer>
      <feComposite in="fatW" in2="gapM" operator="in" result="dash" />
      <feFlood floodColor="#0b0807" />
      <feComposite in2="dash" operator="in" result="ink" />
      <feMorphology in="SourceAlpha" operator="erode" radius="2" result="core" />
      <feComposite in="SourceAlpha" in2="core" operator="out" result="edge" />
      <feFlood floodColor="#0b0807" floodOpacity="0.7" />
      <feComposite in2="edge" operator="in" result="inner" />
      <feMerge><feMergeNode in="ink" /><feMergeNode in="SourceGraphic" /><feMergeNode in="inner" /></feMerge>
    </filter>
    {/* TEMP perf variants */}
    <filter id="skNoTurb" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="fat" />
      <feFlood floodColor="#0b0807" />
      <feComposite in2="fat" operator="in" result="ink" />
      <feMorphology in="SourceAlpha" operator="erode" radius="2" result="core" />
      <feComposite in="SourceAlpha" in2="core" operator="out" result="edge" />
      <feFlood floodColor="#0b0807" floodOpacity="0.7" />
      <feComposite in2="edge" operator="in" result="inner" />
      <feMerge><feMergeNode in="ink" /><feMergeNode in="SourceGraphic" /><feMergeNode in="inner" /></feMerge>
    </filter>
    <filter id="skNoMorph" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="1" seed="7" result="wob" />
      <feDisplacementMap in="SourceAlpha" in2="wob" scale="9" xChannelSelector="R" yChannelSelector="G" result="fatW" />
      <feTurbulence type="fractalNoise" baseFrequency="0.024 0.02" numOctaves="1" seed="2" result="gapN" />
      <feComponentTransfer in="gapN" result="gapM"><feFuncA type="discrete" tableValues="0 0 0 1 1 1 1 1" /></feComponentTransfer>
      <feComposite in="fatW" in2="gapM" operator="in" result="dash" />
      <feFlood floodColor="#0b0807" />
      <feComposite in2="dash" operator="in" result="ink" />
      <feMerge><feMergeNode in="ink" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="skOneTurb" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="fat" />
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="1" seed="7" result="wob" />
      <feDisplacementMap in="fat" in2="wob" scale="9" xChannelSelector="R" yChannelSelector="G" result="fatW" />
      <feFlood floodColor="#0b0807" />
      <feComposite in2="fatW" operator="in" result="ink" />
      <feMerge><feMergeNode in="ink" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="skBlur" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="b" />
      <feComponentTransfer in="b" result="fat"><feFuncA type="linear" slope="30" intercept="-0.6" /></feComponentTransfer>
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="1" seed="7" result="wob" />
      <feDisplacementMap in="fat" in2="wob" scale="9" xChannelSelector="R" yChannelSelector="G" result="fatW" />
      <feTurbulence type="fractalNoise" baseFrequency="0.024 0.02" numOctaves="1" seed="2" result="gapN" />
      <feComponentTransfer in="gapN" result="gapM"><feFuncA type="discrete" tableValues="0 0 0 1 1 1 1 1" /></feComponentTransfer>
      <feComposite in="fatW" in2="gapM" operator="in" result="dash" />
      <feFlood floodColor="#0b0807" />
      <feComposite in2="dash" operator="in" result="ink" />
      <feComponentTransfer in="b" result="core"><feFuncA type="linear" slope="30" intercept="-24" /></feComponentTransfer>
      <feComposite in="SourceAlpha" in2="core" operator="out" result="edge" />
      <feFlood floodColor="#0b0807" floodOpacity="0.7" />
      <feComposite in2="edge" operator="in" result="inner" />
      <feMerge><feMergeNode in="ink" /><feMergeNode in="SourceGraphic" /><feMergeNode in="inner" /></feMerge>
    </filter>
    <filter id="skBlur1" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="b" />
      <feComponentTransfer in="b" result="fat"><feFuncA type="linear" slope="30" intercept="-0.6" /></feComponentTransfer>
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="1" seed="7" result="wob" />
      <feDisplacementMap in="fat" in2="wob" scale="9" xChannelSelector="R" yChannelSelector="G" result="fatW" />
      <feComponentTransfer in="wob" result="gapM"><feFuncA type="discrete" tableValues="0 0 0 1 1 1 1 1" /></feComponentTransfer>
      <feComposite in="fatW" in2="gapM" operator="in" result="dash" />
      <feFlood floodColor="#0b0807" />
      <feComposite in2="dash" operator="in" result="ink" />
      <feComponentTransfer in="b" result="core"><feFuncA type="linear" slope="30" intercept="-24" /></feComponentTransfer>
      <feComposite in="SourceAlpha" in2="core" operator="out" result="edge" />
      <feFlood floodColor="#0b0807" floodOpacity="0.7" />
      <feComposite in2="edge" operator="in" result="inner" />
      <feMerge><feMergeNode in="ink" /><feMergeNode in="SourceGraphic" /><feMergeNode in="inner" /></feMerge>
    </filter>
    <filter id="maskBlack" x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="5" result="fat" />
      <feFlood floodColor="#000" />
      <feComposite in2="fat" operator="in" />
    </filter>
    <filter id="soft"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="softer"><feGaussianBlur stdDeviation="18" /></filter>

    {/* dragon */}
    <pattern id="scales" width="26" height="20" patternUnits="userSpaceOnUse">
      <rect width="26" height="20" fill="#1c1715" />
      <path d="M0,20 q13,-22 26,0" fill="#2e2521" stroke="#5e3e2c" strokeWidth="1.3" />
      <path d="M-13,10 q13,-22 26,0 M13,10 q13,-22 26,0" fill="#272019" stroke="#5e3e2c" strokeWidth="1.3" />
    </pattern>
    <linearGradient id="litBody" x1="0" y1="-520" x2="0" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor="#000" stopOpacity={0.6} />
      <stop offset="0.55" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#ff9a3a" stopOpacity={0.22} />
    </linearGradient>
    <linearGradient id="bellyG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5a2616" /><stop offset="1" stopColor="#c0602a" />
    </linearGradient>
    <linearGradient id="membraneG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#140606" /><stop offset="0.6" stopColor="#3e1410" /><stop offset="1" stopColor="#7a3418" />
    </linearGradient>
    <linearGradient id="hornG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#d8c8a0" /><stop offset="1" stopColor="#3a2c1c" />
    </linearGradient>
    <radialGradient id="eyeG">
      <stop offset="0" stopColor="#fff6a0" /><stop offset="0.5" stopColor="#ffb020" /><stop offset="1" stopColor="#a02a00" />
    </radialGradient>
    <radialGradient id="mawG" cx="0.2" cy="0.5" r="0.8">
      <stop offset="0" stopColor="#ffcf5a" /><stop offset="0.35" stopColor="#ff5a1a" /><stop offset="1" stopColor="#3a0606" />
    </radialGradient>

    {/* treasure + metal */}
    <linearGradient id="coinG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff0b0" /><stop offset="0.45" stopColor="#e0a83a" /><stop offset="1" stopColor="#7a4a12" />
    </linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6a7080" /><stop offset="0.5" stopColor="#d8dde8" /><stop offset="1" stopColor="#4a505c" />
    </linearGradient>
    <linearGradient id="moundG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f5c860" /><stop offset="0.5" stopColor="#b07624" /><stop offset="1" stopColor="#4a2a0c" />
    </linearGradient>
    <linearGradient id="shadeDown" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} />
    </linearGradient>
    <linearGradient id="shadeSide" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#000" stopOpacity={0.4} /><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.3} />
    </linearGradient>
    <linearGradient id="woodG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#4a2e1a" /><stop offset="0.5" stopColor="#6e4628" /><stop offset="1" stopColor="#3a2414" />
    </linearGradient>

    {/* 2.5D: soft contact shadow under characters (see lib/Depth.tsx) */}
    <radialGradient id="castShadow">
      <stop offset="0" stopColor="#000" stopOpacity={0.55} /><stop offset="0.6" stopColor="#000" stopOpacity={0.25} /><stop offset="1" stopColor="#000" stopOpacity={0} />
    </radialGradient>

    {/* fire */}
    <radialGradient id="fireGlow">
      <stop offset="0" stopColor="#ffd27a" stopOpacity={0.9} /><stop offset="0.4" stopColor="#ff7a20" stopOpacity={0.45} />
      <stop offset="1" stopColor="#ff4a10" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="flameG" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor="#fff2b0" /><stop offset="0.35" stopColor="#ffb030" /><stop offset="0.75" stopColor="#e2481a" />
      <stop offset="1" stopColor="#8a1a0a" stopOpacity={0.2} />
    </linearGradient>
  </defs>
);
