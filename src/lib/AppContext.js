import { createContext, useContext } from 'react'

// Holds the signed-in session and the user's profile so any page or the nav can read them.
export const AppContext = createContext({ session: null, profile: null, setProfile: () => {} })

export const useApp = () => useContext(AppContext)
