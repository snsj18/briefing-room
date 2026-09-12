"use client";

import { useEffect, useState } from "react";

export function SidebarAsideSkeleton() {
  return (
    <>
      <div className="border-b border-zinc-800/80 px-4 py-5" aria-hidden>
        <div className="mb-4 h-8 w-40 animate-pulse rounded-md bg-zinc-900" />
        <div className="space-y-2">
          <div className="h-10 animate-pulse rounded-lg bg-zinc-900" />
          <div className="h-10 animate-pulse rounded-lg bg-zinc-900" />
        </div>
      </div>
      <div className="flex-1" aria-hidden />
      <div className="border-t border-zinc-800/80 px-4 py-3" aria-hidden>
        <div className="h-[52px] animate-pulse rounded-lg bg-zinc-900/80" />
      </div>
    </>
  );
}

/**
 * Left nav chrome. Uses a div (not aside) so SSR HTML matches the first
 * client paint — browsers sometimes rewrite hidden <aside> tags.
 * Children mount after hydration to avoid pathname/auth mismatches.
 */
export default function ClientSidebarFrame({
  children,
  className = "hidden h-full min-h-0 w-[20%] min-w-[220px] max-w-[280px] shrink-0 lg:flex",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      role="complementary"
      className={`flex-col border-r border-zinc-800/80 bg-zinc-950 ${className}`}
    >
      {mounted ? children : <SidebarAsideSkeleton />}
    </div>
  );
}
