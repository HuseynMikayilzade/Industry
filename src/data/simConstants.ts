/**
 * Geometry shared by lab simulators and their visualizations so that what the
 * PLC "sees" (sensor trigger) matches exactly what is drawn on screen.
 * All positions are in % of the visualization stage width.
 */
export const CONVEYOR = {
  /** Distance between boxes on the belt. */
  SPACING: 50,
  /** Horizontal position of the product sensor beam. */
  SENSOR_X: 40,
  /** Belt speed (%/s). */
  SPEED: 10,
  /** Sensor detection window behind the beam (must exceed SPEED·dt). */
  WINDOW: 1.5,
  /** Initial belt offset: first box arrives ~1.5 s after start. */
  START_POS: 35,
} as const;

export const BOTTLE = {
  SPACING: 30,
  NOZZLE_X: 50,
  SPEED: 10,
  WINDOW: 1.5,
  START_POS: 18,
} as const;

/** Positive modulo (works for negative inputs). */
export const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * Screen x of item `k` on a belt with offset `pos`:
 * x = anchor + (pos − k·spacing). Item k is at the anchor when pos = k·spacing.
 */
export function beltItems(pos: number, spacing: number, anchor: number, from = -15, to = 115) {
  const items: { k: number; x: number }[] = [];
  const kMin = Math.ceil((pos + anchor - to) / spacing);
  const kMax = Math.floor((pos + anchor - from) / spacing);
  for (let k = kMin; k <= kMax; k++) items.push({ k, x: anchor + pos - k * spacing });
  return items;
}
