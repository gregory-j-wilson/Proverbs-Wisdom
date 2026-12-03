import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from './api.js';

const AuthContext = createContext(null);
const EMPTY = { categories: [], verses: [] };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [favorites, setFavorites] = useState(EMPTY);
  const [notice, setNotice] = useState(null); // { kind: 'login' | 'signup', name }

  const loadFavorites = useCallback(async () => {
    try {
      setFavorites(await api('favorites'));
    } catch {
      setFavorites(EMPTY);
    }
  }, []);

  useEffect(() => {
    if (!tokenStore.get()) return setReady(true);
    api('auth/me')
      .then(({ user }) => {
        setUser(user);
        return loadFavorites();
      })
      .catch(() => tokenStore.set(null))
      .finally(() => setReady(true));
  }, [loadFavorites]);

  const authenticate = async (mode, fields) => {
    const { token, user } = await api(`auth/${mode}`, { method: 'POST', body: fields });
    tokenStore.set(token);
    setUser(user);
    setNotice({ kind: mode, name: user.name, at: Date.now() });
    await loadFavorites();
    return user;
  };

  const logout = () => {
    tokenStore.set(null);
    setUser(null);
    setFavorites(EMPTY);
  };

  const save = async (next) => {
    const prev = favorites;
    setFavorites(next);
    try {
      await api('favorites', { method: 'PUT', body: next });
    } catch {
      setFavorites(prev);
    }
  };

  const toggle = (kind, id) => {
    const list = favorites[kind];
    const nextList = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    return save({ ...favorites, [kind]: nextList });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        favorites,
        login: (f) => authenticate('login', f),
        signup: (f) => authenticate('signup', f),
        logout,
        notice,
        dismissNotice: () => setNotice(null),
        toggleVerse: (ref) => toggle('verses', ref),
        toggleCategory: (id) => toggle('categories', id),
        isFavVerse: (ref) => favorites.verses.includes(ref),
        isFavCategory: (id) => favorites.categories.includes(id),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
