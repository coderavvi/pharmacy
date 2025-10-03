import { createContext, useState, useEffect } from 'react';
import axios from '../utils/axios.js';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, check session
  useEffect(() => {
    axios
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        setRole(res.data.user.role);
      })
      .catch(() => {
        setUser(null);
        setRole(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await axios.post('/auth/login', { email, password });
      setUser(res.data.user);
      setRole(res.data.role);
      setLoading(false);
      return { success: true, user: res.data.user, role: res.data.role };
    } catch (err) {
      setUser(null);
      setRole(null);
      setLoading(false);
      return {
        success: false,
        message: err.response?.data?.message || 'Login failed',
      };
    }
  };

  const logout = async () => {
    await axios.post('/auth/logout');
    setUser(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ user, role, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
