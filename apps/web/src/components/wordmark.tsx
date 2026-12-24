/** "Kadr" means a photo frame, so the name sits inside the corner marks of a viewfinder. */
export function Wordmark({ name, large }: { name: string; large?: boolean }) {
  return (
    <span className={`display corners wordmark ${large ? "wordmark-large" : ""}`}>{name}</span>
  );
}
