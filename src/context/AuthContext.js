import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

/**
 * AuthProvider
 *
 * Holds authenticated user state and exposes signIn, register, and signOut
 * actions used by AuthStack and AppStack screens. Replace the local state
 * stubs with real API / AsyncStorage persistence when backend auth is added.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const signIn = useCallback(async ({ email }) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const displayName = normalizedEmail.split('@')[0] || 'Mover';
    const nextUser = {
      id: `user-${Date.now()}`,
      name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
      email: normalizedEmail,
      phone: '',
    };
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async ({ name, email, phone }) => {
    const nextUser = {
      id: `user-${Date.now()}`,
      name: (name || '').trim(),
      email: (email || '').trim().toLowerCase(),
      phone: (phone || '').trim(),
    };
    setUser(nextUser);
    return nextUser;
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      signIn,
      register,
      signOut,
    }),
    [user, signIn, register, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}

export default AuthContext;
