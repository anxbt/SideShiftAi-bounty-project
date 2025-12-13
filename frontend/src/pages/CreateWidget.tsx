import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Copy, Check, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const API_URL = "http://localhost:4000"; // Should be in env

const CreateWidget = () => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const token = localStorage.getItem("auth_token");

  const { data: user, isLoading } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      if (!token) return null;
      const res = await fetch(`${API_URL}/user/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch user");
      return res.json();
    },
    enabled: !!token,
    staleTime: 0,
    refetchOnMount: true,
  });

  if (!token) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Please connect your wallet to create a widget.</h1>
        </main>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const walletAddress = user?.walletAddress;
  const publicUrl = `${window.location.origin}/pay/${walletAddress}`;
  const embedCode = `<iframe src="${publicUrl}" width="400" height="600" frameborder="0"></iframe>`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Create Payment Widget</h1>
          <p className="text-muted-foreground mt-1">Get your embeddable payment widget code</p>
        </div>

        <div className="grid md:grid-cols-1 gap-8">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Your Widget Code</h2>

            <div className="space-y-6">
              <div>
                <Label className="text-sm text-muted-foreground">Your Wallet Address</Label>
                <p className="font-mono text-sm mt-1">{walletAddress}</p>
              </div>

              <div>
                <Label className="text-sm text-muted-foreground">Public Payment URL</Label>
                <div className="flex gap-2 mt-1">
                  <Input value={publicUrl} readOnly className="font-mono text-sm" />
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => copyToClipboard(publicUrl)}
                  >
                    {copied ? (
                      <Check className="h-4 w-4 fill-foreground" />
                    ) : (
                      <Copy className="h-4 w-4 fill-foreground" />
                    )}
                  </Button>
                </div>
              </div>

              <div>
                <Label className="text-sm text-muted-foreground mb-2 block">Embed Code</Label>
                <div className="relative">
                  <pre className="bg-secondary p-4 rounded-lg text-xs overflow-x-auto">
                    <code>{embedCode}</code>
                  </pre>
                  <Button
                    size="sm"
                    variant="outline"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(embedCode)}
                  >
                    {copied ? (
                      <Check className="h-3 w-3 fill-foreground mr-1" />
                    ) : (
                      <Copy className="h-3 w-3 fill-foreground mr-1" />
                    )}
                    Copy
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Paste this code into your website to accept crypto payments.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default CreateWidget;
