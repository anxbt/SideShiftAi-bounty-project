import { useEffect, useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useSignMessage } from "wagmi";
import { useToast } from "@/hooks/use-toast";

const API_URL = "http://localhost:4000"; // Should be in env

export const WalletButton = () => {
    const { address, isConnected } = useAccount();
    const { signMessageAsync } = useSignMessage();
    const { toast } = useToast();
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem("auth_token");
            if (token) {
                setIsAuthenticated(true);
            }
        };
        checkAuth();
    }, []);

    useEffect(() => {
        if (isConnected && address && !isAuthenticated) {
            handleAuth();
        }
    }, [isConnected, address, isAuthenticated]);

    const handleAuth = async () => {
        try {
            // 1. Get Nonce
            const nonceRes = await fetch(`${API_URL}/auth/nonce`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ walletAddress: address }),
            });
            const { message } = await nonceRes.json();

            // 2. Sign Message
            const signature = await signMessageAsync({ message, account: address });

            // 3. Verify
            const verifyRes = await fetch(`${API_URL}/auth/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ walletAddress: address, signature }),
            });

            if (!verifyRes.ok) throw new Error("Verification failed");

            const { token, user } = await verifyRes.json();

            // 4. Save Token
            localStorage.setItem("auth_token", token);
            localStorage.setItem("user", JSON.stringify(user));
            setIsAuthenticated(true);

            toast({
                title: "Successfully authenticated",
                description: "You are now logged in.",
            });
        } catch (error) {
            console.error("Auth error:", error);
            toast({
                variant: "destructive",
                title: "Authentication failed",
                description: "Please try again.",
            });
        }
    };

    return <ConnectButton />;
};
