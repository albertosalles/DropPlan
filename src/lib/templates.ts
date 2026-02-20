import type { Template } from "@/types";

/**
 * Predefined board templates.
 *
 * Each template defines the horizontal time-bands the grid will show.
 * • "Día Completo" — two rows: Mañana (morning) + Tarde (afternoon).
 * • "Media Jornada" — single row: Mañana only.
 * • "Tres Bloques" — three rows: Mañana, Tarde, Noche.
 *
 * `height` is measured in RGL row units.  With a `rowHeight` of 80 px
 * configured on the grid, a height of 6 gives each band 480 px of
 * vertical space.
 */
export const templates: Template[] = [
    {
        id: "full-day",
        name: "Día Completo",
        rows: [
            { label: "Mañana", height: 4 },
            { label: "Tarde", height: 4 },
        ],
    },
    {
        id: "half-day",
        name: "Media Jornada",
        rows: [{ label: "Mañana", height: 6 }],
    },
    {
        id: "three-blocks",
        name: "Tres Bloques",
        rows: [
            { label: "Mañana", height: 3 },
            { label: "Tarde", height: 3 },
            { label: "Noche", height: 3 },
        ],
    },
];

/** Handy lookup by id. */
export function getTemplate(id: string): Template {
    return templates.find((t) => t.id === id) ?? templates[0];
}
