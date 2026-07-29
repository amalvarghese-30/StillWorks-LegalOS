// src/lib/auth.ts
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

export type User = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: "super_admin" | "admin" | "senior_lawyer" | "lawyer" | "junior_lawyer" | "legal_associate" | "doc_executive" | "receptionist" | "accountant";
    department?: string;
    phone?: string;
    avatar?: string;
    permissions: string[];
};

type AuthContextValue = {
    user: User | null;
    loading: boolean;
    error: string | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
    isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "sw.auth.user";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Load user from storage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                setUser(parsed);
            }
        } catch (e) {
            console.warn("Failed to load user from storage:", e);
        }
        setLoading(false);
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        setLoading(true);
        setError(null);

        try {
            // In production, this would be a real API call
            // const response = await fetch("/api/auth/login", {
            //   method: "POST",
            //   headers: { "Content-Type": "application/json" },
            //   body: JSON.stringify({ email, password }),
            // });
            // const data = await response.json();
            // if (!response.ok) throw new Error(data.message);
            // const userData = data.user;

            // For demo, we'll use a mock user
            const userData: User = {
                id: "user-1",
                firstName: "Priya",
                lastName: "Sharma",
                email: email,
                role: "senior_lawyer",
                department: "Litigation",
                phone: "+91 98765 43210",
                permissions: [
                    "case.view", "case.create", "case.edit", "case.assign",
                    "client.view", "client.create", "client.edit",
                    "task.view", "task.create", "task.edit",
                    "document.view", "document.upload", "document.edit",
                    "chat.view", "chat.send",
                    "calendar.view", "calendar.edit",
                    "report.view",
                ],
            };

            setUser(userData);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Login failed");
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            // In production, this would call the logout API
            // await fetch("/api/auth/logout", { method: "POST" });

            // Clear local state
            setUser(null);
            localStorage.removeItem(STORAGE_KEY);

            // Clear any other user-specific data
            localStorage.removeItem("sw.tabs.v1");
            localStorage.removeItem("sw.dock.v1");
            localStorage.removeItem("sw.recent.v1");

        } catch (err) {
            setError(err instanceof Error ? err.message : "Logout failed");
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const refresh = useCallback(async () => {
        if (!user) return;

        try {
            // In production: fetch updated user data
            // const response = await fetch("/api/auth/me");
            // const data = await response.json();
            // setUser(data.user);
            // localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
        } catch (err) {
            console.warn("Failed to refresh user:", err);
        }
    }, [user]);

    const value = {
        user,
        loading,
        error,
        login,
        logout,
        refresh,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={ value }> { children } </AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}