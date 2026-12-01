export default function CoffeeCup({ size = 120 }) {
  return (
    <svg className="cup" width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <g className="steam" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <path d="M45 38c-6-7 6-11 0-19" />
        <path d="M60 36c-6-7 6-11 0-19" />
        <path d="M75 38c-6-7 6-11 0-19" />
      </g>
      <ellipse cx="60" cy="104" rx="44" ry="7" fill="var(--gold)" opacity=".35" />
      <path d="M26 50h68v8c0 22-15 40-34 40S26 80 26 58z" fill="var(--beige)" />
      <path d="M94 58h4a11 11 0 0 1 0 22h-7" fill="none" stroke="var(--beige)" strokeWidth="6" />
      <ellipse cx="60" cy="50" rx="34" ry="6" fill="var(--coffee)" />
      <path d="M44 66l16 -8 16 8-16 8z" fill="none" stroke="var(--gold-2)" strokeWidth="1.6" opacity=".8" />
    </svg>
  );
}
