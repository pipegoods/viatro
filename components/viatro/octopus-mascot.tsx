export function OctopusMascot({
  size = 120,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="60" cy="48" rx="32" ry="28" fill="#FF8A7A" />
      <ellipse cx="52" cy="38" rx="12" ry="8" fill="#FFD1C9" opacity="0.6" />
      <ellipse cx="49" cy="46" rx="5" ry="5.5" fill="white" />
      <circle cx="50" cy="46" r="2.5" fill="#3A1F1B" />
      <circle cx="51" cy="45" r="1" fill="white" />
      <ellipse cx="71" cy="46" rx="5" ry="5.5" fill="white" />
      <circle cx="72" cy="46" r="2.5" fill="#3A1F1B" />
      <circle cx="73" cy="45" r="1" fill="white" />
      <path
        d="M53 56 Q60 62 67 56"
        stroke="#3A1F1B"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="42" cy="54" rx="4" ry="2.5" fill="#FFD1C9" opacity="0.7" />
      <ellipse cx="78" cy="54" rx="4" ry="2.5" fill="#FFD1C9" opacity="0.7" />
      <path
        d="M32 68 Q24 82 20 96 Q18 102 24 100 Q28 98 30 90 Q32 82 36 74"
        fill="#FF8A7A"
        opacity="0.85"
      />
      <path
        d="M40 72 Q36 88 34 100 Q33 106 38 104 Q42 102 42 94 Q42 86 44 78"
        fill="#FF8A7A"
        opacity="0.85"
      />
      <path
        d="M52 74 Q50 90 50 102 Q50 108 54 106 Q58 104 56 96 Q56 88 56 78"
        fill="#FF8A7A"
        opacity="0.85"
      />
      <path
        d="M64 74 Q64 90 64 102 Q64 108 68 106 Q72 104 70 96 Q68 88 68 78"
        fill="#FF8A7A"
        opacity="0.85"
      />
      <path
        d="M76 72 Q80 88 82 100 Q83 106 78 104 Q74 102 76 94 Q76 86 76 78"
        fill="#FF8A7A"
        opacity="0.85"
      />
      <path
        d="M88 68 Q96 82 100 96 Q102 102 96 100 Q92 98 90 90 Q88 82 84 74"
        fill="#FF8A7A"
        opacity="0.85"
      />
      <circle cx="22" cy="96" r="1.5" fill="#FFD1C9" />
      <circle cx="36" cy="100" r="1.5" fill="#FFD1C9" />
      <circle cx="52" cy="102" r="1.5" fill="#FFD1C9" />
      <circle cx="66" cy="102" r="1.5" fill="#FFD1C9" />
      <circle cx="80" cy="100" r="1.5" fill="#FFD1C9" />
      <circle cx="98" cy="96" r="1.5" fill="#FFD1C9" />
    </svg>
  );
}
