/** The second line only appears after a few seconds, when the server is probably asleep. */
export function WakingUp() {
  return (
    <div role="status">
      <p>Loading the product…</p>
      <p className="appear-late mt-2 text-sm opacity-70">
        Our free server is waking up. This can take about a minute.
      </p>
    </div>
  );
}
