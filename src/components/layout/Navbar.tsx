"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { navServices, navSolutions, type NavService } from "@/lib/navbar-data";
import { navImage } from "@/lib/navbar-images";
import { config } from "@/lib/config";
import { cn } from "@/lib/utils";
import type { ActiveLogos } from "@/lib/logos";
import Container from "@/components/ui/Container";
import MobileMenu from "./MobileMenu";
import AskAI from "./AskAI";
import Logo from "@/components/ui/Logo";

// Navbar ka background dark hai. Agar ulta dikhe to "light" kar do.
const PREFERRED_VARIANT: "light" | "dark" = "dark";
const FALLBACK_VARIANT: "light" | "dark" = PREFERRED_VARIANT === "dark" ? "light" : "dark";

/* ---------- Nav item (NavItem) ---------- */
function NavItem({ title, hasDropdown, active }: { title: string; hasDropdown?: boolean; active?: boolean }) {
  return (
    <div className={cn("flex cursor-pointer  items-center gap-1 text-sm font-medium transition hover:text-primary", active && "text-primary")}>
      <span>{title}</span>
      {hasDropdown && <ChevronDown size={16} className={cn("transition-transform duration-300", active && "rotate-180")} />}
    </div>
  );
}

/* ---------- Simple top link ---------- */
function TopLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  const pathname = usePathname();
  const active = !external && (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const cls = cn("text-sm font-medium transition hover:text-primary", active ? "text-primary" : "text-canvas");
  if (external) return <a href={href} className={cls}>{children}</a>;
  return <Link href={href} className={cls}>{children}</Link>;
}

/* ---------- Right side image card (crossfade, purane card ki jagah) ---------- */
function ImageCard({
  images,
  activeKey,
  badge,
  title,
  description,
  href,
  button,
  onNavigate,
}: {
  images: { key: string; src: string }[];
  activeKey: string;
  badge: string;
  title: string;
  description: string;
  href: string;
  button: string;
  onNavigate: () => void;
}) {
  return (
    <div className="group relative mt-6 min-h-[19rem] w-60 shrink-0 overflow-hidden rounded-2xl">
      {/* saari images stack hain, active wali fade-in hoti hai */}
      {images.map((img) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={img.key}
          src={img.src}
          alt=""
          loading="lazy"
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out",
            img.key === activeKey ? "scale-100 opacity-100" : "scale-110 opacity-0"
          )}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/50 to-foreground/10" />

      <div className="relative flex h-full min-h-[19rem] flex-col justify-between p-5 text-canvas">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-canvas/20 px-3 py-1 text-xs backdrop-blur-md">{badge}</span>
          <ArrowUpRight />
        </div>
        <div>
          <h3 className="pb-1 text-lg font-semibold">{title}</h3>
          <p className="pb-4 text-sm text-canvas/80">{description}</p>
          <Link
            href={href}
            onClick={onNavigate}
            className="flex items-center justify-center rounded-lg bg-canvas py-2 text-sm font-medium text-foreground transition hover:scale-[1.02]"
          >
            {button}
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ---------- Services mega menu ---------- */
function MegaMenu({ active, setActive, onNavigate }: { active: NavService; setActive: (s: NavService) => void; onNavigate: () => void }) {
  const images = navServices.map((s) => ({
    key: s.id,
    src: navImage(`service-${s.id}`, (s.card as { image?: string }).image),
  }));

  return (
    <div className="absolute left-0 top-full z-50 w-full border-t border-canvas/10 bg-foreground pb-6 text-canvas">
      <Container>
        <div className="flex justify-between gap-6">
          <div className="flex">
            <div className="border-r border-canvas/10 pr-6 pt-6">
              <p className="pb-4 text-xs uppercase tracking-wider text-canvas/60">Services</p>
              <div className="space-y-2">
                {navServices.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.id}
                      href={`/services/${item.id}`}
                      onClick={onNavigate}
                      onMouseEnter={() => setActive(item)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-full px-3 py-2 text-sm transition-all duration-300",
                        active.id === item.id ? "bg-primary text-primary-foreground" : "text-canvas/80 hover:bg-canvas/10"
                      )}
                    >
                      <Icon size={18} />
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="pl-6">
              <p className="pb-4 pt-6 text-xs uppercase tracking-wider text-canvas/60">Capabilities</p>
              <div className="space-y-3">
                {active.capabilities.map((c) => {
                  const Icon = c.icon;
                  return (
                    <Link
                      key={c.title}
                      href={`/services/${active.id}`}
                      onClick={onNavigate}
                      className="flex items-start gap-2 rounded-xl p-3 hover:bg-canvas/10"
                    >
                      <Icon size={18} className="mt-1 shrink-0" />
                      <div>
                        <h4 className="text-sm font-medium">{c.title}</h4>
                        <p className="pt-1 text-sm text-canvas/60">{c.description}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <ImageCard
            images={images}
            activeKey={active.id}
            badge={active.card.badge}
            title={active.card.title}
            description={active.card.description}
            href={`/services/${active.id}`}
            button={active.card.button}
            onNavigate={onNavigate}
          />
        </div>
      </Container>
    </div>
  );
}

/* ---------- Solutions dropdown ---------- */
function SolutionsDropdown({ onNavigate }: { onNavigate: () => void }) {
  const { groups, featured } = navSolutions;
  const [hovered, setHovered] = useState<string | null>(null);

  const images = [
    { key: "featured", src: navImage("solution-featured", (featured as { image?: string }).image) },
    ...groups.flatMap((g) => g.items.map((i) => ({ key: i.title, src: navImage(`solution-${i.title}`) }))),
  ];

  return (
    <div className="absolute left-0 top-full z-50 w-full border-t border-canvas/10 bg-foreground pb-6 text-canvas">
      <Container>
        <div className="flex justify-between gap-6">
          <div className="flex">
            {groups.map((group, i) => (
              <div
                key={group.title}
                className={cn("min-w-56 pt-6 pr-6", i < groups.length - 1 && "mr-6 border-r border-canvas/10")}
              >
                <h6 className="pb-2 text-xs uppercase tracking-wider text-canvas/60">{group.title}</h6>
                {group.items.map(({ icon: Icon, title }) => (
                  <Link
                    key={title}
                    href="/solutions"
                    onClick={onNavigate}
                    onMouseEnter={() => setHovered(title)}
                    onMouseLeave={() => setHovered(null)}
                    className={cn(
                      "mt-3 flex items-center gap-3 rounded-full px-4 py-2 text-sm transition",
                      hovered === title ? "bg-primary text-primary-foreground" : "text-canvas/80 hover:bg-canvas/10"
                    )}
                  >
                    <Icon size={18} />
                    <span className="whitespace-nowrap">{title}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>

          <ImageCard
            images={images}
            activeKey={hovered ?? "featured"}
            badge={hovered ?? featured.label}
            title={featured.title}
            description={featured.description}
            href={featured.link}
            button={featured.button}
            onNavigate={onNavigate}
          />
        </div>
      </Container>
    </div>
  );
}

/* ---------- Desktop menu ---------- */
function DesktopMenu() {
  const [activeMenu, setActiveMenu] = useState<"services" | "solutions" | null>(null);
  const [activeService, setActiveService] = useState<NavService>(navServices[0]);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const enter = (menu: "services" | "solutions") => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveMenu(menu);
  };
  const leave = () => {
    timeoutRef.current = setTimeout(() => setActiveMenu(null), 150);
  };
  const close = () => setActiveMenu(null);

  return (
    <div className="hidden items-center gap-6 lg:flex">      
      <TopLink href="/about">About</TopLink>

      <div onMouseEnter={() => enter("services")} onMouseLeave={leave}>
        <Link href="/services" onClick={close}>
          <NavItem title="Services" hasDropdown active={activeMenu === "services"} />
        </Link>
        {activeMenu === "services" && <MegaMenu active={activeService} setActive={setActiveService} onNavigate={close} />}
      </div>

      <div onMouseEnter={() => enter("solutions")} onMouseLeave={leave}>
        <Link href="/solutions" onClick={close}>
          <NavItem title="Solutions" hasDropdown active={activeMenu === "solutions"} />
        </Link>
        {activeMenu === "solutions" && <SolutionsDropdown onNavigate={close} />}
      </div>

      <TopLink href="/portfolio">Portfolio</TopLink>
      <TopLink href={config.blogUrl} external>Blog</TopLink>
      <TopLink href="/contact">Contact</TopLink>
    </div>
  );
}

function Brand({ logos }: { logos: ActiveLogos | null }) {
  const logo = logos?.[PREFERRED_VARIANT] ?? logos?.[FALLBACK_VARIANT] ?? null;
  const icon =
    (PREFERRED_VARIANT === "dark" ? logos?.iconDark ?? logos?.iconLight : logos?.iconLight ?? logos?.iconDark) ?? null;
  const mobileLogo = icon ?? logo;

  return (
    <>
      {/* Desktop: logo */}
      <Link href="/" aria-label="Home" className="hidden shrink-0 items-center lg:flex">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo.url} alt={logo.alt || "Logo"} className="h-10 w-auto max-w-48 object-contain" />
        ) : (
          <Logo />
        )}
      </Link>

      {/* Mobile: icon (na ho to logo) */}
      <Link href="/" aria-label="Home" className="flex shrink-0 items-center lg:hidden">
        {mobileLogo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mobileLogo.url} alt={mobileLogo.alt || "Logo"} className="h-9 w-9 rounded-md object-contain" />
        ) : (
          <Logo />
        )}
      </Link>
    </>
  );
}
/* ---------- Navbar ---------- */
export default function Navbar({ logos }: { logos: ActiveLogos | null }) {
  return (
    <header className="sticky top-0 z-40 bg-foreground text-canvas">
      <Container className="flex h-20  items-center justify-between">
        <Brand logos={logos} />

        <DesktopMenu />

        <div className="flex items-center gap-4">
          <div>
            <AskAI />
          </div>
          <Link
            href="/contact"
            className="hidden items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 lg:flex"
          >
            Get a Quote
            <ArrowRight size={20} />
          </Link>
          <MobileMenu />
        </div>
      </Container>
    </header>
  );
}



// "use client";
// import { useRef, useState } from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
// import { navServices, navSolutions, type NavService } from "@/lib/navbar-data";
// import { site } from "@/lib/site";
// import { config } from "@/lib/config";
// import { cn } from "@/lib/utils";
// import Container from "@/components/ui/Container";
// import MobileMenu from "./MobileMenu";
// import Logo from "@/components/ui/Logo";

// /* ---------- Nav item (NavItem) ---------- */
// function NavItem({ title, hasDropdown, active }: { title: string; hasDropdown?: boolean; active?: boolean }) {
//   return (
//     <div className={cn("flex cursor-pointer items-center gap-1 text-sm font-medium transition hover:text-primary", active && "text-primary")}>
//       <span>{title}</span>
//       {hasDropdown && <ChevronDown size={16} className={cn("transition-transform duration-300", active && "rotate-180")} />}
//     </div>
//   );
// }

// /* ---------- Simple top link ---------- */
// function TopLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
//   const pathname = usePathname();
//   const active = !external && (href === "/" ? pathname === "/" : pathname.startsWith(href));
//   const cls = cn("text-sm font-medium transition hover:text-primary", active ? "text-primary" : "text-canvas");
//   if (external) return <a href={href} className={cls}>{children}</a>;
//   return <Link href={href} className={cls}>{children}</Link>;
// }

// /* ---------- Services mega menu ---------- */
// function MegaMenu({ active, setActive, onNavigate }: { active: NavService; setActive: (s: NavService) => void; onNavigate: () => void }) {
//   return (
//     <div className="absolute left-0 top-full z-50 w-full border-t border-canvas/10 bg-foreground pb-6 text-canvas">
//       <Container>
//         <div className="flex justify-between gap-6">
//           <div className="flex">
//             <div className="border-r border-canvas/10 pr-6 pt-6">
//               <p className="pb-4 text-xs uppercase tracking-wider text-canvas/60">Services</p>
//               <div className="space-y-2">
//                 {navServices.map((item) => {
//                   const Icon = item.icon;
//                   return (
//                     <Link
//                       key={item.id}
//                       href={`/services/${item.id}`}
//                       onClick={onNavigate}
//                       onMouseEnter={() => setActive(item)}
//                       className={cn(
//                         "flex w-full items-center gap-3 rounded-full px-3 py-2 text-sm transition-all duration-300",
//                         active.id === item.id ? "bg-primary text-primary-foreground" : "text-canvas/80 hover:bg-canvas/10"
//                       )}
//                     >
//                       <Icon size={18} />
//                       {item.title}
//                     </Link>
//                   );
//                 })}
//               </div>
//             </div>

//             <div className="pl-6">
//               <p className="pb-4 pt-6 text-xs uppercase tracking-wider text-canvas/60">Capabilities</p>
//               <div className="space-y-3">
//                 {active.capabilities.map((c) => {
//                   const Icon = c.icon;
//                   return (
//                     <Link
//                       key={c.title}
//                       href={`/services/${active.id}`}
//                       onClick={onNavigate}
//                       className="flex items-start gap-2 rounded-xl p-3 hover:bg-canvas/10"
//                     >
//                       <Icon size={18} className="mt-1 shrink-0" />
//                       <div>
//                         <h4 className="text-sm font-medium">{c.title}</h4>
//                         <p className="pt-1 text-sm text-canvas/60">{c.description}</p>
//                       </div>
//                     </Link>
//                   );
//                 })}
//               </div>
//             </div>
//           </div>

//           <div className="mt-6 flex w-60 shrink-0 flex-col justify-between rounded-2xl bg-gradient-to-br from-primary to-primary/50 p-6 text-primary-foreground">
//             <div className="flex items-center justify-between">
//               <span className="rounded-full bg-canvas/20 px-3 py-1 text-xs">{active.card.badge}</span>
//               <ArrowUpRight />
//             </div>
//             <div className="pt-16">
//               <h3 className="pb-1 text-lg font-semibold">{active.card.title}</h3>
//               <p className="pb-4 text-sm text-primary-foreground/80">{active.card.description}</p>
//               <Link
//                 href={`/services/${active.id}`}
//                 onClick={onNavigate}
//                 className="flex items-center justify-center rounded-lg bg-canvas py-2 text-sm font-medium text-foreground"
//               >
//                 {active.card.button}
//               </Link>
//             </div>
//           </div>
//         </div>
//       </Container>
//     </div>
//   );
// }

// /* ---------- Solutions dropdown ---------- */
// function SolutionsDropdown({ onNavigate }: { onNavigate: () => void }) {
//   const { groups, featured } = navSolutions;
//   return (
//     <div className="absolute left-0 top-full z-50 w-full border-t border-canvas/10 bg-foreground pb-6 text-canvas">
//       <Container>
//         <div className="flex justify-between gap-6">
//           <div className="flex">
//             {groups.map((group, i) => (
//               <div
//                 key={group.title}
//                 className={cn("min-w-56 pt-6 pr-6", i < groups.length - 1 && "mr-6 border-r border-canvas/10")}
//               >
//                 <h6 className="pb-2 text-xs uppercase tracking-wider text-canvas/60">{group.title}</h6>
//                 {group.items.map(({ icon: Icon, title }) => (
//                   <Link
//                     key={title}
//                     href="/solutions"
//                     onClick={onNavigate}
//                     className="mt-3 flex items-center gap-3 rounded-full px-4 py-2 text-sm text-canvas/80 transition hover:bg-canvas/10"
//                   >
//                     <Icon size={18} />
//                     <span className="whitespace-nowrap">{title}</span>
//                   </Link>
//                 ))}
//               </div>
//             ))}
//           </div>

//           <div className="mt-6 flex w-60 shrink-0 flex-col justify-between rounded-2xl bg-gradient-to-br from-primary to-primary/50 p-5 text-primary-foreground">
//             <div className="flex items-center justify-between">
//               <span className="rounded-full bg-canvas/20 px-3 py-1 text-xs">{featured.label}</span>
//               <ArrowUpRight />
//             </div>
//             <div className="pt-16">
//               <h3 className="text-lg font-semibold">{featured.title}</h3>
//               <p className="pb-3 pt-1 text-sm text-primary-foreground/80">{featured.description}</p>
//               <Link
//                 href={featured.link}
//                 onClick={onNavigate}
//                 className="flex items-center justify-center rounded-lg bg-canvas py-2 text-sm font-medium text-foreground transition hover:scale-[1.02]"
//               >
//                 {featured.button}
//               </Link>
//             </div>
//           </div>
//         </div>
//       </Container>
//     </div>
//   );
// }

// /* ---------- Desktop menu ---------- */
// function DesktopMenu() {
//   const [activeMenu, setActiveMenu] = useState<"services" | "solutions" | null>(null);
//   const [activeService, setActiveService] = useState<NavService>(navServices[0]);
//   const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

//   const enter = (menu: "services" | "solutions") => {
//     if (timeoutRef.current) clearTimeout(timeoutRef.current);
//     setActiveMenu(menu);
//   };
//   const leave = () => {
//     timeoutRef.current = setTimeout(() => setActiveMenu(null), 150);
//   };
//   const close = () => setActiveMenu(null);

//   return (
//     <div className="hidden items-center gap-6 lg:flex">
//       <TopLink href="/">Home</TopLink>
//       <TopLink href="/about">About</TopLink>

//       <div onMouseEnter={() => enter("services")} onMouseLeave={leave}>
//         <Link href="/services" onClick={close}>
//           <NavItem title="Services" hasDropdown active={activeMenu === "services"} />
//         </Link>
//         {activeMenu === "services" && <MegaMenu active={activeService} setActive={setActiveService} onNavigate={close} />}
//       </div>

//       <div onMouseEnter={() => enter("solutions")} onMouseLeave={leave}>
//         <Link href="/solutions" onClick={close}>
//           <NavItem title="Solutions" hasDropdown active={activeMenu === "solutions"} />
//         </Link>
//         {activeMenu === "solutions" && <SolutionsDropdown onNavigate={close} />}
//       </div>

//       <TopLink href="/portfolio">Portfolio</TopLink>
//       <TopLink href={config.blogUrl} external>Blog</TopLink>
//       <TopLink href="/contact">Contact</TopLink>
//     </div>
//   );
// }

// /* ---------- Navbar ---------- */
// export default function Navbar() {
//   return (
//     <header className="sticky top-0 z-40 bg-foreground text-canvas">
//       <Container className="flex h-20 items-center justify-between">
//         <Logo />

//         <DesktopMenu />

//         <div className="flex items-center gap-4">
//           <Link
//             href="/contact"
//             className="hidden items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 lg:flex"
//           >
//             Get a Quote
//             <ArrowRight size={20} />
//           </Link>
//           <MobileMenu />
//         </div>
//       </Container>
//     </header>
//   );
// }
