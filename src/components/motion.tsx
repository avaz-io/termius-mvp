"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useEffect, useRef } from "react";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Fades content in (and up a little) the first time it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.6, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Counts from 0 up to `to` once it scrolls into view. The server HTML already
 * holds the final number, and screen readers only get the final number.
 */
export function CountUp({ to, duration = 1.6 }: { to: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduceMotion = useReducedMotion();
  const value = useMotionValue(to);
  const text = useTransform(value, (v) => Math.round(v).toString());

  useEffect(() => {
    if (reduceMotion) {
      value.set(to);
      return;
    }
    if (!inView) {
      value.set(0); // off screen: wait at 0 for the count-up
      return;
    }
    const controls = animate(value, to, { duration, ease: EASE_OUT });
    return () => controls.stop();
  }, [inView, reduceMotion, to, duration, value]);

  return (
    <>
      <motion.span ref={ref} aria-hidden="true" className="tabular-nums">
        {text}
      </motion.span>
      <span className="sr-only">{to}</span>
    </>
  );
}

/** A bar that fills to `percent` when it scrolls into view. */
export function FillBar({ percent, className }: { percent: number; className?: string }) {
  return (
    <div className={className}>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full origin-left rounded-full bg-orange"
          style={{ width: `${percent}%` }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.1 }}
        />
      </div>
    </div>
  );
}
