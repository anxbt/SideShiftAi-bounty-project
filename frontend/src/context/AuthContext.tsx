import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { useAccount, useDisconnect, useSignMessage } from "wagmi";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const API_URL = "http://localhost:4000";

interface User {
    id: string;
    walletAddress: string;
    username?: string;
    payoutWallet?: string;
    payoutCoin?: string;
    payoutNetwork?: string;
    defaultAmount?: string;
}

interface AuthContextType {
    token: string | null;
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: () => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const { address, isConnected } = useAccount();
    const { disconnect } = useDisconnect();
    const { signMessageAsync } = useSignMessage();
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const [token, setToken] = useState<string | null>(localStorage.getItem("auth_token"));

    // Fetch user profile if token exists
    const { data: user, isLoading: isUserLoading } = useQuery({
        queryKey: ["user", token],
        queryFn: async () => {
            if (!token) return null;
            const res = await fetch(`${API_URL}/user/me`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) {
                // If token is invalid, clear it
                setToken(null);
                localStorage.removeItem("auth_token");
                return null;
            }
            return res.json();
        },
        enabled: !!token,
        retry: false,
    });

    const login = useCallback(async () => {
        if (!address || !isConnected) {
            toast({ variant: "destructive", title: "Not connected", description: "Please connect your wallet first" });
            return;
        }

        try {
            // 1. Get Nonce
            const nonceRes = await fetch(`${API_URL}/auth/nonce`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ walletAddress: address }),
            });

            if (!nonceRes.ok) {
                throw new Error("Failed to get nonce");
            }

            const { message } = await nonceRes.json();

            // 2. Sign Message
            const signature = await signMessageAsync({ message });

            // 3. Verify & Get Token
            const verifyRes = await fetch(`${API_URL}/auth/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ walletAddress: address, signature }),
            });

            if (!verifyRes.ok) {
                const errorData = await verifyRes.json();
                throw new Error(errorData.message || "Login failed");
            }

            const data = await verifyRes.json();
            setToken(data.token);
            localStorage.setItem("auth_token", data.token);
            queryClient.setQueryData(["user", data.token], data.user);

            toast({ title: "Logged in successfully" });
        } catch (error: any) {
            console.error("Login error:", error);

            // Handle user rejection gracefully
            if (error.name === "UserRejectedRequestError" ||
                error.code === 4001 ||
                error.message?.includes("User rejected") ||
                error.message?.includes("user rejected")) {
                toast({ title: "Signature cancelled", description: "You cancelled the signature request." });
                return; // Don't disconnect or show error
            }

            toast({ variant: "destructive", title: "Login failed", description: error.message || "Please try again" });
        }
    }, [address, isConnected, signMessageAsync, toast, queryClient]);

    const logout = useCallback(() => {
        setToken(null);
        localStorage.removeItem("auth_token");
        queryClient.removeQueries({ queryKey: ["user"] });
        if (isConnected) disconnect();
    }, [isConnected, disconnect, queryClient]);

    return (
        <AuthContext.Provider
            value={{
                token,
                user: user || null,
                isLoading: isUserLoading,
                isAuthenticated: !!token && !!user,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
