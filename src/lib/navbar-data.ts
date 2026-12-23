import {
  Palette, Globe, Laptop, Rocket, Wrench, Building2, Briefcase, Store, Landmark,
  Target, LayoutDashboard, FileText, Users, Database, Cloud, ShieldCheck, Bug,
  Search, PenTool, Settings, ShoppingCart, User, TrendingUp, ShoppingBag, Workflow,
  type LucideIcon,
} from "lucide-react";

export type Capability = { icon: LucideIcon; title: string; description: string };

export type NavService = {
  id: string;
  title: string;
  icon: LucideIcon;
  card: { badge: string; title: string; description: string; button: string };
  capabilities: Capability[];
};

export type SolutionItem = { icon: LucideIcon; title: string; link: string };

export const navServices: NavService[] = [
  {
    id: "ui-ux",
    title: "UI/UX Design",
    icon: Palette,
    card: {
      badge: "Design",
      title: "UI/UX Design",
      description: "Design experiences users love with modern interfaces.",
      button: "Explore Design",
    },
    capabilities: [
      { icon: Search, title: "User Research", description: "Understand your users before building products." },
      { icon: PenTool, title: "Wireframing", description: "Interactive wireframes and prototypes." },
      { icon: Palette, title: "Website Design", description: "Modern responsive UI design." },
    ],
  },
  {
    id: "website-development",
    title: "Website Development",
    icon: Globe,
    card: {
      badge: "Development",
      title: "Website Development",
      description: "Professional business websites built for growth.",
      button: "Explore Websites",
    },
    capabilities: [
      { icon: Building2, title: "Business Websites", description: "Modern company websites." },
      { icon: FileText, title: "Landing Pages", description: "High converting landing pages." },
      { icon: Store, title: "Corporate Websites", description: "Scalable business websites." },
    ],
  },
  {
    id: "web-app",
    title: "Web App Development",
    icon: Laptop,
    card: {
      badge: "Applications",
      title: "Web Applications",
      description: "Powerful custom web applications.",
      button: "Explore Apps",
    },
    capabilities: [
      { icon: LayoutDashboard, title: "Admin Dashboards", description: "Analytics and management dashboards." },
      { icon: Users, title: "Custom Applications", description: "Tailor-made business software." },
      { icon: Database, title: "CRM Systems", description: "Customer relationship management." },
    ],
  },
  {
    id: "hosting",
    title: "Hosting & Deployment",
    icon: Rocket,
    card: {
      badge: "Infrastructure",
      title: "Hosting & Deployment",
      description: "Launch websites securely worldwide.",
      button: "Launch Project",
    },
    capabilities: [
      { icon: Globe, title: "Domain Setup", description: "Configure domains." },
      { icon: Cloud, title: "Cloud Deployment", description: "Deploy to cloud providers." },
      { icon: ShieldCheck, title: "SSL Security", description: "Secure every website." },
    ],
  },
  {
    id: "maintenance",
    title: "Maintenance & Support",
    icon: Wrench,
    card: {
      badge: "Support",
      title: "Maintenance",
      description: "Keep your website running smoothly.",
      button: "Get Support",
    },
    capabilities: [
      { icon: Wrench, title: "Website Maintenance", description: "Continuous maintenance." },
      { icon: Bug, title: "Bug Fixes", description: "Quick issue resolution." },
      { icon: ShieldCheck, title: "Performance", description: "Improve speed and uptime." },
    ],
  },
];

export const navSolutions = {
  groups: [
    {
      title: "Client Solutions",
      items: [
        { icon: Rocket, title: "Startups", link: "/solutions/startups" },
        { icon: Store, title: "Small Business", link: "/solutions/small-business" },
        { icon: Landmark, title: "Enterprise", link: "/solutions/enterprise" },
        { icon: Briefcase, title: "Agencies", link: "/solutions/agencies" },
        { icon: Settings, title: "Custom Solutions", link: "/solutions/custom" },
      ],
    },
    {
      title: "Website Solutions",
      items: [
        { icon: Globe, title: "Business Websites", link: "/services/business-website" },
        { icon: ShoppingCart, title: "E-commerce Stores", link: "/services/ecommerce" },
        { icon: FileText, title: "Landing Pages", link: "/services/landing-page" },
        { icon: Laptop, title: "Web Applications", link: "/services/web-app" },
        { icon: User, title: "Portfolio Websites", link: "/services/portfolio" },
      ],
    },
    {
      title: "Business Goals",
      items: [
        { icon: Rocket, title: "Launch Your Business", link: "/goal/launch" },
        { icon: TrendingUp, title: "Grow Your Brand", link: "/goal/grow" },
        { icon: Target, title: "Generate More Leads", link: "/goal/leads" },
        { icon: ShoppingBag, title: "Sell Online", link: "/goal/sell" },
        { icon: Workflow, title: "Automate Operations", link: "/goal/automate" },
      ],
    },
  ] as { title: string; items: SolutionItem[] }[],
  featured: {
    label: "Featured Solution",
    title: "Digital Solutions",
    description: "Modern solutions for ambitious businesses.",
    link: "/solutions",
    button: "Explore Solutions",
  },
};
