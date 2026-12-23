/** The big rounded sheet each section sits on. It breaks out of the page column
    to fill the screen, like the Geek Out board. */
export function WidePanel({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <div
      className="wide-panel px-4 py-6 text-[var(--color-ink)] sm:px-8 sm:py-10 lg:px-12"
      style={{ backgroundColor: color }}
    >
      {children}
    </div>
  );
}

export function PanelHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-4xl font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl">{children}</h2>
  );
}
