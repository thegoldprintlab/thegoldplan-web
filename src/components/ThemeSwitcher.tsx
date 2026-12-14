import { DESIGNS, useAppTheme } from '../lib/theme'

export default function ThemeSwitcher() {
  const { design, theme, setDesign, toggleTheme } = useAppTheme()

  return (
    <div className="theme-switcher" role="group" aria-label="UI design preview">
      <div className="ts-row">
        {DESIGNS.map((d) => (
          <button
            key={d.id}
            type="button"
            className={design === d.id ? 'ts-btn active' : 'ts-btn'}
            aria-pressed={design === d.id}
            onClick={() => setDesign(d.id)}
          >
            {d.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="ts-mode"
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={toggleTheme}
      >
        {theme === 'dark' ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
            <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M19.4 4.6l-1.8 1.8M6.4 17.6l-1.8 1.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        )}
      </button>
    </div>
  )
}
