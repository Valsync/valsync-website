/** The spaced VALSYNC wordmark with its red bar, as on the store art. */
export default function Mark({ className = "" }: { className?: string }) {
  return (
    <span className={`np-mark ${className}`} aria-hidden>
      VALSYNC
    </span>
  );
}
