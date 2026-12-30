import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  clearLocalSession,
  loginLocalUser,
  registerLocalUser,
  restoreLocalSession,
} from '../utils/authHelpers';

const AuthContext = createContext(null);

/**
 * AuthProvider
 *
 * Local authentication provider backed by AsyncStorage.
 * Persists registered user accounts and active login sessions, restores
 * sessions on launch, and surfaces clear errors for duplicate emails
 * and incorrect passwords.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function hydrateSession() {
      try {
        const restoredUser = await restoreLocalSession(AsyncStorage);
        if (isMounted) {
          setUser(restoredUser);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    hydrateSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const register = useCallback(async ({ name, email, phone, password }) => {
    const newUser = await registerLocalUser(AsyncStorage, {
      name,
      email,
      phone,
      password,
    });
    setUser(newUser);
    return newUser;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const authenticatedUser = await loginLocalUser(AsyncStorage, {
      email,
      password,
    });
    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const logout = useCallback(async () => {
    await clearLocalSession(AsyncStorage);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      register,
      login,
      logout,
      // Compatibility aliases
      signIn: login,
      signOut: logout,
    }),
    [user, isLoading, register, login, logout]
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
