import React from 'react';
import './LambMascot.css';

function LambMascot({ animated = false, size = 80 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={animated ? 'lamb-animated' : 'lamb-idle'}
    >
      {/* Body */}
      <ellipse cx="50" cy="60" rx="30" ry="25" fill="#fff" stroke="#333" strokeWidth="2" />
      
      {/* Head */}
      <circle cx="50" cy="35" r="20" fill="#fff" stroke="#333" strokeWidth="2" />
      
      {/* Wool texture (circles) */}
      <circle cx="40" cy="55" r="8" fill="#f5f5f5" stroke="#ddd" strokeWidth="1" />
      <circle cx="55" cy="58" r="7" fill="#f5f5f5" stroke="#ddd" strokeWidth="1" />
      <circle cx="50" cy="65" r="6" fill="#f5f5f5" stroke="#ddd" strokeWidth="1" />
      <circle cx="38" cy="25" r="6" fill="#f5f5f5" stroke="#ddd" strokeWidth="1" />
      <circle cx="58" cy="28" r="6" fill="#f5f5f5" stroke="#ddd" strokeWidth="1" />
      
      {/* Ears */}
      <ellipse cx="35" cy="30" rx="6" ry="10" fill="#ffe0e0" stroke="#333" strokeWidth="1.5" />
      <ellipse cx="65" cy="30" rx="6" ry="10" fill="#ffe0e0" stroke="#333" strokeWidth="1.5" />
      
      {/* Eyes */}
      <circle cx="43" cy="33" r="3" fill="#333" />
      <circle cx="57" cy="33" r="3" fill="#333" />
      <circle cx="44" cy="32" r="1" fill="#fff" />
      <circle cx="58" cy="32" r="1" fill="#fff" />
      
      {/* Nose */}
      <ellipse cx="50" cy="40" rx="3" ry="2" fill="#333" />
      
      {/* Smile */}
      <path
        d="M 45 43 Q 50 46 55 43"
        stroke="#333"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      
      {/* Legs */}
      <rect x="38" y="78" width="6" height="15" rx="3" fill="#333" />
      <rect x="56" y="78" width="6" height="15" rx="3" fill="#333" />
      
      {/* Tail */}
      <ellipse cx="25" cy="60" rx="8" ry="6" fill="#f5f5f5" stroke="#ddd" strokeWidth="1.5" />
    </svg>
  );
}

export default LambMascot;
