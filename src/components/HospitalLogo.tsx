import React from 'react';

interface HospitalLogoProps {
  className?: string;
  size?: number | string;
}

export const HospitalLogo: React.FC<HospitalLogoProps> = ({ 
  className = "w-10 h-10",
  size
}) => {
  const customStyle = size ? { width: size, height: size } : undefined;

  return (
    <div 
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={customStyle}
      title="โรงพยาบาลโพนนาแก้ว กระทรวงสาธารณสุข"
    >
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full drop-shadow-xs"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <path
            id="textPathTop"
            d="M 30,120 A 90,90 0 0,1 210,120"
            fill="none"
          />
          <path
            id="textPathBottom"
            d="M 210,120 A 90,90 0 0,1 30,120"
            fill="none"
          />
          <linearGradient id="sealGreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#047857" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
          <linearGradient id="innerGreen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>

        {/* Outer border rings */}
        <circle cx="120" cy="120" r="116" stroke="#047857" strokeWidth="4" fill="#ffffff" />
        <circle cx="120" cy="120" r="112" stroke="#047857" strokeWidth="1.5" fill="none" />

        {/* Outer Ring Text Area */}
        <circle cx="120" cy="120" r="78" stroke="#047857" strokeWidth="2.5" fill="url(#sealGreen)" />

        {/* Top Text: โรงพยาบาลโพนนาแก้ว */}
        <text
          fill="#047857"
          fontSize="17.5"
          fontWeight="bold"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="1.2"
        >
          <textPath href="#textPathTop" startOffset="50%" textAnchor="middle">
            โรงพยาบาลโพนนาแก้ว
          </textPath>
        </text>

        {/* Bottom Text: กระทรวงสาธารณสุข */}
        <text
          fill="#047857"
          fontSize="16.5"
          fontWeight="bold"
          fontFamily="system-ui, -apple-system, sans-serif"
          letterSpacing="1.8"
        >
          <textPath href="#textPathBottom" startOffset="50%" textAnchor="middle">
            กระทรวงสาธารณสุข
          </textPath>
        </text>

        {/* Decorative Side Thai Motifs */}
        <g fill="#047857">
          {/* Left ornament */}
          <path d="M 22,120 C 22,116 26,114 28,118 C 30,120 28,124 26,124 C 24,124 22,122 22,120 Z" />
          <circle cx="27" cy="113" r="2" />
          <circle cx="27" cy="127" r="2" />
          {/* Right ornament */}
          <path d="M 218,120 C 218,116 214,114 212,118 C 210,120 212,124 214,124 C 216,124 218,122 218,120 Z" />
          <circle cx="213" cy="113" r="2" />
          <circle cx="213" cy="127" r="2" />
        </g>

        {/* Inner Green Circle Emblem (MOPH Caduceus Symbol) */}
        <g id="crest" transform="translate(120, 120) scale(0.68) translate(-120, -120)">
          {/* Center Torch / Rod */}
          {/* Torch Flame */}
          <path
            d="M 120,44 C 114,56 108,68 116,80 C 118,74 122,70 120,64 C 124,70 128,78 126,82 C 132,72 128,54 120,44 Z"
            fill="#ffffff"
          />
          <path
            d="M 120,54 C 117,62 115,70 120,76 C 123,72 124,66 120,54 Z"
            fill="#047857"
          />

          {/* Torch Head / Bowl */}
          <path
            d="M 110,80 C 110,80 114,86 120,86 C 126,86 130,80 130,80 L 126,94 L 114,94 Z"
            fill="#ffffff"
          />
          <rect x="115" y="94" width="10" height="96" rx="3" fill="#ffffff" />
          <circle cx="120" cy="192" r="5" fill="#ffffff" />

          {/* Wings */}
          {/* Left Wing */}
          <path
            d="M 114,98 C 96,82 72,82 58,92 C 72,98 84,104 94,116 C 82,112 68,112 56,120 C 70,124 82,130 92,142 C 84,136 72,136 64,144 C 76,148 94,152 114,124 Z"
            fill="#ffffff"
          />
          {/* Right Wing */}
          <path
            d="M 126,98 C 144,82 168,82 182,92 C 168,98 156,104 146,116 C 158,112 172,112 184,120 C 170,124 158,130 148,142 C 156,136 168,136 176,144 C 164,148 146,152 126,124 Z"
            fill="#ffffff"
          />

          {/* Entwined Serpents (Asclepius Snakes) */}
          {/* Left Snake */}
          <path
            d="M 102,96 C 108,92 114,96 114,104 C 114,112 92,124 92,138 C 92,154 114,162 114,172 C 114,180 106,184 100,180 C 108,188 120,182 120,172 C 120,158 98,150 98,138 C 98,128 116,118 116,104 C 116,92 104,86 96,92 Z"
            fill="#ffffff"
          />
          {/* Right Snake */}
          <path
            d="M 138,96 C 132,92 126,96 126,104 C 126,112 148,124 148,138 C 148,154 126,162 126,172 C 126,180 134,184 140,180 C 132,188 120,182 120,172 C 120,158 142,150 142,138 C 142,128 124,118 124,104 C 124,92 136,86 144,92 Z"
            fill="#ffffff"
          />
          {/* Snake Heads */}
          <circle cx="98" cy="94" r="3.5" fill="#ffffff" />
          <circle cx="142" cy="94" r="3.5" fill="#ffffff" />
        </g>
      </svg>
    </div>
  );
};
