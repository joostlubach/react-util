import { RefObject, useLayoutEffect, useState } from 'react'

/**
 * The part of an element that is in view, relative to the element's own top: clipped by its scroll container, and
 * by an element that follows it below (like a sticky footer). Measured only while active.
 */
export function useVisibleBounds(ref: RefObject<HTMLElement | null>, active: boolean): VisibleBounds | null {
  const [bounds, setBounds] = useState<VisibleBounds | null>(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (!active || element == null) {
      setBounds(null)
      return
    }

    const update = () => setBounds(measure(element))
    update()

    window.addEventListener('scroll', update, {capture: true, passive: true})
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, {capture: true})
      window.removeEventListener('resize', update)
    }
  }, [active, ref])

  return bounds
}

export interface VisibleBounds {
  top:    number
  height: number
}

function measure(element: HTMLElement): VisibleBounds {
  const rect = element.getBoundingClientRect()
  const container = scrollContainer(element)?.getBoundingClientRect()
  // A sibling beside the element, rather than below it, doesn't clip it.
  const nextRect = element.nextElementSibling?.getBoundingClientRect()
  const next = nextRect != null && nextRect.top > rect.top ? nextRect : null

  const top = Math.max(rect.top, container?.top ?? 0, 0)
  const bottom = Math.min(rect.bottom, container?.bottom ?? Infinity, next?.top ?? Infinity, window.innerHeight)

  return {
    top:    top - rect.top,
    height: Math.max(0, bottom - top),
  }
}

function scrollContainer(element: HTMLElement): HTMLElement | null {
  for (let current = element.parentElement; current != null; current = current.parentElement) {
    const {overflowY} = getComputedStyle(current)
    if (overflowY === 'auto' || overflowY === 'scroll') { return current }
  }
  return null
}
