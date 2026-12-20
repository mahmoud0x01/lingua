import { INTRO_TEMPO } from "@/components/reactbits/introClock";
import { useLayoutEffect, useRef, type CSSProperties, type ReactElement, type ReactNode } from "react";

type IntroRiseProps = {
  children: ReactNode;
  className?: string;
  /** seconds before this block starts rising, in base (tempo-1) seconds */
  delay?: number;
  /** travel distance in px, default 16 */
  distance?: number;
  /** seconds, default 0.34, in base (tempo-1) seconds */
  duration?: number;
  /** play the intro; when false the block is rendered settled */
  play?: boolean;
};

/**
 * The CSS counterpart to AnimatedContent's mount trigger: cards rise and fade
 * on the document timeline, sharing the type-on clock, so a 1000-glyph intro
 * never has to tick a JS animation for each block alongside it.
 *
 * `delay`/`duration` are authored in base seconds and scaled by INTRO_TEMPO
 * here, so a block stays locked to the glyphs that belong to it at any tempo.
 */
export default function IntroRise({
  children,
  className = "",
  delay = 0,
  distance = 16,
  duration = 0.34,
  play = true,
}: IntroRiseProps): ReactElement {
  const ref = useRef<HTMLDivElement | null>(null);
  const realDelay = delay * INTRO_TEMPO;
  const realDuration = duration * INTRO_TEMPO;

  // Drop the animation the frame after it lands. A backwards fill releases its
  // layer when the animation ends, but a finished animation object still sits
  // on the node; removing it gives the page back a clean style.
  useLayoutEffect(() => {
    if (!play) return undefined;
    const node = ref.current;
    if (!node) return undefined;
    const timer = window.setTimeout(() => {
      node.style.animationName = "none";
      node.style.animationDelay = "";
      node.classList.remove("intro-rise");
    }, (delay + duration) * INTRO_TEMPO * 1000 + 24);
    return () => window.clearTimeout(timer);
  }, [play, delay, duration]);

  if (!play) return <div className={className}>{children}</div>;

  return (
    <div
      ref={ref}
      className={["intro-rise", className].filter(Boolean).join(" ")}
      style={
        {
          "--intro-rise": `${distance}px`,
          "--intro-duration": `${realDuration.toFixed(3)}s`,
          animationDelay: `${realDelay.toFixed(3)}s`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
