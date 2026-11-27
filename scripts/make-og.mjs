import path from 'node:path';
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#F7FAF9"/>
  <rect x="0" y="0" width="1200" height="14" fill="#0F766E"/>
  <rect x="96" y="135" width="220" height="220" rx="48" fill="#0F766E"/>
  <path d="M159 300V245a47 47 0 0 1 94 0v55" fill="none" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
  <g stroke="#F5A524" stroke-width="13" stroke-linecap="round">
    <line x1="189" y1="255" x2="189" y2="281"/>
    <line x1="206" y1="238" x2="206" y2="296"/>
    <line x1="223" y1="255" x2="223" y2="281"/>
  </g>
  <text x="364" y="218" fill="#10201F" font-family="DejaVu Sans, Arial, sans-serif" font-size="72" font-weight="700">SunoASHA</text>
  <text x="364" y="294" fill="#0F766E" font-family="DejaVu Sans, Arial, sans-serif" font-size="40" font-weight="700">Voice records for ASHA workers</text>
  <text x="364" y="356" fill="#3F5553" font-family="DejaVu Sans, Arial, sans-serif" font-size="32">Speak once. Records done. Free, Hindi-first PWA.</text>
  <rect x="96" y="438" width="1008" height="96" rx="20" fill="#EAF3F1" stroke="#D5E3E0" stroke-width="2"/>
  <circle cx="152" cy="486" r="24" fill="#F5A524"/>
  <text x="196" y="496" fill="#10201F" font-family="DejaVu Sans, Arial, sans-serif" font-size="26" font-weight="600">App entry  |  Register line  |  WhatsApp  |  Follow-up schedules</text>
</svg>`;

const outPath = path.resolve(process.cwd(), 'public/og-image.png');
await sharp(Buffer.from(svg)).png().toFile(outPath);
console.log(`Generated ${outPath}`);
