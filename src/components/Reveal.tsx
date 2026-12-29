import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

/**
 * SSR-safe gentle scroll reveal: renders visible by default in SSR HTML and for
 * elements already in the initial viewport, and only fades in below-the-fold
 * elements as the user scrolls to them.
 */
export function Reveal({ children, delayMs = 0, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"idle" | "hidden" | "visible">("idle");

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const node = ref.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      return;
    }

    setPhase("hidden");

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPhase("visible");
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const revealClass =
    phase === "hidden"
      ? "chofo-reveal"
      : phase === "visible"
        ? "chofo-reveal chofo-reveal-visible"
        : "";

  return (
    <div
      ref={ref}
      style={
        phase !== "idle" && delayMs > 0
          ? { transitionDelay: `${delayMs}ms` }
          : undefined
      }
      className={`${revealClass} ${className}`}
    >
      {children}
    </div>
  );
}
