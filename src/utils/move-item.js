/** A copy of `items` with one moved to a new position. */
export function moveItem(items, from, to) {
  return items.toSpliced(from, 1).toSpliced(to, 0, items[from]);
}
