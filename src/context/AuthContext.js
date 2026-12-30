import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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

export const AUTH_STATUS = {
  CHECKING: 'checking',
  AUTHENTICATED: 'authenticated',
  UNAUTHENTICATED: 'unauthenticated',
};

/**
 * AuthProvider
 *
 * Persistent local authentication provider backed by AsyncStorage.
 * Automatically restores saved sessions on app launch, tracks explicit
 * authStatus ('checking' | 'authenticated' | 'unauthenticated'), and
 * exposes register, login, logout, and refreshSession helpers.
 */
export function AuthProvider({ children, minSplashMs = 0 }) {
  const [user, setUser] = useState(null);
  const [authStatus, setAuthStatus] = useState(AUTH_STATUS.CHECKING);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const refreshSession = useCallback(async () => {
    if (isMountedRef.current) {
      setAuthStatus(AUTH_STATUS.CHECKING);
    }

    const startTime = Date.now();
    let restoredUser = null;

    try {
      restoredUser = await restoreLocalSession(AsyncStorage);
    } catch {
      restoredUser = null;
    }

    if (minSplashMs > 0) {
      const elapsed = Date.now() - startTime;
      const remaining = minSplashMs - elapsed;
      if (remaining > 0) {
        await new Promise((resolve) => setTimeout(resolve, remaining));
      }
    }

    if (isMountedRef.current) {
      setUser(restoredUser);
      setAuthStatus(
        restoredUser ? AUTH_STATUS.AUTHENTICATED : AUTH_STATUS.UNAUTHENTICATED
      );
    }

    return restoredUser;
  }, [minSplashMs]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const register = useCallback(async ({ name, email, phone, password }) => {
    const newUser = await registerLocalUser(AsyncStorage, {
      name,
      email,
      phone,
      password,
    });
    if (isMountedRef.current) {
      setUser(newUser);
      setAuthStatus(AUTH_STATUS.AUTHENTICATED);
    }
    return newUser;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const authenticatedUser = await loginLocalUser(AsyncStorage, {
      email,
      password,
    });
    if (isMountedRef.current) {
      setUser(authenticatedUser);
      setAuthStatus(AUTH_STATUS.AUTHENTICATED);
    }
    return authenticatedUser;
  }, []);

  const logout = useCallback(async () => {
    await clearLocalSession(AsyncStorage);
    if (isMountedRef.current) {
      setUser(null);
      setAuthStatus(AUTH_STATUS.UNAUTHENTICATED);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      authStatus,
      isLoading: authStatus === AUTH_STATUS.CHECKING,
      isAuthenticated: authStatus === AUTH_STATUS.AUTHENTICATED && Boolean(user),
      register,
      login,
      logout,
      refreshSession,
      // Compatibility aliases
      signIn: login,
      signOut: logout,
    }),
    [user, authStatus, register, login, logout, refreshSession]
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
