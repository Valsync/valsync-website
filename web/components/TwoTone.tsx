/**
 * The store-art headline: the first line in bone, the second in red. Splits
 * after the first sentence ("Your game. On your phone."); a single sentence
 * puts its last word on the red line.
 */
export default function TwoTone({ text, className }: { text: string; className?: string }) {
  const m = text.match(/^(.+?[.!?])\s+(.+)$/);
  let first = text;
  let second = "";
  if (m) {
    first = m[1];
    second = m[2];
  } else {
    const i = text.trim().lastIndexOf(" ");
    if (i > 0) {
      first = text.slice(0, i);
      second = text.slice(i + 1);
    }
  }
  return (
    <span className={className}>
      <span className="np-tt-a">{first}</span>
      {second && <span className="np-tt-b"> {second}</span>}
    </span>
  );
}
