import { useEffect, useRef } from 'react';
import Sortable from 'sortablejs';

/**
 * Drag to reorder. Put the returned ref on the list; its `draggable` children must come first.
 * `draggable` and `handle` are CSS selectors.
 */
export function useSortable({ draggable, handle, onMove }) {
  const list = useRef(null);
  const latestOnMove = useRef(onMove);
  useEffect(() => { latestOnMove.current = onMove; });

  useEffect(() => {
    const sortable = new Sortable(list.current, {
      draggable,
      handle,
      animation: 150,
      ghostClass: 'opacity-35',
      onEnd: ({ item, from, oldIndex, newIndex }) => {
        if (oldIndex === newIndex) return;
        // Put the element back, since React decides the order.
        item.remove();
        from.insertBefore(item, from.children[oldIndex] ?? null);
        latestOnMove.current(oldIndex, newIndex);
      },
    });
    return () => sortable.destroy();
  }, [draggable, handle]);

  return list;
}
