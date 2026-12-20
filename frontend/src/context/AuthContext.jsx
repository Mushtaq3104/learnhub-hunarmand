import { createContext, useContext, useEffect, useState } from 'react';
import { fetchMe } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const readSaved = () => {
  try {
    return JSON.parse(localStorage.getItem('learnhubUser'));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  // load the saved user so a page refresh doesn't log you out
  const [user, setUser] = useState(readSaved);
  // while we re-check the saved token with the server, guards wait (no flicker)
  const [checking, setChecking] = useState(Boolean(readSaved()));

  useEffect(() => {
    if (!user) {
      setChecking(false);
      return;
    }
    // ask the server who we are NOW (role may have changed, account may be deleted).
    // An expired token is handled by the axios interceptor (auto logout).
    fetchMe()
      .then((res) => {
        const fresh = { ...user, ...res.data };
        localStorage.setItem('learnhubUser', JSON.stringify(fresh));
        setUser(fresh);
      })
      .catch(() => {})
      .finally(() => setChecking(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = (userData) => {
    localStorage.setItem('learnhubUser', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('learnhubUser');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, checking, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
