const LILAC = '#9a83d8';
const FRONT = '#fdfcff';
const LINE = '#241d38';

/** The little lilac printer. With `paper`, a receipt is coming out of its slot (used for the app icon). */
export function printerSVG(paper = false): string {
  const receipt = `
    <path d="M54 48V-22l6.6-7 6.6 7 6.6-7 6.6 7 6.6-7 6.6 7 6.6-7 6.6 7 6.6-7 6.6 7 6.6-7 6.6 7 6.6-7 6.6 7V48z" fill="#fbf8f0" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M54 48h92" stroke="${LINE}" stroke-width="5"/>
    <path d="M66-6h68M66 9h42M120 9h14M66 24h52" stroke="${LINE}" stroke-width="5" stroke-dasharray="9 5"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 ${paper ? 206 : 170}" aria-hidden="true">
  <g transform="translate(0 ${paper ? 36 : 0})">
    <rect x="14" y="10" width="172" height="152" rx="40" fill="${LILAC}" stroke="${LINE}" stroke-width="6"/>
    <path d="M26 118V50c0-16 12-28 28-28h92c16 0 28 12 28 28v68c0 16-12 28-28 28H54c-16 0-28-12-28-28z" fill="${FRONT}"/>
    <path d="M26 112v6c0 16 12 28 28 28h92c16 0 28-12 28-28v-6c-4 12-14 20-28 20H54c-14 0-24-8-28-20z" fill="${LILAC}" opacity=".28"/>
    <rect x="40" y="42" width="120" height="13" rx="6.5" fill="${LINE}"/>${paper ? receipt : ''}
    <circle cx="100" cy="100" r="21" fill="${FRONT}" stroke="${LILAC}" stroke-width="7"/>
    <circle class="light" cx="153" cy="76" r="4" fill="${LILAC}"/>
  </g>
</svg>`;
}
