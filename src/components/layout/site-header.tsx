import Navbar from "./Navbar";
import { getActiveLogos } from "@/lib/logos";

export async function SiteHeader() {
  return <Navbar logos={await getActiveLogos()} />;
}