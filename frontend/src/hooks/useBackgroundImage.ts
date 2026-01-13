import { useEffect, useRef } from 'react'

export const useBackgroundImage = () => {
  useEffect(() => {
    const applyBackgroundImages = () => {
      const elements = document.querySelectorAll('[data-background]')
      elements.forEach((element) => {
        const bgImage = element.getAttribute('data-background')
        if (bgImage) {
          const el = element as HTMLElement
          el.style.backgroundImage = `url(${bgImage})`
          el.style.backgroundSize = 'cover'
          el.style.backgroundPosition = 'center'
          el.style.backgroundRepeat = 'no-repeat'
        }
      })
    }

    // Apply immediately
    applyBackgroundImages()

    // Also apply after a short delay to catch lazy-loaded components
    const timeoutId = setTimeout(applyBackgroundImages, 100)

    // Watch for DOM changes
    const observer = new MutationObserver(() => {
      applyBackgroundImages()
    })

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    })

    return () => {
      clearTimeout(timeoutId)
      observer.disconnect()
    }
  }, [])
}

