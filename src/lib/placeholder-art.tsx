/**
 * Placeholder artwork.
 *
 * Until real photographs are uploaded, every artwork slot draws one of
 * these abstract compositions instead of an empty grey box, so the
 * layout can be judged at full strength. Each is original geometry —
 * no artist's work is reproduced. Delete this file once the gallery
 * has real images.
 */

const COMPOSITIONS = [
  // 0 — golden steppe
  <>
    <rect width="400" height="500" fill="#2C2218" />
    <circle cx="208" cy="166" r="60" fill="#E9C263" />
    <path d="M0 322 118 240 214 316 302 252 400 322 400 500 0 500Z" fill="#1B1510" />
    <path d="M0 388 96 332 190 392 288 336 400 400 400 500 0 500Z" fill="#0E0B08" />
  </>,
  // 1 — blue range
  <>
    <rect width="400" height="500" fill="#15223B" />
    <circle cx="300" cy="112" r="36" fill="#D9DDE6" opacity=".9" />
    <path d="M0 300 108 178 200 300 268 226 400 322 400 500 0 500Z" fill="#233657" />
    <path d="M0 384 120 300 232 388 320 326 400 372 400 500 0 500Z" fill="#131F35" />
  </>,
  // 2 — fire ceremony
  <>
    <rect width="400" height="500" fill="#3A2317" />
    <path d="M60 420C120 250 190 330 250 140" stroke="#C9713C" strokeWidth="40" fill="none" strokeLinecap="round" />
    <path d="M150 440C210 300 260 350 330 190" stroke="#E5A857" strokeWidth="22" fill="none" strokeLinecap="round" />
    <circle cx="300" cy="110" r="26" fill="#EFE3CE" />
  </>,
  // 3 — ink circle
  <>
    <rect width="400" height="500" fill="#E9E1D2" />
    <circle cx="196" cy="232" r="118" fill="none" stroke="#1B1512" strokeWidth="26" strokeLinecap="round" strokeDasharray="620 118" transform="rotate(-38 196 232)" />
    <rect x="248" y="392" width="36" height="36" fill="#A63226" />
  </>,
  // 4 — night camp
  <>
    <rect width="400" height="500" fill="#0D1626" />
    <circle cx="70" cy="80" r="2.5" fill="#fff" opacity=".8" />
    <circle cx="140" cy="140" r="1.8" fill="#fff" opacity=".6" />
    <circle cx="250" cy="70" r="2.2" fill="#fff" opacity=".7" />
    <circle cx="330" cy="150" r="1.6" fill="#fff" opacity=".5" />
    <circle cx="190" cy="200" r="1.6" fill="#fff" opacity=".5" />
    <circle cx="300" cy="240" r="2" fill="#fff" opacity=".6" />
    <path d="M0 356h400" stroke="#C9A227" strokeWidth="2" opacity=".8" />
    <path d="M0 356 130 300 260 366 400 314 400 500 0 500Z" fill="#07101C" />
  </>,
  // 5 — felt bands
  <>
    <rect width="400" height="500" fill="#2F2519" />
    <rect y="90" width="400" height="52" fill="#7A5C33" />
    <rect y="200" width="400" height="26" fill="#B08A4E" />
    <rect y="286" width="400" height="70" fill="#4A3A24" />
    <rect y="410" width="400" height="18" fill="#C9A227" opacity=".7" />
  </>,
  // 6 — long song
  <>
    <rect width="400" height="500" fill="#2A1216" />
    <path d="M40 460C40 250 140 120 300 120" stroke="#EBE2D0" strokeWidth="46" fill="none" />
    <circle cx="128" cy="196" r="52" fill="#C9A227" />
    <path d="M0 470h400" stroke="#7A2733" strokeWidth="40" />
  </>,
  // 7 — green valley
  <>
    <rect width="400" height="500" fill="#15241F" />
    <path d="M0 500 200 120 400 500Z" fill="#2C4A3F" />
    <path d="M90 500 250 236 400 500Z" fill="#1D3229" />
    <circle cx="118" cy="112" r="34" fill="#C9A227" opacity=".85" />
  </>,
  // 8 — ger door
  <>
    <rect width="400" height="500" fill="#241E2E" />
    <rect x="70" y="70" width="260" height="360" fill="none" stroke="#B8A6D0" strokeWidth="10" />
    <path d="M70 250h260M200 70v360" stroke="#C9A227" strokeWidth="8" />
    <circle cx="200" cy="250" r="44" fill="#EDE6DA" />
  </>,
  // 9 — vessel
  <>
    <rect width="400" height="500" fill="#31261B" />
    <ellipse cx="200" cy="300" rx="150" ry="120" fill="#8A6A3C" />
    <ellipse cx="200" cy="270" rx="92" ry="74" fill="#D9BE85" />
    <path d="M0 430h400" stroke="#191309" strokeWidth="70" />
  </>,
];

export function PlaceholderArt({
  seed = 0,
  className,
}: {
  seed?: number | string;
  className?: string;
}) {
  const index =
    typeof seed === "number"
      ? seed
      : [...seed].reduce((sum, c) => sum + c.charCodeAt(0), 0);

  return (
    <svg
      className={className ?? "h-full w-full"}
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      {COMPOSITIONS[Math.abs(index) % COMPOSITIONS.length]}
    </svg>
  );
}

export function PlaceholderPortrait({ className }: { className?: string }) {
  return (
    <svg
      className={className ?? "h-full w-full"}
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <rect width="400" height="500" fill="#241D16" />
      <circle cx="200" cy="182" r="86" fill="#4A3A2A" />
      <path d="M56 500c0-88 64-146 144-146s144 58 144 146Z" fill="#3A2E22" />
    </svg>
  );
}
