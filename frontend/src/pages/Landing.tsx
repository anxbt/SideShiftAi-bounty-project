import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { ArrowRight, Zap, Shield, Code, Wallet } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ConnectButton } from "@rainbow-me/rainbowkit";

const Landing = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6">
              Crypto payments,
              <br />
              <span className="text-muted-foreground">made simple</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Create embeddable payment widgets powered by SideShift. Accept crypto payments from your clients with zero hassle.
            </p>
            <div className="flex gap-4 justify-center">
              {isAuthenticated && user ? (
                <Link to="/dashboard">
                  <Button size="lg" className="gap-2">
                    Go to Dashboard <ArrowRight className="h-4 w-4 fill-primary-foreground" />
                  </Button>
                </Link>
              ) : (
                <ConnectButton.Custom>
                  {({ openConnectModal }) => (
                    <Button size="lg" className="gap-2" onClick={openConnectModal}>
                      Login with Wallet <Wallet className="h-4 w-4" />
                    </Button>
                  )}
                </ConnectButton.Custom>
              )}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="border border-border rounded-xl p-8">
              <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 fill-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Instant Setup</h3>
              <p className="text-muted-foreground">
                Create payment widgets in seconds. No complex integration required.
              </p>
            </div>

            <div className="border border-border rounded-xl p-8">
              <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 fill-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Secure Payments</h3>
              <p className="text-muted-foreground">
                Powered by SideShift API. Your payments are safe and reliable.
              </p>
            </div>

            <div className="border border-border rounded-xl p-8">
              <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center mb-4">
                <Code className="h-6 w-6 fill-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Easy Embedding</h3>
              <p className="text-muted-foreground">
                Copy and paste embed code into any website or platform.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Landing;
