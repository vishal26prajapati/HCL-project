import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import { authApi, getErrorMessage, userApi } from '../services/api.js'
import { AUTH_STORAGE_KEY } from '../utils/constants.js'

const AuthContext = createContext(null)

const readSession = () => {
  const rawSession = localStorage.getItem(AUTH_STORAGE_KEY)

  if (!rawSession) {
    return { token: null, user: null }
  }

  try {
    return JSON.parse(rawSession)
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY)
    return { token: null, user: null }
  }
}

export function AuthProvider({ children }) {
  const initialSession = readSession()
  const [token, setToken] = useState(initialSession.token)
  const [user, setUser] = useState(initialSession.user)
  const [loading, setLoading] = useState(Boolean(initialSession.token))

  const persistSession = (nextUser, nextToken) => {
    setUser(nextUser)
    setToken(nextToken)

    if (nextUser && nextToken) {
      localStorage.setItem(
        AUTH_STORAGE_KEY,
        JSON.stringify({ user: nextUser, token: nextToken }),
      )
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    }
  }

  const logout = () => {
    persistSession(null, null)
  }

  const refreshProfile = async () => {
    const data = await userApi.getProfile()
    persistSession(data.user, token)
    return data
  }

  const login = async (credentials) => {
    const data = await authApi.login(credentials)
    persistSession(data.user, data.token)
    return data
  }

  const register = async (payload) => {
    const data = await authApi.register(payload)
    persistSession(data.user, data.token)
    return data
  }

  const updateProfile = async (payload) => {
    const data = await userApi.updateProfile(payload)
    persistSession(data.user, data.token || token)
    return data
  }

  useEffect(() => {
    let active = true

    const bootstrap = async () => {
      if (!initialSession.token) {
        setLoading(false)
        return
      }

      try {
        const data = await userApi.getProfile()

        if (!active) {
          return
        }

        persistSession(data.user, initialSession.token)
      } catch (error) {
        if (!active) {
          return
        }

        console.warn(getErrorMessage(error))
        persistSession(null, null)
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    bootstrap()

    return () => {
      active = false
    }
  }, [initialSession.token])

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token),
    login,
    logout,
    refreshProfile,
    register,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.')
  }

  return context
}
