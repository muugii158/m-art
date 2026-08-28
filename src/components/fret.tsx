/**
 * "Alkhan khee" — the traditional Mongolian hammer/fret ornament,
 * used as a thin divider. Kept quiet on purpose: the artwork is the
 * thing that should be loud, not the decoration.
 */
export function Fret() {
  return (
    <div className="h-[14px] text-gold opacity-50">
      <svg width="100%" height="14" aria-hidden>
        <defs>
          <pattern
            id="m-art-fret"
            width="26"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M1 12h16V4H7v5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="14" fill="url(#m-art-fret)" />
      </svg>
    </div>
  );
}
