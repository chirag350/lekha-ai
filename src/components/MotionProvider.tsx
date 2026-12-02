"use client";
import { MotionConfig } from "motion/react";

/** Motion respects the OS setting: under reduced motion, transforms are dropped and opacity fades remain. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
