import path from 'node:path';
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F7F6F2"/>
  <rect x="0" y="0" width="1200" height="10" fill="#0F4C45"/>
  <rect x="96" y="135" width="216" height="216" rx="54" fill="#0F4C45"/>
  <g transform="translate(96, 135) scale(6)">
    <path d="M10 24.5V16.5a8 8 0 0 1 16 0v8" fill="none" stroke="#F7F6F2" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M8.5 27.5c3.2-1.6 6.5-1.6 9.5.4 3-2 6.3-2 9.5-.4" fill="none" stroke="#F7F6F2" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <g stroke="#F7F6F2" stroke-width="2.2" stroke-linecap="round">
      <line x1="14.2" y1="16.2" x2="14.2" y2="21.4"/>
      <line x1="18" y1="13.2" x2="18" y2="23"/>
      <line x1="21.8" y1="16.2" x2="21.8" y2="21.4"/>
    </g>
  </g>
  <text x="360" y="216" font-family="DejaVu Sans, Arial, sans-serif" font-size="72">
    <tspan fill="#161918" font-weight="500">Suno</tspan><tspan fill="#0F4C45" font-weight="700">ASHA</tspan>
  </text>
  <text x="360" y="286" fill="#0F4C45" font-family="DejaVu Sans, Arial, sans-serif" font-size="36" font-weight="600">Voice Recordkeeping Companion for ASHA Workers</text>
  <text x="360" y="346" fill="#525855" font-family="DejaVu Sans, Arial, sans-serif" font-size="28">Speak once after a home visit. App entry, register line &amp; WhatsApp ready.</text>
  <rect x="96" y="438" width="1008" height="96" rx="14" fill="#FFFFFF" stroke="#E2E0D8" stroke-width="2"/>
  <circle cx="152" cy="486" r="18" fill="#0F4C45"/>
  <circle cx="152" cy="486" r="24" fill="none" stroke="#E3ECEA" stroke-width="4"/>
  <text x="200" y="495" fill="#161918" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" font-weight="600">POSHAN App Entry   |   Register Line   |   Supervisor WhatsApp   |   Follow-ups</text>
</svg>`;

const outPath = path.resolve(process.cwd(), 'public/og-image.png');
await sharp(Buffer.from(svg)).png().toFile(outPath);
console.log(`Generated ${outPath}`);
