/** סמל: לוח משבצות קטן עם צללית רגלי — דקורטיבי בלבד */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false" className="logo-mark">
      <rect x="1" y="1" width="38" height="38" rx="6" fill="var(--ivory-deep)" stroke="var(--wood)" strokeWidth="2" />
      <rect x="1" y="1" width="19" height="19" rx="5" fill="var(--charcoal)" />
      <rect x="20" y="20" width="19" height="19" rx="5" fill="var(--charcoal)" />
      <rect x="12" y="12" width="16" height="16" rx="8" fill="var(--wood)" stroke="var(--ivory)" strokeWidth="2" />
      <circle cx="20" cy="17.5" r="2.6" fill="var(--ivory)" />
      <path d="M16.2 25 C17 22.2 18.4 20.8 20 20.8 C21.6 20.8 23 22.2 23.8 25 Z" fill="var(--ivory)" />
    </svg>
  );
}
