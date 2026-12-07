/** Small confetti burst at a screen point, using the Web Animations API (no library). */
export function burst(x: number, y: number, count = 28) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#8b5cf6", "#d946ef", "#22d3ee", "#34d399", "#fbbf24"];
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    const size = 4 + Math.random() * 5;
    Object.assign(p.style, {
      position: "fixed", left: `${x}px`, top: `${y}px`, width: `${size}px`, height: `${size * (Math.random() < 0.5 ? 1 : 2.2)}px`,
      background: colors[i % colors.length], borderRadius: "2px", pointerEvents: "none", zIndex: "9999",
    });
    document.body.appendChild(p);
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 60 + Math.random() * 90;
    const dx = Math.cos(angle) * dist, dy = Math.sin(angle) * dist - 40;
    p.animate(
      [
        { transform: "translate(-50%,-50%) rotate(0deg)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 80}px)) rotate(${Math.random() * 720 - 360}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" },
    ).onfinish = () => p.remove();
  }
}
