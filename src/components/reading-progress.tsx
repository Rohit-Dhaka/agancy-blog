"use client";

import { useEffect, useState } from "react";

interface ReadingProgressProps {
  // id of the element that holds the article text
  targetId: string;
}

export function ReadingProgress({ targetId }: ReadingProgressProps) {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const element = document.getElementById(targetId);
      if (!element) return;

      const rect = element.getBoundingClientRect();
      // 100% when the end of the article reaches the lower part of the screen
      const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.8 - rect.top) / rect.height));
      setPercent(Math.round(progress * 100));
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [targetId]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1">
      <div className="h-full origin-left bg-primary" style={{ transform: `scaleX(${percent / 100})` }} />
    </div>
  );
}