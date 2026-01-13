import { useEffect } from 'react'

export const useMouseCursor = () => {
  useEffect(() => {
    const cursor = document.querySelector('.cursor') as HTMLElement
    const cursorFollow = document.querySelector('.cursor-follow') as HTMLElement

    if (!cursor || !cursorFollow) return

    const moveCursor = (e: MouseEvent) => {
      cursor.style.left = e.clientX + 'px'
      cursor.style.top = e.clientY + 'px'
    }

    const moveCursorFollow = (e: MouseEvent) => {
      setTimeout(() => {
        cursorFollow.style.left = e.clientX + 'px'
        cursorFollow.style.top = e.clientY + 'px'
      }, 100)
    }

    document.addEventListener('mousemove', moveCursor)
    document.addEventListener('mousemove', moveCursorFollow)

    return () => {
      document.removeEventListener('mousemove', moveCursor)
      document.removeEventListener('mousemove', moveCursorFollow)
    }
  }, [])
}

