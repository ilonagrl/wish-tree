// Soft pastel glows behind the content
export function GlowBlobs() {
  return (
    <div className="glow-blobs" aria-hidden>
      <i style={{ width: 520, height: 520, background: "#f6c1cc", top: -160, left: -140 }} />
      <i style={{ width: 460, height: 460, background: "#bfe3cf", bottom: -180, right: -120 }} />
      <i style={{ width: 360, height: 360, background: "#d9cdf2", top: "35%", right: "20%", opacity: 0.35 }} />
    </div>
  );
}
