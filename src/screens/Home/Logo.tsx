export function Logo() {
  return (
    <h1 aria-label="HONKAI JUN RAIL">
      <svg viewBox="0 0 500 154" aria-hidden="true">
        <defs>
          <linearGradient id="metal" x2="0" y2="1">
            <stop stopColor="white" />
            <stop offset=".48" stopColor="#eefaff" />
            <stop offset=".52" stopColor="#82c3eb" />
            <stop offset="1" stopColor="#e6faff" />
          </linearGradient>
          <linearGradient id="arc">
            <stop stopColor="#8fefff" />
            <stop offset=".6" stopColor="#309fff" />
            <stop offset="1" stopColor="white" />
          </linearGradient>
        </defs>
        <g transform="rotate(-13 250 77)" fill="none" stroke="url(#arc)">
          <ellipse cx="250" cy="77" rx="231" ry="36" strokeWidth="2" />
          <ellipse cx="250" cy="77" rx="217" ry="41" opacity=".6" />
        </g>
        <g
          fontFamily="'Planet Kosmos',Arial,sans-serif"
          textAnchor="middle"
          fontWeight="400"
          strokeLinejoin="round"
        >
          <text x="251" y="45" fill="white" fontSize="32" letterSpacing="9">
            HONKAI
          </text>
          <text
            x="239"
            y="115"
            fontSize="85"
            textLength="414"
            lengthAdjust="spacingAndGlyphs"
            stroke="#071331"
            strokeWidth="9"
            paintOrder="stroke"
            fill="url(#metal)"
          >
            JUN RAIL
          </text>
        </g>
        <path d="M283 111 Q536 35 458 18 Q547 35 283 111" fill="#aeedff" />
        <circle
          cx="461"
          cy="41"
          r="6"
          fill="white"
          style={{ filter: "drop-shadow(0 0 6px cyan)" }}
        />
      </svg>
    </h1>
  );
}
