"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { LockKeyhole, Menu, X } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { LanguageToggle } from "@/components/language-toggle";
import { LogoMark, Wordmark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import type { TKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const MAIN_LINKS: { href: string; labelKey: TKey; match?: string }[] = [
  { href: "/centres", labelKey: "nav.centres", match: "/centres" },
  { href: "/#how-it-works", labelKey: "nav.howItWorks" },
];

type NavItemProps = {
  href: string;
  /** Path prefix that marks this link as the current page. */
  match?: string;
  className?: string;
  activeClassName?: string;
  onNavigate?: () => void;
  children: React.ReactNode;
};

function NavItem({
  href,
  className,
  activeClassName,
  onNavigate,
  children,
  active,
}: NavItemProps & { active: boolean }) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(className, active && activeClassName)}
    >
      {children}
    </Link>
  );
}

function NavItemWithPath(props: NavItemProps) {
  const pathname = usePathname();
  const active =
    !!props.match && (pathname === props.match || pathname.startsWith(`${props.match}/`));
  return <NavItem {...props} active={active} />;
}

// usePathname can suspend on routes with dynamic params (Cache Components),
// so the link renders without highlighting until the path is known.
function NavLink(props: NavItemProps) {
  return (
    <Suspense fallback={<NavItem {...props} active={false} />}>
      <NavItemWithPath {...props} />
    </Suspense>
  );
}

const desktopLink =
  "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-heading";
const desktopActive = "bg-accent text-heading";
const mobileLink =
  "rounded-xl px-3 py-3 text-base font-semibold text-ink transition-colors hover:bg-accent";
const mobileActive = "bg-accent text-heading";

// "Has the page scrolled?" as an external store: re-renders only when the answer changes.
function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}
const getScrolled = () => window.scrollY > 4;
const getScrolledOnServer = () => false;

export function SiteHeader() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const scrolled = useSyncExternalStore(subscribeToScroll, getScrolled, getScrolledOnServer);
  // Transparent at the top of the page, frosted glass once content slides under it.
  const solid = scrolled || open;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-200",
        solid
          ? "border-border/70 bg-background/80 shadow-[0_10px_30px_-20px_rgb(0_0_0/0.35)] backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-background/65"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="page-container flex h-16 items-center gap-8">
        <Link
          href="/"
          onClick={close}
          aria-label={t("nav.home")}
          className="flex items-center gap-2.5 rounded-lg"
        >
          <LogoMark />
          <Wordmark />
        </Link>

        <nav aria-label={t("nav.main")} className="hidden items-center gap-1 md:flex">
          {MAIN_LINKS.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              match={link.match}
              className={desktopLink}
              activeClassName={desktopActive}
            >
              {t(link.labelKey)}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
          <NavLink
            href="/admin"
            match="/admin"
            className="hidden items-center gap-1.5 rounded-md px-1 text-xs font-medium text-muted-foreground transition-colors hover:text-heading md:mr-1 md:inline-flex"
            activeClassName="text-heading"
          >
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            {t("nav.admin")}
          </NavLink>
          <LanguageToggle />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        aria-label={t("nav.main")}
        hidden={!open}
        className="border-t border-border/70 md:hidden"
      >
        <div className="page-container flex flex-col gap-1 py-3">
          {MAIN_LINKS.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              match={link.match}
              onNavigate={close}
              className={mobileLink}
              activeClassName={mobileActive}
            >
              {t(link.labelKey)}
            </NavLink>
          ))}
          <NavLink
            href="/admin"
            match="/admin"
            onNavigate={close}
            className="mt-1 inline-flex items-center gap-1.5 self-start rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-heading"
            activeClassName="text-heading"
          >
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            {t("nav.admin")}
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
