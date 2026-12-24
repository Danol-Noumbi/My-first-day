"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

function Word({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, [index / total, (index + 1) / total], [0.2, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{word}</motion.span>{" "}
    </>
  );
}

/** Les mots s'illuminent au fil du défilement. */
export function ScrollStory({
  text,
  title,
  subtitle,
}: {
  text: string;
  title: string;
  subtitle: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.6"] });
  const words = text.split(" ");

  return (
    <section ref={ref} className="flex min-h-[55svh] flex-col justify-center gap-4">
      <p className="sr-only">{text}</p>
      <p aria-hidden="true" className="font-serif text-3xl leading-snug">
        {reducedMotion
          ? text
          : words.map((word, index) => (
              <Word
                key={index}
                word={word}
                index={index}
                total={words.length}
                progress={scrollYProgress}
              />
            ))}
      </p>
      <div className="mt-4 text-center">
        <p className="text-xs uppercase tracking-[0.25em]">{subtitle}</p>
        <h2 className="font-serif text-4xl italic">{title}</h2>
      </div>
    </section>
  );
}