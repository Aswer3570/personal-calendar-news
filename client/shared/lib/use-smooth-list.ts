import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'
import { animate } from './animate'

const getItems = (list: HTMLElement) =>
  Array.from(list.children).filter((item) => item instanceof HTMLElement)

// Прерванная анимация продолжается с того места, где элемент сейчас виден.
const getMovingOffset = (item: HTMLElement) =>
  new DOMMatrixReadOnly(getComputedStyle(item).transform).m42

/** Элементы списка переезжают на новые места, а не перескакивают. Различает их по `getId`. */
export function useSmoothList(
  listRef: RefObject<HTMLElement | null>,
  getId: (item: HTMLElement) => string | undefined,
) {
  const tops = useRef(new Map<string | undefined, number>())

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const previous = tops.current
    const items = getItems(list)
    tops.current = new Map(items.map((item) => [getId(item), item.offsetTop]))
    if (previous.size === 0) return
    for (const item of items) {
      const before = previous.get(getId(item))
      const shift = before === undefined ? null : before - item.offsetTop
      if (shift === 0) continue
      // Издалека элемент летел бы через весь экран, поэтому он просто проявляется.
      const isNear = shift !== null && Math.abs(shift) < window.innerHeight
      animate(
        item,
        isNear
          ? [{ transform: `translateY(${shift + getMovingOffset(item)}px)` }, { transform: 'none' }]
          : [{ opacity: 0 }, { opacity: 1 }],
      )
    }
  })

  // Картинки и раскрытые объяснения двигают элементы без отрисовки списка.
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const observer = new ResizeObserver(() => {
      tops.current = new Map(getItems(list).map((item) => [getId(item), item.offsetTop]))
    })
    observer.observe(list)
    return () => observer.disconnect()
  }, [listRef, getId])
}
