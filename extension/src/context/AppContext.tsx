import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface User {
  type: 'guest' | 'google' | null
  name?: string
  email?: string
}

interface AppContextType {
  user: User
  isLoading: boolean
  loginAsGuest: () => void
  loginWithGoogle: () => void
  logout: () => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>({ type: null })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    chrome.storage.local.get(['userType', 'user'], (result) => {
      if (result.userType) {
        setUser({
          type: result.userType,
          name: result.user?.name,
          email: result.user?.email
        })
      }
      setIsLoading(false)
    })
  }, [])

  const loginAsGuest = () => {
    const guestUser = { type: 'guest' as const }
    setUser(guestUser)
    chrome.storage.local.set({ userType: 'guest', user: guestUser })
  }

  const loginWithGoogle = () => {
    const googleUser = {
      type: 'google' as const,
      name: 'User',
      email: 'user@example.com'
    }
    setUser(googleUser)
    chrome.storage.local.set({ userType: 'google', user: googleUser })
  }

  const logout = () => {
    setUser({ type: null })
    chrome.storage.local.remove(['userType', 'user'])
  }

  return (
    <AppContext.Provider
      value={{
        user,
        isLoading,
        loginAsGuest,
        loginWithGoogle,
        logout
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}

