// The inventory strip: two slots that are always visible at the bottom of the
// screen — dimmed and labelled before the objects are found, filled once they
// are collected. Each item also carries the detail shown by the I key.
export const ITEMS = [
  {
    id: 'key',
    name: 'Brass Key',
    short: 'KEY',
    desc: 'The brass winding key, wrapped in blue cloth. It has wound the town clock for forty winters.',
  },
  {
    id: 'oil',
    name: 'Oil Can',
    short: 'OIL',
    desc: 'A small brass oil can, one careful drop at a time. Clock oil is patient stuff.',
  },
];

/** The items, in strip order, with whether the player holds each one. */
export function inventorySlots(state) {
  return ITEMS.map((item) => ({ ...item, held: Boolean(state.inventory[item.id]) }));
}

/** How many objects the player has collected. */
export function inventoryCount(state) {
  return ITEMS.filter((item) => state.inventory[item.id]).length;
}
