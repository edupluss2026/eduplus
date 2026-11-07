/** The mark: a pulse line that rises into a small star, inside a rounded tile. */
export function Mark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden className="mark">
      <rect width="40" height="40" rx="11" fill="var(--ink)" />
      <path d="M7 23h6l3-7 4.5 13L25 16l2.5 7H33" fill="none" stroke="var(--pulse)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m29 8 1.1 2.4L32.5 11.5l-2.4 1.1L29 15l-1.1-2.4-2.4-1.1 2.4-1.1z" fill="var(--sun)" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`logo ${light ? "light" : ""}`}>
      <Mark />
      <span>Edu<b>Pulse</b> <i>AI</i></span>
    </span>
  );
}
