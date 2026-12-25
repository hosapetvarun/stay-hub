import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  registerUser,
  loginUser,
  fetchCurrentUser,
  logoutUser
} from "../services/authService";
import {
  mergeWishlistWithAccount,
  setWishlistIds
} from "../services/wishlistService";

async function syncAccountWishlist() {
  try {
    const ids = await mergeWishlistWithAccount();
    setWishlistIds(ids);
  } catch (error) {
    console.warn(
      "Unable to synchronize wishlist:",
      error
    );
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [authLoading, setAuthLoading] = useState(false);

  // Restore session when application starts
  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const currentUser =
          await fetchCurrentUser();

        if (!cancelled) {
          setUser(currentUser);
          await syncAccountWishlist();
        }

      } catch (error) {
        if (!cancelled) {
          setUser(null);
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  // Register and establish a session
  async function register(userData) {
    setAuthLoading(true);

    try {
      await registerUser(userData);

      const authenticatedUser =
        await loginUser({
          email: userData.email,
          password: userData.password
        });

      setUser(authenticatedUser);
      await syncAccountWishlist();

      return authenticatedUser;

    } finally {
      setAuthLoading(false);
    }
  }

  // Login with secure cookie
  async function login(credentials) {
    setAuthLoading(true);

    try {
      const authenticatedUser =
        await loginUser(credentials);

      setUser(authenticatedUser);
      await syncAccountWishlist();

      return authenticatedUser;

    } finally {
      setAuthLoading(false);
    }
  }

  // Logout and clear application state
  async function logout() {
    setAuthLoading(true);

    try {
      await logoutUser();

      setUser(null);

      return true;

    } finally {
      setAuthLoading(false);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,

        loading: authLoading,

        initializing: loading,

        isAuthenticated: Boolean(user),

        register,

        login,

        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}