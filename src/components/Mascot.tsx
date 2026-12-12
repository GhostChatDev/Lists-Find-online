/** A small sprouting leaf, drawn with token colours. Shown on empty screens. */
export function Mascot({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" role="img" aria-label="A small sprouting leaf" fill="none">
      <ellipse cx="36" cy="63" rx="18" ry="4" fill="var(--surface-raised)" />
      <path d="M36 62V34" stroke="var(--primary)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M36 40C36 28 27 22 16 22c0 12 9 18 20 18Z" fill="var(--sage)" stroke="var(--primary)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M36 34c0-14 10-21 22-21 0 14-10 21-22 21Z" fill="var(--primary)" />
      <circle cx="55" cy="47" r="3" fill="var(--accent)" />
    </svg>
  );
}
