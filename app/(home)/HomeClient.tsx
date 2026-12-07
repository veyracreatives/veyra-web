"use client";

import { useEffect, useRef } from "react";
import { initHome } from "./home-client";

/* The markup arrives from the server (crawlable); this only switches the
   motion on once the page is in the browser, and off again on unmount. */
export default function HomeClient({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return initHome(ref.current);
  }, []);

  return <div ref={ref} className="vy" dangerouslySetInnerHTML={{ __html: html }} />;
}
