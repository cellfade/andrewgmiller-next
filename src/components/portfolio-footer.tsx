import { AtSign, Code2, Network, Sparkle, X } from "lucide-react";

const links = [
  { label: "X", href: "https://x.com/cellmetax", icon: X },
  { label: "GitHub", href: "https://github.com/cellfade", icon: Code2 },
  { label: "Email Andrew", href: "mailto:hello@andrewgmiller.com", icon: AtSign },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/andrew-miller-288b5059/", icon: Network },
  { label: "Bento", href: "https://bento.me/cellfade", icon: Sparkle },
] as const;

export function PortfolioFooter() {
  return (
    <footer className="border-t border-border bg-background px-6 py-10">
      <div className="mx-auto flex w-full max-w-[972px] flex-col items-center">
        <div aria-hidden="true" className="mb-5 flex items-center gap-2">
          {Array.from({ length: 10 }, (_, index) => (
            <span
              key={index}
              className="size-1.5 rounded-full"
              style={{ backgroundColor: index === 5 ? "#e22b55" : index === 6 ? "#ff6485" : "#ccc7c6" }}
            />
          ))}
        </div>
        <div className="flex w-full flex-col items-center justify-between gap-3 text-[13px] leading-6 text-muted-foreground md:flex-row">
          <span>©2026 Andrew G Miller</span>
          <nav aria-label="Social and contact links" className="flex flex-wrap justify-center">
            {links.map(({ icon: Icon, href, label }) => (
              <a
                key={href}
                href={href}
                aria-label={label}
                className="inline-flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <Icon aria-hidden="true" className="size-4" />
              </a>
            ))}
          </nav>
          <span>Built with Next.js</span>
        </div>
      </div>
    </footer>
  );
}
