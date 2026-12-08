type Theme = 'light' | 'dark'

/** Light/dark theme: toggles `.dark` on <html> and saves the choice; defaults to the OS setting. */
export function useTheme() {
  const theme = useState<Theme>('theme', () => 'light')

  const init = () => {
    theme.value = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  }

  const toggle = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', theme.value === 'dark')
    try { localStorage.setItem('theme', theme.value) } catch { /* storage unavailable */ }
  }

  return { theme, init, toggle }
}
