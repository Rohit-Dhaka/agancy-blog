"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  Briefcase,
  ChevronDown,
  House,
  Info,
  Layers,
  Lightbulb,
  Mail,
  Undo2,
} from "lucide-react";
import { navServices, navSolutions, type NavService } from "@/lib/navbar-data";
import { navImage } from "@/lib/navbar-images";
import { config } from "@/lib/config";
import { cn } from "@/lib/utils";

const linkCls = "flex items-center gap-3 rounded-lg py-2 text-[16px] text-canvas";
const iconCls = "shrink-0 ";

export default function MobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [serviceOpen, setServiceOpen] = useState(false);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [selected, setSelected] = useState<NavService | null>(null);

  const close = () => {
    setOpen(false);
    setServiceOpen(false);
    setSolutionOpen(false);
    setSelected(null);
  };

  // Lock page scroll while the menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close when the page changes
  useEffect(() => {
    close();
  }, [pathname]);

  // Close with the Escape key
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <div className="relative z-50 flex items-center">
        {/* Animated hamburger: three bars turn into an X */}
        <button
          onClick={() => (open ? close() : setOpen(true))}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center"
        >
          <span className="relative block h-6 w-6">
            <span
              className={cn(
                "absolute left-0 top-1/2 -mt-px h-0.5 w-6 rounded-full bg-canvas transition-all duration-300 ease-out",
                open ? "translate-y-0 rotate-45" : "-translate-y-2"
              )}
            />
            <span
              className={cn(
                "absolute left-0 top-1/2 -mt-px h-0.5 w-6 origin-left rounded-full bg-canvas transition-all duration-300 ease-out",
                open ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
              )}
            />
            <span
              className={cn(
                "absolute left-0 top-1/2 -mt-px h-0.5 w-6 rounded-full bg-canvas transition-all duration-300 ease-out",
                open ? "translate-y-0 -rotate-45" : "translate-y-2"
              )}
            />
          </span>
        </button>
      </div>

      {/* Menu panel: fully hidden until opened */}
      <div
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "absolute inset-x-0 top-full h-[calc(100dvh-5rem)] overflow-y-auto border-t border-canvas/10 bg-foreground p-6 transition-all duration-300 ease-out",
          open ? "visible translate-x-0 opacity-100" : "invisible translate-x-full opacity-0"
        )}
      >
        {selected ? (
          <div>
            <button onClick={() => setSelected(null)} className="flex items-center gap-2 text-canvas">
              <Undo2 size={20} />
              {selected.title}
            </button>

            <div className="grid gap-3 pt-6 md:grid-cols-3">
              {selected.capabilities.map(({ icon: Icon, title, description }) => (
                <Link key={title} href={`/services/${selected.id}`} onClick={close} className="flex items-start gap-3 rounded-md p-2">
                  <Icon size={28} className="shrink-0 text-canvas" />
                  <div>
                    <h3 className="text-base text-canvas">{title}</h3>
                    <p className="pt-1 text-sm text-canvas/60">{description}</p>
                  </div>
                </Link>
              ))}
            </div>

            {/* Image card, different image for each service */}
            <div className="relative my-10 min-h-64 overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={navImage(`service-${selected.id}`, (selected.card as { image?: string }).image)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/50 to-foreground/10" />
              <div className="relative flex min-h-64 flex-col justify-between px-5 py-4 text-canvas">
                <div className="flex items-center justify-between">
                  <Link href={`/services/${selected.id}`} onClick={close} className="inline-block rounded-full bg-canvas/20 px-3 py-1 text-xs backdrop-blur-md">
                    {selected.card.badge}
                  </Link>
                  <ArrowUpRight size={20} />
                </div>
                <div>
                  <h5 className="text-lg font-semibold">{selected.card.title}</h5>
                  <p className="pb-3 pt-1 text-sm text-canvas/80">{selected.card.description}</p>
                  <Link
                    href={`/services/${selected.id}`}
                    onClick={close}
                    className="group flex w-full items-center justify-center gap-3 rounded-xl bg-canvas py-2 text-sm font-medium text-foreground"
                  >
                    {selected.card.button}
                    <ArrowRight size={20} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <nav className="space-y-4">
              <Link href="/" onClick={close} className={linkCls}>
                <House size={20} className={iconCls} />
                Home
              </Link>

              <Link href="/about" onClick={close} className={linkCls}>
                <Info size={20} className={iconCls} />
                About
              </Link>

              {/* Services */}
              <button onClick={() => setServiceOpen(!serviceOpen)} className={cn(linkCls, "w-full")}>
                <Layers size={20} className={iconCls} />
                <span className="flex-1 text-left">Services</span>
                <ChevronDown size={20} className={cn("transition", serviceOpen && "rotate-180")} />
              </button>
              {serviceOpen && (
                <div className="ml-4 space-y-2">
                  {navServices.map((s) => {
                    const Icon = s.icon;
                    return (
                      <button key={s.id} onClick={() => setSelected(s)} className="flex items-center gap-3 rounded-lg py-2 text-sm">
                        <Icon size={20} className="text-canvas" />
                        <span className="text-canvas/70">{s.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Solutions */}
              <button onClick={() => setSolutionOpen(!solutionOpen)} className={cn(linkCls, "w-full")}>
                <Lightbulb size={20} className={iconCls} />
                <span className="flex-1 text-left">Solutions</span>
                <ChevronDown size={20} className={cn("transition", solutionOpen && "rotate-180")} />
              </button>
              {solutionOpen && (
                <div className="ml-4 mt-3 space-y-6">
                  {navSolutions.groups.map((group) => (
                    <div key={group.title}>
                      <h4 className="mb-3 text-sm font-semibold tracking-wide text-canvas">{group.title}</h4>
                      <div className="space-y-2">
                        {group.items.map(({ icon: Icon, title }) => (
                          <Link key={title} href="/solutions" onClick={close} className="flex items-center gap-3 rounded-lg py-2 text-sm text-canvas/70">
                            <Icon size={16} />
                            {title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Link href="/portfolio" onClick={close} className={linkCls}>
                <Briefcase size={20} className={iconCls} />
                Portfolio
              </Link>
              <a href={config.blogUrl} className={linkCls}>
                <BookOpen size={20} className={iconCls} />
                Blog
              </a>

              {/* Saved articles (the list is kept in this browser) */}
              <Link
                href="/saved"
                onClick={close}
                aria-current={pathname === "/saved" ? "page" : undefined}
                className={cn(linkCls, pathname === "/saved" && "text-primary")}
              >
                <Bookmark size={20} className={iconCls} />
                Saved articles
              </Link>

              <Link href="/contact" onClick={close} className={linkCls}>
                <Mail size={20} className={iconCls} />
                Contact
              </Link>
            </nav>

            <Link
              href="/contact"
              onClick={close}
              className="my-8 flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
            >
              Get Started
              <ArrowRight size={20} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}