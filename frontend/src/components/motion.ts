export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const nextFrame = () => Promise.race([new Promise<void>((r) => requestAnimationFrame(() => r())), wait(80)]);

export const prefersLessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** El sobre colgado en el árbol que corresponde a una carta. */
export function hangingEnvelope(id: string): Element | null {
  return document.querySelector(`[data-letter="${id}"] .envelope`);
}

/** Mueve un elemento entre su lugar y el de otro, como si fueran el mismo objeto. */
export async function fly(
  element: HTMLElement,
  place: DOMRect,
  { direction, duration, lift = 0 }: { direction: "from" | "to"; duration: number; lift?: number },
): Promise<void> {
  const own = element.getBoundingClientRect();
  if (!own.width || !place.width) return;
  const dx = place.left + place.width / 2 - (own.left + own.width / 2);
  const dy = place.top + place.height / 2 - (own.top + own.height / 2);
  const scale = place.width / own.width;
  const away = { transform: `translate(${dx}px, ${dy}px) scale(${scale})` };
  const home = { transform: "translate(0, 0) scale(1)" };
  const middle = {
    transform: `translate(${dx * 0.45}px, ${dy * 0.4 - lift}px) scale(${(1 + scale) / 2}) rotate(${dx < 0 ? -9 : 9}deg)`,
  };
  const path = direction === "from" ? [away, home] : lift ? [home, middle, away] : [home, away];
  const animation = element.animate(path, { duration, easing: "cubic-bezier(0.45, 0.05, 0.25, 1)", fill: "both" });
  // En segundo plano el navegador pausa las animaciones: el temporizador evita quedarse esperando.
  await Promise.race([animation.finished.catch(() => undefined), wait(duration + 250)]);
}
