import LogoName from "@/assets/images/LogoName.svg";
import { cn } from "@/lib/utils";

export default function Logo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={LogoName.src} alt="Atmo Code" className={cn("h-8 w-auto", className)} />
  );
}
