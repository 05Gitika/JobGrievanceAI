import { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user"));
        } catch {
            return null;
        }
    });

    // While we verify a saved token with the server, show "loading"
    const [loading, setLoading] = useState(!!localStorage.getItem("token"));

    // On first load: if a token is saved, check it is still valid
    useEffect(() => {
        if (!localStorage.getItem("token")) {
            setLoading(false);
            return;
        }

        apiFetch("/api/auth/me")
            .then((data) => {
                setUser(data.user);
                localStorage.setItem("user", JSON.stringify(data.user));
            })
            .catch(() => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                setUser(null);
            })
            .finally(() => setLoading(false));
    }, []);

    const saveSession = (data) => {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
    };

    const login = async (email, password) => {
        const data = await apiFetch("/api/auth/login", {
            method: "POST",
            auth: false,
            body: JSON.stringify({ email, password })
        });
        saveSession(data);
        return data.user;
    };

    const register = async (name, email, password) => {
        const data = await apiFetch("/api/auth/register", {
            method: "POST",
            auth: false,
            body: JSON.stringify({ name, email, password })
        });
        saveSession(data);
        return data.user;
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used inside <AuthProvider>");
    }
    return context;
}