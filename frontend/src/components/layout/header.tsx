import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, ArrowUpLeft } from "lucide-react";
import { buttonVariants, RouteLink } from "@/components/ui";
import { NAV_ITEMS } from "@/constants/site";
import { ROUTES } from "@/router/routes";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { Logo } from "./logo";

const linkClass =
  "relative whitespace-nowrap rounded-lg px-2.5 py-2 font-heading text-sm font-semibold text-white/75 transition-colors after:absolute after:bottom-1 after:right-2.5 after:h-0.5 after:w-0 after:rounded-full after:bg-brand after:transition-all after:duration-300 hover:bg-white/8 hover:text-brand hover:after:w-[calc(100%-1.25rem)]";

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname, hash } = useLocation();

  const isActive = (href: string) => {
    if (href.startsWith("/#")) {
      const sectionRoute = "/" + href.slice(2);
      return (pathname === "/" && hash === href.slice(1)) || pathname === sectionRoute;
    }
    return pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
  };

  useEffect(() => {
    setOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 12);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={cn("sticky top-0 z-50 border-b text-navy-foreground backdrop-blur-xl transition-[background-color,box-shadow,border-color] duration-300", scrolled ? "border-white/15 bg-navy shadow-xl shadow-black/15" : "border-white/10 bg-navy/95 shadow-lg shadow-navy/10")}>
      <Container className={cn("flex items-center justify-between gap-3 transition-[height] duration-300 md:gap-5", scrolled ? "h-16 md:h-[72px]" : "h-[72px] md:h-20")}>
        <Logo className="shrink-0 text-white" />

        <nav aria-label="التنقل الرئيسي" className="hidden min-w-0 flex-1 justify-center lg:flex">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.label}>
                  <RouteLink
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      linkClass,
                      active && "bg-brand/12 text-brand after:w-[calc(100%-1.25rem)]",
                    )}
                  >
                    {item.label}
                  </RouteLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <RouteLink
          href={ROUTES.contact}
          className={cn(
            buttonVariants({ variant: "light", size: "lg" }),
            "hidden shrink-0 items-center gap-2 lg:inline-flex",
          )}
        >
          ابدأ مشروعك
          <ArrowUpLeft className="size-4" />
        </RouteLink>

        <button
          type="button"
          aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-brand/60 hover:text-brand lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </Container>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-white/10 bg-navy lg:hidden"
          >
            <Container className="py-3">
              <nav aria-label="التنقل على الهاتف">
                <ul className="grid grid-cols-2 gap-2">
                  {NAV_ITEMS.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <li key={item.label}>
                        <RouteLink
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "block rounded-control border px-4 py-2.5 font-heading text-sm font-semibold transition",
                            active
                              ? "border-brand/55 bg-brand/12 text-brand"
                              : "border-white/10 bg-white/[0.035] text-white/85 hover:border-brand/50 hover:text-brand",
                          )}
                        >
                          {item.label}
                        </RouteLink>
                      </li>
                    );
                  })}
                </ul>
              </nav>
              <RouteLink
                href={ROUTES.contact}
                onClick={() => setOpen(false)}
                className={cn(
                  buttonVariants({ variant: "primary", size: "lg" }),
                  "mt-3 flex w-full items-center justify-center gap-2",
                )}
              >
                ابدأ مشروعك
                <ArrowUpLeft className="size-4" />
              </RouteLink>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export { Header };
