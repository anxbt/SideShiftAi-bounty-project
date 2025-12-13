import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { ArrowRight, Zap, Shield, Code, Wallet, ArrowLeftRight, Coins, Globe } from "lucide-react";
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
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
              <ArrowLeftRight className="h-4 w-4" />
              For Freelancers & Creators
            </div>

            <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-6">
              Accept <span className="text-primary">any crypto</span>,
              <br />
              receive <span className="text-muted-foreground">what you want</span>
            </h1>

            <p className="text-xl text-muted-foreground mb-4 max-w-2xl mx-auto">
              Let your clients pay in <strong>any coin on any chain</strong>.
              Anypay automatically converts and sends you your preferred token.
            </p>

            <p className="text-lg text-muted-foreground/80 mb-8 max-w-2xl mx-auto">
              Client has ETH on Arbitrum but you want USDC on Base? No problem.
              <span className="text-foreground font-medium"> We handle the swap instantly.</span>
            </p>

            <div className="flex gap-4 justify-center flex-wrap">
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
                      Get Started <Wallet className="h-4 w-4" />
                    </Button>
                  )}
                </ConnectButton.Custom>
              )}
              <Link to="/pay/0x47e835a213cdb3ec5d7ffeea70513011d3d4ff2a">
                <Button size="lg" variant="outline" className="gap-2">
                  See Demo <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-center mb-4">How It Works</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
            Three simple steps to accept crypto payments your way
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Choose Your Token</h3>
              <p className="text-muted-foreground text-sm">
                Pick which coin and chain you want to receive payments in (e.g., USDC on Base)
              </p>
            </div>

            <div className="text-center">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">2</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Share Your Link</h3>
              <p className="text-muted-foreground text-sm">
                Send your payment link or embed the widget on your website
              </p>
            </div>

            <div className="text-center">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">3</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Get Paid Your Way</h3>
              <p className="text-muted-foreground text-sm">
                Clients pay with any token — you receive exactly what you chose
              </p>
            </div>
          </div>
        </section>

        {/* Value Props */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="border border-border rounded-xl p-8 bg-card/50">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Any Chain, Any Coin</h3>
              <p className="text-muted-foreground">
                Accept payments from Ethereum, Arbitrum, Base, Polygon, Optimism and more. Your clients aren't limited.
              </p>
            </div>

            <div className="border border-border rounded-xl p-8 bg-card/50">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Coins className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">You Pick Your Payout</h3>
              <p className="text-muted-foreground">
                Want USDC? ETH? USDT? Configure once, and every payment auto-converts to your preferred asset.
              </p>
            </div>

            <div className="border border-border rounded-xl p-8 bg-card/50">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Instant Conversion</h3>
              <p className="text-muted-foreground">
                Powered by SideShift.ai. Swaps happen in seconds — no delays, no manual trading.
              </p>
            </div>
          </div>
        </section>

        {/* More Features */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="border border-border rounded-xl p-8">
              <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 fill-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No Custody</h3>
              <p className="text-muted-foreground">
                Payments go directly to your wallet. We never hold your funds.
              </p>
            </div>

            <div className="border border-border rounded-xl p-8">
              <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center mb-4">
                <Code className="h-6 w-6 fill-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Easy Embedding</h3>
              <p className="text-muted-foreground">
                Copy one line of code to add payments to any website or platform.
              </p>
            </div>

            <div className="border border-border rounded-xl p-8">
              <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center mb-4">
                <Wallet className="h-6 w-6 fill-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">USD Pricing</h3>
              <p className="text-muted-foreground">
                Set prices in USD — the exact crypto amount is calculated automatically.
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-12">
            <h2 className="text-3xl font-bold mb-4">Ready to accept crypto payments?</h2>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
              Join freelancers and creators who are already getting paid in crypto — without the hassle.
            </p>
            {!isAuthenticated && (
              <ConnectButton.Custom>
                {({ openConnectModal }) => (
                  <Button size="lg" className="gap-2" onClick={openConnectModal}>
                    Get Started Free <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </ConnectButton.Custom>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Landing;
