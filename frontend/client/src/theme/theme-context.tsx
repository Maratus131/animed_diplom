import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

type ThemeMode = 'light' | 'dark'

type ThemeContextValue = {
	theme: ThemeMode
	toggleTheme: () => void
}

const THEME_STORAGE_KEY = 'animed-theme'

const ThemeContext = createContext<ThemeContextValue | null>(null)

function getInitialTheme(): ThemeMode {
	if (typeof window === 'undefined') {
		return 'light'
	}

	const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
	if (savedTheme === 'dark' || savedTheme === 'light') {
		return savedTheme
	}

	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function ThemeProvider({ children }: { children: ReactNode }) {
	const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)

	useEffect(() => {
		document.documentElement.setAttribute('data-theme', theme)
		window.localStorage.setItem(THEME_STORAGE_KEY, theme)
	}, [theme])

	const value = useMemo<ThemeContextValue>(
		() => ({
			theme,
			toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
		}),
		[theme],
	)

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

function useTheme() {
	const context = useContext(ThemeContext)
	if (!context) {
		throw new Error('useTheme must be used within ThemeProvider')
	}
	return context
}

export { ThemeProvider, useTheme, type ThemeMode }
