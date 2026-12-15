import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [email, setEmail] = useState(
    () => sessionStorage.getItem('authEmail') || ''
  );
  const [token, setToken] = useState(
    () => sessionStorage.getItem('csrfToken') || ''
  );

  const isAuthenticated = Boolean(token);

  const login = async (userEmail, password) => {
    try {
      const response = await fetch('/api/users/logon', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail,
          password,
        }),
      });

      const data = await response.json();

      if (response.status === 200 && data.email && data.csrfToken) {
        setEmail(data.email);
        setToken(data.csrfToken);

        sessionStorage.setItem('authEmail', data.email);
        sessionStorage.setItem('csrfToken', data.csrfToken);

        return { success: true };
      }

      return {
        success: false,
        error: `Authentication failed: ${data?.message || 'Please try again.'}`,
      };
    } catch (error) {
      return {
        success: false,
        error: `Error: ${error.name} | ${error.message}`,
      };
    }
  };

  const logout = async () => {
    let result = { success: true };

    try {
      if (token) {
        const response = await fetch('/api/users/logoff', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'X-CSRF-TOKEN': token,
          },
        });

        if (!response.ok) {
          const data = await response.json().catch(() => null);

          result = {
            success: false,
            error: data?.message || 'Logout request failed.',
          };
        }
      }
    } catch (error) {
      result = {
        success: false,
        error: `Error: ${error.name} | ${error.message}`,
      };
    } finally {
      setToken('');
      setEmail('');
      sessionStorage.removeItem('csrfToken');
      sessionStorage.removeItem('authEmail');
    }

    return result;
  };

  const value = {
    email,
    token,
    isAuthenticated,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }

  return context;
}
