import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Loader2, CheckCircle, Wallet } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAuth } from "@/context/AuthContext";

const Onboarding = () => {
    const navigate = useNavigate();
    const { isConnected } = useAccount();
    const { token } = useAuth();

    // Auto-redirect to dashboard once connected and authenticated
    useEffect(() => {
        if (isConnected && token) {
            // Small delay for smooth transition
            const timer = setTimeout(() => {
                navigate("/dashboard");
            }, 800);
            return () => clearTimeout(timer);
        }
    }, [isConnected, token, navigate]);

    const isReady = isConnected && token;

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            <main className="container max-w-lg mx-auto px-4 py-20">
                <AnimatePresence mode="wait">
                    {!isConnected ? (
                        <motion.div
                            key="connect"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            <Card className="p-8 border-2 text-center">
                                <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Wallet className="h-8 w-8 text-primary" />
                                </div>
                                <h1 className="text-2xl font-bold mb-2">Connect Wallet</h1>
                                <p className="text-muted-foreground mb-8">
                                    Connect your wallet to get started with AutoShift.
                                </p>
                                <div className="flex justify-center">
                                    <ConnectButton />
                                </div>
                            </Card>
                        </motion.div>
                    ) : isReady ? (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ type: "spring", duration: 0.3 }}
                            className="text-center"
                        >
                            <div className="h-24 w-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle className="h-12 w-12 text-green-600" />
                            </div>
                            <h2 className="text-3xl font-bold mb-2">You're all set!</h2>
                            <p className="text-muted-foreground mb-8">
                                Redirecting to dashboard...
                            </p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center"
                        >
                            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                            <p className="text-muted-foreground">Setting up your account...</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default Onboarding;
