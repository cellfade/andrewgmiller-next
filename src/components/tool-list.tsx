import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import type { PortfolioTool } from "@/data/portfolio-tools";
import { cn } from "@/lib/utils";

export function ToolList({ items, className }: { items: readonly PortfolioTool[]; className?: string }) {
  return (
    <ul role="list" className={cn("grid gap-x-6 gap-y-1", className)}>
      {items.map((tool) => (
        <li key={tool.href} className="min-w-0">
          <a
            href={tool.href}
            className="port-focus group grid scroll-mt-24 min-h-[56px] grid-cols-[36px_minmax(0,1fr)_16px] items-center gap-3 rounded-lg px-1.5 py-2"
          >
            <span className="relative size-9 overflow-hidden rounded-[8px] bg-[var(--port-media)] ring-1 ring-inset ring-border">
              <Image
                src={tool.icon}
                alt=""
                fill
                sizes={tool.fillTile ? "72px" : "36px"}
                className={tool.fillTile ? "object-cover" : "object-contain"}
              />
            </span>
            <span className="min-w-0 wrap-anywhere">
              <span className="block text-sm font-semibold leading-5 underline-offset-3 group-hover:underline group-focus-visible:underline">
                {tool.name}
              </span>
              <span className="block text-xs leading-4 text-muted-foreground">{tool.detail}</span>
            </span>
            <ArrowUpRight aria-hidden="true" className="size-4 text-muted-foreground" />
          </a>
        </li>
      ))}
    </ul>
  );
}
