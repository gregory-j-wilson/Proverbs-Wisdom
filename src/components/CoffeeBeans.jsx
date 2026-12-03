// Decorative roasted coffee beans scattered in a corner. Each entry is
// [x, y, size, rotation, shade] in a 260x200 box.
const BEANS = [
  [200, 22, 46, -30, 0], [150, 8, 34, 25, 1], [228, 82, 38, 70, 2], [176, 64, 30, -65, 1],
  [118, 40, 24, 10, 2], [236, 140, 28, -15, 0], [198, 124, 22, 45, 1], [96, 6, 18, -40, 0],
  [146, 104, 18, 80, 2], [250, 46, 16, 20, 1],
];
const SHADES = [
  ['#7a4a2a', '#3a2013'],
  ['#6a3d22', '#2e180d'],
  ['#8a5634', '#41251a'],
];

export default function CoffeeBeans({ corner = 'top-right' }) {
  return (
    <svg className={`beans beans-${corner}`} viewBox="0 0 260 200" aria-hidden="true">
      <defs>
        {SHADES.map(([light, dark], i) => (
          <radialGradient key={i} id={`bean-g${i}`} cx="35%" cy="30%" r="80%">
            <stop offset="0" stopColor={light} />
            <stop offset="1" stopColor={dark} />
          </radialGradient>
        ))}
        <filter id="bean-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="1.5" dy="3" stdDeviation="2.2" floodColor="#140a05" floodOpacity=".55" />
        </filter>
      </defs>
      {BEANS.map(([x, y, s, r, shade], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s / 40})`} filter="url(#bean-shadow)">
          <ellipse rx="14" ry="20" fill={`url(#bean-g${shade})`} />
          <path d="M-1 -18 C 6 -8, -7 6, 1 18" fill="none" stroke="#1d0f07" strokeWidth="2.6" strokeLinecap="round" opacity=".85" />
          <ellipse cx="-5" cy="-8" rx="3" ry="6" fill="#fff" opacity=".08" />
        </g>
      ))}
    </svg>
  );
}
