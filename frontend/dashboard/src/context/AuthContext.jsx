
import {
  createContext,
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  verifyOtp as verifyOtpApi,
  registerUser,
  getCurrentUser,
} from "../api/authApi";

export const AuthContext = createContext();

// Decode JWT expiration time
const getTokenExpiry = (token) => {
  try {
    const payload = token.split(".")[1];

    const base64 = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const decoded = JSON.parse(
      atob(base64)
    );

    return decoded.exp ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("token")
  );

  const [loading, setLoading] = useState(true);

  // Logout
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setToken(null);
  }, []);

  // Verify logged-in user when application loads
  useEffect(() => {
    let active = true;

    const verifyUser = async () => {
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        if (active) setLoading(false);
        return;
      }

      // Check JWT expiration before calling the API
      const expiry = getTokenExpiry(savedToken);

      if (!expiry || expiry <= Date.now()) {
        logout();
        if (active) setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser();

        const currentUser =
          data.user ?? data.data?.user ?? data.data ?? data;

        if (!active) return;

        setUser(currentUser);
        setToken(savedToken);

        localStorage.setItem(
          "user",
          JSON.stringify(currentUser)
        );
      } catch (error) {
        console.error("User verification failed:", error);
        logout();
      } finally {
        if (active) setLoading(false);
      }
    };

    verifyUser();

    return () => {
      active = false;
    };
  }, [logout]);

  // Automatically logout when JWT expires
  useEffect(() => {
    if (!token) return;

    const expiry = getTokenExpiry(token);

    if (!expiry || expiry <= Date.now()) {
      logout();
      return;
    }

    const remainingTime = expiry - Date.now();

    const timer = setTimeout(() => {
      logout();
    }, remainingTime);

    // Recheck expiration when the user returns to the tab
    const checkExpiry = () => {
      if (Date.now() >= expiry) {
        logout();
      }
    };

    window.addEventListener("focus", checkExpiry);
    document.addEventListener("visibilitychange", checkExpiry);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", checkExpiry);
      document.removeEventListener("visibilitychange", checkExpiry);
    };
  }, [token, logout]);

  // Login - email and password, then OTP
  const login = async (credentials) => {
    return await loginUser(credentials);
  };

  // Verify OTP - receive JWT and user details
  const verifyLoginOtp = async (otpData) => {
    const data = await verifyOtpApi(otpData);

    const currentUser =
      data.user ?? data.data?.user;

    const authToken =
      data.token ?? data.data?.token;

    if (!currentUser || !authToken) {
      throw new Error(
        "Invalid OTP verification response from server"
      );
    }

    const expiry = getTokenExpiry(authToken);

    if (!expiry || expiry <= Date.now()) {
      throw new Error("Received an invalid or expired token");
    }

    setUser(currentUser);
    setToken(authToken);

    localStorage.setItem(
      "user",
      JSON.stringify(currentUser)
    );

    localStorage.setItem("token", authToken);

    return currentUser;
  };

  // Register
  const register = async (userData) => {
    return await registerUser(userData);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        verifyLoginOtp,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
