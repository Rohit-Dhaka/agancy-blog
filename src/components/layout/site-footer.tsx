import Link from "next/link";
import {  Mail, Phone } from "lucide-react";
import {
  Facebook,
  Instagram,
  LinkedinIcon,
  Logo,
  Reddit,
  XTwitter,
  YouTube,
} from "@/assets/icons/icons";
import LogoName from "@/assets/images/LogoName.svg";
import Container from "@/components/ui/Container";
import { getActiveLogos } from "@/lib/logos";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "";

const socials = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/atmo-code/?viewAsMember=true",
    Icon: LinkedinIcon,
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61591380101361",
    Icon: Facebook,
  },
  { name: "X", href: "https://x.com/atmocode", Icon: XTwitter },
  {
    name: "Reddit",
    href: "https://www.reddit.com/user/atmocode/",
    Icon: Reddit,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/atmocode.io/",
    Icon: Instagram,
  },
  { name: "YouTube", href: "https://www.youtube.com/@atmocode", Icon: YouTube },
];

type FooterLink = { label: string; href: string };

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", href: `${SITE}/` },
      { label: "About", href: `${SITE}/about` },
      { label: "Portfolio", href: `${SITE}/portfolio` },
      { label: "Solutions", href: `${SITE}/solutions` },
      { label: "Blog", href: "/" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "UI/UX Design", href: `${SITE}/services/ui-ux` },
      { label: "Development", href: `${SITE}/services/website-development` },
      { label: "Maintenance", href: `${SITE}/services/maintenance` },
      { label: "Web Apps", href: `${SITE}/services/web-app` },
      { label: "Hosting", href: `${SITE}/services/hosting` },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQ", href: `${SITE}/faq` },
      { label: "Contact Us", href: `${SITE}/contact-us` },
    ],
  },
];

const legal: FooterLink[] = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms-conditions" },
];

const linkCls = [
  "group relative inline-block pb-1 text-sm opacity-70 transition-opacity duration-300 hover:opacity-100 active:opacity-100",
  "after:absolute after:bottom-0 after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-primary after:transition-transform after:duration-500",
  "hover:after:origin-left hover:after:scale-x-100 active:after:origin-left active:after:scale-x-100",
].join(" ");

function FooterNavLink({ label, href }: FooterLink) {
  return (
    <a href={href} className={linkCls}>
      {label}
      <span className="absolute -right-2 -bottom-[2px] h-[5px] w-[5px] scale-0 rounded-full bg-primary transition-transform duration-300 group-hover:scale-100 group-hover:delay-300 group-active:scale-100" />
    </a>
  );
}

function Column({
  title,
  links,
  className = "",
}: {
  title: string;
  links: FooterLink[];
  className?: string;
}) {
  return (
    <nav aria-label={title} className={className}>
      <h3 className="pb-4 text-sm font-bold tracking-wide">{title}</h3>
      <ul className="flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.label}>
            <FooterNavLink {...link} />
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function SiteFooter() {
  const logos = await getActiveLogos();
  const logo = logos?.dark ?? logos?.light;

  return (
    <footer className="bg-(--neutral-900) text-(--neutral-0)">
      <Container className="pt-8 sm:pt-10">
        <div className="rounded-2xl bg-gradient-to-b from-transparent sm:to-(--neutral-0) sm:p-px">
          <div className="rounded-2xl bg-(--neutral-900) pt-8 sm:px-8 sm:pt-12 lg:px-[50px] lg:pt-[80px]">
            <div className="grid gap-12 pb-10 lg:grid-cols-[1fr_1.4fr] lg:gap-24 lg:pb-[60px]">
              {/* Left side */}
              <div>
                <Link href="/" aria-label="Home" className="inline-block">
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={logo.url}
                      alt={logo.alt || "Atmo Code"}
                      className="h-10 w-auto max-w-48 object-contain"
                    />
                  ) : (
                    <Logo />
                  )}
                </Link>
                <p className="max-w-sm pt-3 text-sm opacity-70">
                  We design and develop modern websites, web applications, and
                  digital solutions for growing businesses.
                </p>

                <div className="space-y-2 pt-5 text-sm opacity-70">
                  <a
                    href="mailto:info@atmocode.com"
                    className="flex items-center gap-3"
                  >
                    <Mail size={16} /> info@atmocode.com
                  </a>
                  <a
                    href="tel:+911234567890"
                    className="flex items-center gap-3"
                  >
                    <Phone size={16} /> +91 1234567890
                  </a>
                </div>

                <div className="flex flex-wrap gap-4 pt-6">
                  {socials.map(({ name, href, Icon }) => (
                    <a
                      key={name}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={name}
                      className="duration-300 hover:-translate-y-1 hover:scale-110"
                    >
                      <Icon />
                    </a>
                  ))}
                </div>
              </div>

              {/* Three columns */}
              <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
                {columns.map((column) => (
                  <Column key={column.title} {...column} />
                ))}
                <Column title="Legal" links={legal} className="sm:hidden" />
              </div>
            </div>

            <div className="h-px w-full bg-gradient-to-r from-transparent via-(--neutral-0) to-transparent" />

            <div className="flex flex-col items-center gap-3 py-5 text-center text-sm md:flex-row md:justify-between md:text-left">
              <p>
                © {new Date().getFullYear()} Atmo Code. All rights reserved.
              </p>
              <div className="hidden gap-5 sm:flex">
                {legal.map((link) => (
                  <FooterNavLink key={link.label} {...link} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LogoName.src} alt="Atmo Code" className="h-auto w-full" />
      </Container>
    </footer>
  );
}
