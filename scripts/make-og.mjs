import path from 'node:path';
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="24%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#EDE7FF"/>
      <stop offset="100%" stop-color="#FAF9FE"/>
    </radialGradient>
    <linearGradient id="badge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7B5CFF"/>
      <stop offset="100%" stop-color="#5E3AD9"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="0" y="0" width="1200" height="12" fill="#5E3AD9"/>
  <rect x="96" y="135" width="220" height="220" rx="56" fill="url(#badge)"/>
  <path d="M160 298V244a46 46 0 0 1 92 0v54" fill="none" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
  <g stroke="#E9E2FF" stroke-width="13" stroke-linecap="round">
    <line x1="189" y1="254" x2="189" y2="280"/>
    <line x1="206" y1="237" x2="206" y2="295"/>
    <line x1="223" y1="254" x2="223" y2="280"/>
  </g>
  <text x="364" y="218" fill="#151423" font-family="DejaVu Sans, Arial, sans-serif" font-size="72" font-weight="700">SunoASHA</text>
  <text x="364" y="294" fill="#5E3AD9" font-family="DejaVu Sans, Arial, sans-serif" font-size="40" font-weight="700">Meet Asha — ASHA visit voice companion</text>
  <text x="364" y="356" fill="#57556B" font-family="DejaVu Sans, Arial, sans-serif" font-size="32">Speak once. Records done. Free, Hindi-first PWA.</text>
  <rect x="96" y="438" width="1008" height="96" rx="24" fill="#FFFFFF" stroke="#E8E4F3" stroke-width="2"/>
  <circle cx="152" cy="486" r="22" fill="#5E3AD9"/>
  <text x="196" y="496" fill="#151423" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" font-weight="600">App entry  |  Register line  |  WhatsApp  |  Follow-up schedules</text>
</svg>`;

const outPath = path.resolve(process.cwd(), 'public/og-image.png');
await sharp(Buffer.from(svg)).png().toFile(outPath);
console.log(`Generated ${outPath}`);
