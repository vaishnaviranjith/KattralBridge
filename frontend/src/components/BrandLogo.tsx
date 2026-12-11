export function BrandLogo({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="64" height="64" rx="14" fill="#0B4F3E" stroke="#F57C00" strokeWidth="3" />
      <path
        d="M14 45C19 42.5 25.5 42.5 32 45C38.5 42.5 45 42.5 50 45V38C45 35.5 38.5 35.5 32 38C25.5 35.5 19 35.5 14 38V45Z"
        fill="#F6EBD3"
      />
      <path d="M32 38V45" stroke="#0B4F3E" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M12 37C16.5 24 23.5 19 32 19C40.5 19 47.5 24 52 37"
        stroke="#F57C00"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="19" r="5" fill="#F6EBD3" stroke="#F57C00" strokeWidth="2.5" />
    </svg>
  );
}
