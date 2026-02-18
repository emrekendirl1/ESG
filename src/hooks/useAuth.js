import { useState, useEffect, createContext, useContext } from 'react';

const AUTH_KEY = process.env.REACT_APP_AUTH_KEY || 'esg_auth';
const USERS_KEY = process.env.REACT_APP_USERS_KEY || 'esg_users';

/**
 * Demo kullanıcı bilgileri
 * NOT: Bu bilgiler sadece ilk kurulumda otomatik kullanıcı oluşturmak içindir.
 * Canlı ortamda backend auth sistemi kullanılmalıdır.
 */
const DEMO_USER = {
  id: 1,
  name: 'Demo Kullanıcı',
  email: process.env.REACT_APP_DEMO_EMAIL || 'demo@esg.com',
  password: process.env.REACT_APP_DEMO_PASSWORD || 'demo123',
  company: 'ESG Demo Şirketi',
  createdAt: new Date().toISOString()
};

/**
 * Auth Context
 */
const AuthContext = createContext(null);

/**
 * Auth Provider Component
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sayfa yüklendiğinde oturum kontrolü + otomatik demo kullanıcı
  useEffect(() => {
    try {
      // Önce mevcut oturumu kontrol et
      const stored = localStorage.getItem(AUTH_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
        setLoading(false);
        return;
      }

      // Oturum yoksa, kullanıcı var mı kontrol et
      const usersStored = localStorage.getItem(USERS_KEY);
      const users = usersStored ? JSON.parse(usersStored) : [];

      // Hiç kullanıcı yoksa demo kullanıcı oluştur ve otomatik giriş yap
      if (users.length === 0) {
        // Demo kullanıcıyı kaydet
        users.push(DEMO_USER);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));

        // Otomatik giriş yap
        const { password, ...userWithoutPassword } = DEMO_USER;
        setUser(userWithoutPassword);
        localStorage.setItem(AUTH_KEY, JSON.stringify(userWithoutPassword));
      }
    } catch (error) {
      // Hata sessizce geçilir
    }
    setLoading(false);
  }, []);

  /**
   * Kayıtlı kullanıcıları döndürür
   */
  const getUsers = () => {
    try {
      const stored = localStorage.getItem(USERS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  };

  /**
   * Kullanıcı kaydı
   * @param {Object} userData - {name, email, password, company}
   * @returns {Object} - {success, message}
   */
  const register = (userData) => {
    const users = getUsers();

    // Email kontrolü
    if (users.find(u => u.email === userData.email)) {
      return { success: false, message: 'Bu e-posta adresi zaten kayıtlı' };
    }

    const newUser = {
      id: Date.now(),
      name: userData.name,
      email: userData.email,
      password: userData.password, // Gerçek uygulamada hash'lenmeli
      company: userData.company || '',
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    // Kayıt sonrası otomatik giriş
    const { password, ...userWithoutPassword } = newUser;
    setUser(userWithoutPassword);
    localStorage.setItem(AUTH_KEY, JSON.stringify(userWithoutPassword));

    return { success: true, message: 'Kayıt başarılı' };
  };

  /**
   * Kullanıcı girişi
   * @param {string} email
   * @param {string} password
   * @returns {Object} - {success, message}
   */
  const login = (email, password) => {
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return { success: false, message: 'E-posta veya şifre hatalı' };
    }

    const { password: _, ...userWithoutPassword } = user;
    setUser(userWithoutPassword);
    localStorage.setItem(AUTH_KEY, JSON.stringify(userWithoutPassword));

    return { success: true, message: 'Giriş başarılı' };
  };

  /**
   * Kullanıcı çıkışı
   */
  const logout = () => {
    setUser(null);
    localStorage.removeItem(AUTH_KEY);
  };

  /**
   * Kullanıcı bilgilerini günceller
   * @param {Object} updates
   */
  const updateProfile = (updates) => {
    if (!user) return { success: false, message: 'Oturum açık değil' };

    const users = getUsers();
    const index = users.findIndex(u => u.id === user.id);

    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    localStorage.setItem(AUTH_KEY, JSON.stringify(updatedUser));

    return { success: true, message: 'Profil güncellendi' };
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    register,
    login,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Auth hook
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
