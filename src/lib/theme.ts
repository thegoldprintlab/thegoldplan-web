import { useCallback, useEffect, useState } from 'react'

export const DESIGNS = [
  { id: 'linear', label: 'Linear' },
  { id: 'gold', label: 'Gold' },
  { id: 'mono', label: 'Mono' },
] as const

export type DesignId = (typeof DESIGNS)[number]['id']
export type ThemeId = 'light' | 'dark'

export interface ThemeState {
  design: DesignId
  theme: ThemeId
}

const CHANGE_EVENT = 'gp-theme-change'

function isValidDesign(v: string | null): v is DesignId {
  return Boolean(v && DESIGNS.some((d) => d.id === v))
}

function isValidTheme(v: string | null): v is ThemeId {
  return v === 'light' || v === 'dark'
}

export function readCurrentTheme(): ThemeState {
  if (typeof window === 'undefined') return { design: 'gold', theme: 'light' }
  const root = document.documentElement
  const attrDesign = root.getAttribute('data-design')
  const attrTheme = root.getAttribute('data-theme')
  const p = new URLSearchParams(window.location.search)
  const pd = p.get('design')
  const pt = p.get('theme')
  let storedDesign: string | null = null
  let storedTheme: string | null = null
  try {
    storedDesign = localStorage.getItem('gp-design')
    storedTheme = localStorage.getItem('gp-theme')
  } catch {}

  const design: DesignId = isValidDesign(attrDesign)
    ? attrDesign
    : isValidDesign(pd)
      ? pd
      : isValidDesign(storedDesign)
        ? storedDesign
        : 'gold'

  const theme: ThemeId = isValidTheme(attrTheme)
    ? attrTheme
    : isValidTheme(pt)
      ? pt
      : isValidTheme(storedTheme)
        ? storedTheme
        : window.matchMedia('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark'

  return { design, theme }
}

export function applyTheme(next: ThemeState): void {
  const root = document.documentElement
  root.setAttribute('data-design', next.design)
  root.setAttribute('data-theme', next.theme)
  root.style.colorScheme = next.theme
  try {
    localStorage.setItem('gp-design', next.design)
    localStorage.setItem('gp-theme', next.theme)
  } catch {}
  window.dispatchEvent(new CustomEvent<ThemeState>(CHANGE_EVENT, { detail: next }))
}

export function useAppTheme() {
  const [state, setState] = useState<ThemeState>(readCurrentTheme)

  useEffect(() => {
    const onCustom = (e: Event) => {
      const detail = (e as CustomEvent<ThemeState>).detail
      if (detail) setState(detail)
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'gp-design' || e.key === 'gp-theme') {
        setState(readCurrentTheme())
      }
    }
    window.addEventListener(CHANGE_EVENT, onCustom)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(CHANGE_EVENT, onCustom)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const setDesign = useCallback((design: DesignId) => {
    const next = { ...readCurrentTheme(), design }
    setState(next)
    applyTheme(next)
  }, [])

  const toggleTheme = useCallback(() => {
    const cur = readCurrentTheme()
    const next: ThemeState = { ...cur, theme: cur.theme === 'dark' ? 'light' : 'dark' }
    setState(next)
    applyTheme(next)
  }, [])

  return { design: state.design, theme: state.theme, setDesign, toggleTheme }
}
