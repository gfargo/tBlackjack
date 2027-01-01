import { useApp } from 'ink'

export function useQuit() {
  const { exit } = useApp()

  // In ink-canvas, exiting would unmount the game inside the host page.
  return typeof window === 'undefined' ? exit : undefined
}
