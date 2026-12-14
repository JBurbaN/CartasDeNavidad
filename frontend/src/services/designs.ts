export const DESIGNS = [
  { id: "classic-gold", name: "Clásica dorada", detail: "Papel crema y sello de lacre" },
  { id: "enchanted-forest", name: "Bosque encantado", detail: "Verde pino, ramas y nieve" },
  { id: "christmas-eve", name: "Nochebuena", detail: "Rojo, cintas y copos" },
  { id: "magical-parchment", name: "Pergamino mágico", detail: "Papel antiguo y ramas de pino" },
  { id: "christmas-dream", name: "Sueño de Navidad", detail: "Crema y estrellas delicadas" },
  { id: "winter-sparkle", name: "Invierno brillante", detail: "Azul, plata y copos de nieve" },
] as const;

export type DesignVariant = (typeof DESIGNS)[number]["id"];

export function isDesign(value: unknown): value is DesignVariant {
  return DESIGNS.some((design) => design.id === value);
}
