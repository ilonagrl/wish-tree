// Falling snow background (pure CSS, deterministic positions)
export function Snow({ count = 50 }: { count?: number }) {
  return (
    <div className="snow" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const size = 2 + (i % 4);
        return (
          <span
            key={i}
            style={{
              left: `${(i * 37) % 100}%`,
              width: size,
              height: size,
              opacity: 0.3 + (i % 5) * 0.12,
              animationDuration: `${8 + (i % 7) * 2}s`,
              animationDelay: `${-(i * 1.3) % 14}s`,
            }}
          />
        );
      })}
    </div>
  );
}
