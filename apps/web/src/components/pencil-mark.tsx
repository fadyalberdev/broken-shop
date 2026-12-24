/** The red pencil loop a photographer draws around the frame they want to print. */
export function PencilMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 200"
      preserveAspectRatio="none"
      className="pencil-mark pointer-events-none absolute -inset-2.5 z-10 h-[calc(100%+1.25rem)] w-[calc(100%+1.25rem)]"
    >
      <path
        d="M20 9C90 3 214 4 284 8c9 1 11 10 11 24 1 46 1 92-3 142-1 13-6 18-19 19-84 4-166 4-247 1-14-1-19-7-20-20C2 126 3 80 6 34 7 17 12 9 30 7c40-4 96-4 140-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
