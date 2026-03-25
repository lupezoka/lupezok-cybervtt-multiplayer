import { useEffect, useRef } from "react";

/**
 * Random screen micro-glitch — adaptado de js.txt (planilha original).
 * A cada `intervalMs`, há `probability` de chance de aplicar um translate
 * aleatório no container, resetando após 50ms.
 */
export function useScreenGlitch(probability = 0.04, intervalMs = 500) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setInterval(() => {
      if (Math.random() < probability && ref.current) {
        const x = Math.random() * 4 - 2;
        const y = Math.random() * 4 - 2;
        ref.current.style.transform = `translate(${x}px, ${y}px)`;
        setTimeout(() => {
          if (ref.current) {
            ref.current.style.transform = "translate(0, 0)";
          }
        }, 50);
      }
    }, intervalMs);
    return () => clearInterval(id);
  }, [probability, intervalMs]);

  return ref;
}
