import { useEffect, useRef } from "react";

// Draws the remaining time straight to the DOM each frame, so the rest of the app doesn't re-render 60×/s.
export default function TimerBar({ running, deadline, total }) {
  const barRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    const track = trackRef.current;
    if (!running) {
      bar.style.transform = "scaleX(1)";
      track.classList.remove("low");
      return;
    }
    let raf;
    const tick = () => {
      const left = deadline - performance.now();
      bar.style.transform = `scaleX(${Math.max(0, left / total)})`;
      track.classList.toggle("low", left < 5000);
      if (left > 0) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [running, deadline, total]);

  return <div className="timer" ref={trackRef}><i ref={barRef} /></div>;
}
