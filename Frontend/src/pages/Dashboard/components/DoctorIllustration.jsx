// Simple doctor drawing used in the welcome banner (plain SVG, no image file needed).

export default function DoctorIllustration() {
  return (
    <svg viewBox="0 0 200 200" className="h-44 w-44" role="img" aria-label="Doctor illustration">
      {/* Soft background circle */}
      <circle cx="100" cy="108" r="82" fill="#e0efff" />

      {/* White coat */}
      <path d="M28 200 C28 152 60 136 100 136 C140 136 172 152 172 200 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />

      {/* Blue shirt and tie */}
      <path d="M84 137 L100 168 L116 137 Z" fill="#3b82f6" />
      <path d="M96 150 L104 150 L106 172 L100 180 L94 172 Z" fill="#1d4ed8" />

      {/* Neck */}
      <rect x="90" y="118" width="20" height="22" rx="6" fill="#f1c9a5" />

      {/* Head */}
      <circle cx="100" cy="94" r="31" fill="#f8d5b5" />

      {/* Hair */}
      <path d="M69 92 C66 58 134 58 131 92 C124 74 76 74 69 92 Z" fill="#1f2937" />

      {/* Glasses */}
      <circle cx="88" cy="97" r="9" fill="none" stroke="#1f2937" strokeWidth="2.5" />
      <circle cx="112" cy="97" r="9" fill="none" stroke="#1f2937" strokeWidth="2.5" />
      <line x1="97" y1="97" x2="103" y2="97" stroke="#1f2937" strokeWidth="2.5" />

      {/* Smile */}
      <path d="M90 112 Q100 121 110 112" stroke="#b45309" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Stethoscope */}
      <path d="M76 140 C66 168 92 178 100 172" stroke="#334155" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M124 140 C134 168 108 178 100 172" stroke="#334155" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="100" cy="174" r="5" fill="#94a3b8" stroke="#334155" strokeWidth="2" />

      {/* Medical cross badge */}
      <rect x="132" y="152" width="18" height="18" rx="4" fill="#3b82f6" />
      <path d="M141 156 V166 M136 161 H146" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
