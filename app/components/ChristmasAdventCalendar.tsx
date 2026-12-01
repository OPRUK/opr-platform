"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export default function ChristmasAdventCalendar() {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const observer = useRef<ResizeObserver | null>(null);
  const [height, setHeight] = useState<number | null>(null);

  const observeCalendar = useCallback(() => {
    const content = frameRef.current?.contentDocument?.getElementById("advent-content");
    if (!content) return;

    observer.current?.disconnect();
    const resize = () => setHeight(Math.ceil(content.getBoundingClientRect().height));
    observer.current = new ResizeObserver(resize);
    observer.current.observe(content);
    resize();
  }, []);

  useEffect(() => {
    observeCalendar();
    return () => observer.current?.disconnect();
  }, [observeCalendar]);

  return (
    <iframe
      ref={frameRef}
      src="/christmas-advent-calendar.html"
      title="Christmas Advent calendar"
      onLoad={observeCalendar}
      aria-hidden={height === 0}
      tabIndex={height === 0 ? -1 : undefined}
      style={{ border: 0, display: "block", width: "100%", height: height ?? "clamp(580px, 90vw, 850px)" }}
    />
  );
}
