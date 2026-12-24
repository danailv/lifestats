import { useLayoutEffect, useRef } from "react"
import { prefersReducedMotion } from "../lib/motion"

/** Fades an element in the first time it scrolls into view. Styles are in index.css. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element || prefersReducedMotion()) return
    element.dataset.reveal = "waiting"
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        element.dataset.reveal = "shown"
        observer.disconnect()
      },
      { rootMargin: "0px 0px -10% 0px" },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      delete element.dataset.reveal
    }
  }, [])
  return ref
}
