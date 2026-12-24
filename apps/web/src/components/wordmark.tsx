/** "Kadr" means a photo frame, so the name sits inside the corner marks of a viewfinder. */
export function Wordmark({ name }: { name: string }) {
  return (
    <span className="viewfinder relative inline-block px-3 py-1.5 text-lg leading-snug font-medium">
      {name}
    </span>
  );
}
