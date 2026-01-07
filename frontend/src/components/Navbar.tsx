import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Wallet, User } from "lucide-react";
import { WalletButton } from "./WalletButton";
import { useAuth } from "@/context/AuthContext";

export const Navbar = () => {
    const { user } = useAuth();

    return (
        <nav className="border-b border-border bg-card/50 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <Link to="/" className="flex items-center gap-2">
                        <Wallet className="h-6 w-6 fill-foreground" />
                        <span className="text-xl font-semibold">Anypay</span>
                    </Link>

                    <div className="flex items-center gap-4">
                        <Link to="/dashboard">
                            <Button variant="ghost">Dashboard</Button>
                        </Link>
                        <Link to="/history">
                            <Button variant="ghost">History</Button>
                        </Link>
                        <Link to="/widgets/new">
                            <Button>Create Widget</Button>
                        </Link>

                        <WalletButton />
                    </div>
                </div>
            </div>
        </nav>
    );
};
