/*
 * Oro: doblones de un barco hundido (combina con la inmersión de la ruta). Dibujo propio en SVG.
 */

export function Coin({ className = "h-5 w-5", spin = false }: { className?: string; spin?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} ${spin ? "coin-flip" : ""}`} aria-hidden>
      <circle cx="12" cy="12" r="10.5" fill="#d97706" />
      <circle cx="12" cy="12" r="9" fill="#fbbf24" />
      <circle cx="12" cy="12" r="6.6" fill="none" stroke="#d97706" strokeWidth="1.2" strokeDasharray="1.4 1.6" />
      {/* Ancla grabada */}
      <path
        d="M12 7.3v8.4M10.2 8.9h3.6M8.4 13.1c.6 2 2 2.9 3.6 2.9s3-.9 3.6-2.9"
        fill="none"
        stroke="#92400e"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="12" cy="7" r="1.1" fill="none" stroke="#92400e" strokeWidth="1.2" />
      <path d="M6.5 7.2a7 7 0 0 1 4-3" stroke="#fef3c7" strokeWidth="1.3" strokeLinecap="round" fill="none" opacity="0.8" />
    </svg>
  );
}

/** Cantidad de oro con su moneda (p. ej. en el encabezado o en un precio). */
export function GoldAmount({ value, className = "", coin = "h-4 w-4" }: { value: number; className?: string; coin?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 font-semibold tabular-nums ${className}`}>
      <Coin className={coin} />
      {value.toLocaleString("en-US")}
    </span>
  );
}
