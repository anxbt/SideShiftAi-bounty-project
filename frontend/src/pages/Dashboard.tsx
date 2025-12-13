import { useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router-dom";
import { Plus, Wallet, TrendingUp, Clock, Loader2 } from "lucide-react";

const API_URL = "http://localhost:4000"; // Should be in env

const setupSchema = z.object({
  payoutWallet: z.string().min(1, "Payout wallet is required"),
  payoutCoin: z.string().min(1, "Payout coin is required"),
  payoutNetwork: z.string().min(1, "Payout network is required"),
  defaultAmount: z.string().optional(),
});

type SetupForm = z.infer<typeof setupSchema>;

const Dashboard = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("auth_token");

  const { data: user, isLoading, refetch } = useQuery({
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
    staleTime: 0, // Always consider data stale to refetch on mount
    refetchOnMount: true, // Refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when window regains focus
  });

  const form = useForm<SetupForm>({
    resolver: zodResolver(setupSchema),
    defaultValues: {
      payoutWallet: "",
      payoutCoin: "USDT",
      payoutNetwork: "ethereum",
      defaultAmount: "",
    },
  });

  // Reset form when user data is loaded/updated
  useEffect(() => {
    if (user) {
      form.reset({
        payoutWallet: user.payoutWallet || "",
        payoutCoin: user.payoutCoin || "USDT",
        payoutNetwork: user.payoutNetwork || "ethereum",
        defaultAmount: user.defaultAmount || "",
      });
    }
  }, [user, form]);

  const mutation = useMutation({
    mutationFn: async (data: SetupForm) => {
      const res = await fetch(`${API_URL}/user/setup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...data,
          defaultAmount: data.defaultAmount ? data.defaultAmount : undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed to update settings");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast({ title: "Settings updated successfully" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Failed to update settings" });
    },
  });

  const onSubmit = (data: SetupForm) => {
    mutation.mutate(data);
  };

  if (!token) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Please connect your wallet to view the dashboard.</h1>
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

  // Mock stats for now
  const stats = [
    { label: "Total Widgets", value: "0", icon: Wallet },
    { label: "Active Payments", value: "0", icon: Clock },
    { label: "Total Volume", value: "$0", icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage your payment widgets</p>
          </div>
          <Link to="/widgets/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4 fill-primary-foreground" />
              New Widget
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {stats.map((stat) => (
            <Card key={stat.label} className="p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center">
                  <stat.icon className="h-6 w-6 fill-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Settings Form */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">Payout Settings</h2>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-w-md">
            <div className="space-y-2">
              <Label htmlFor="payoutWallet">Payout Wallet Address</Label>
              <Input id="payoutWallet" {...form.register("payoutWallet")} placeholder="0x..." />
              {form.formState.errors.payoutWallet && (
                <p className="text-sm text-destructive">{form.formState.errors.payoutWallet.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="payoutCoin">Payout Coin</Label>
                <Select
                  onValueChange={(value) => form.setValue("payoutCoin", value, { shouldDirty: true })}
                  value={form.watch("payoutCoin")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select coin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USDT">USDT</SelectItem>
                    <SelectItem value="USDC">USDC</SelectItem>
                    <SelectItem value="ETH">ETH</SelectItem>
                    <SelectItem value="WBTC">WBTC</SelectItem>
                    <SelectItem value="DAI">DAI</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.payoutCoin && (
                  <p className="text-sm text-destructive">{form.formState.errors.payoutCoin.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="payoutNetwork">Payout Network</Label>
                <Select
                  onValueChange={(value) => form.setValue("payoutNetwork", value, { shouldDirty: true })}
                  value={form.watch("payoutNetwork")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select network" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ethereum">Ethereum</SelectItem>
                    <SelectItem value="arbitrum">Arbitrum</SelectItem>
                    <SelectItem value="optimism">Optimism</SelectItem>
                    <SelectItem value="polygon">Polygon</SelectItem>
                    <SelectItem value="base">Base</SelectItem>
                    <SelectItem value="solana">Solana</SelectItem>
                    <SelectItem value="tron">Tron</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.payoutNetwork && (
                  <p className="text-sm text-destructive">{form.formState.errors.payoutNetwork.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="defaultAmount">Default Amount (Optional)</Label>
              <Input id="defaultAmount" {...form.register("defaultAmount")} placeholder="100" />
            </div>

            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Settings
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
};

export default Dashboard;
