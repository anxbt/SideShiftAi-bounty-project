import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useState } from "react";

export const WalletButton = () => {
    const { isConnected } = useAccount();
    const { isAuthenticated, login, isLoading } = useAuth();
    const [isSigningIn, setIsSigningIn] = useState(false);

    const handleSignIn = async () => {
        setIsSigningIn(true);
        try {
            await login();
        } finally {
            setIsSigningIn(false);
        }
    };

    // If not connected, show RainbowKit connect button
    if (!isConnected) {
        return <ConnectButton />;
    }

    // If connected but not authenticated, show Sign In button
    if (!isAuthenticated && !isLoading) {
        return (
            <Button onClick={handleSignIn} disabled={isSigningIn}>
                {isSigningIn ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing...
                    </>
                ) : (
                    "Sign In"
                )}
            </Button>
        );
    }

    // If authenticated, show RainbowKit button (for account info/disconnect)
    return <ConnectButton />;
};
