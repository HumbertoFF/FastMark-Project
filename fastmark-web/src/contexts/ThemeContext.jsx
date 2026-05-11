import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import api from '../services/api'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const { user } = useAuth()
  const [theme, setTheme] = useState(null)

  useEffect(() => {
    if (user?.role === 'OWNER') {
      api.get('/owner/settings').then(r => {
        const t = r.data
        if (t.themePrimaryColor) {
          setTheme({
            primaryColor: t.themePrimaryColor,
            accentColor: t.themeAccentColor,
            bgColor: t.themeBgColor,
            textColor: t.themeTextColor,
            name: t.themeName,
          })
        }
      }).catch(() => {})
    } else {
      setTheme(null)
    }
  }, [user])

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
