"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/utils";

const variants = {
  enter: (direction: number) => ({ y: direction > 0 ? "55%" : "-55%", opacity: 0 }),
  center: { y: "0%", opacity: 1 },
  exit: (direction: number) => ({ y: direction > 0 ? "-55%" : "55%", opacity: 0 }),
};

/**
 * Shows a value and slides the new one in when it changes: up when it grows,
 * down when it shrinks. Instant for people who prefer reduced motion.
 */
export function AnimatedValue({
  value,
  display,
  className,
}: {
  /** Drives the animation and its direction */
  value: number;
  /** What to render; defaults to the number */
  display?: React.ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [previous, setPrevious] = useState(value);
  const [direction, setDirection] = useState(1);
  if (value !== previous) {
    setDirection(value > previous ? 1 : -1);
    setPrevious(value);
  }

  return (
    <span className={cn("relative inline-grid overflow-hidden align-bottom", className)}>
      <AnimatePresence initial={false} mode="popLayout" custom={direction}>
        <motion.span
          key={value}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="col-start-1 row-start-1 tabular-nums"
        >
          {display ?? value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
