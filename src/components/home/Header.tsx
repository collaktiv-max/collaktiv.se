import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Container";
import { PORTAL_URL } from "@/lib/config";
import { MenuButton, type MenuLink } from "./MenuButton";

const links: MenuLink[] = [
  { href: "/om-oss", label: "Om oss" },
  { href: "/kontakt", label: "Kontakta oss" },
  PORTAL_URL
    ? { href: PORTAL_URL, label: "För företag", external: true }
    : { href: "/kontakt", label: "För företag" },
  { href: "/integritetspolicy", label: "Integritetspolicy" },
];

export function Header() {
  return (
    <header className="relative z-40 border-b border-[var(--color-brand-border)] bg-white">
      <Container className="flex h-16 items-center justify-between sm:h-20">
        <Link href="/" aria-label="Collaktiv – startsida">
          <Logo />
        </Link>
        <MenuButton links={links} />
      </Container>
    </header>
  );
}
