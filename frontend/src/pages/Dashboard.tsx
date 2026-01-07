import { useEffect, useState } from "react";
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
import { Plus, Wallet, TrendingUp, Loader2, CheckCircle, XCircle, Bell, Send } from "lucide-react";
import { useUserShifts } from "@/hooks/useUserShifts";
import { ShiftStatus } from "@/types/shift";

const API_URL = "http://localhost:4000"; // Should be in env

const setupSchema = z.object({
  payoutWallet: z.string().min(1, "Payout wallet is required"),
  payoutCoin: z.string().min(1, "Payout coin is required"),
  payoutNetwork: z.string().min(1, "Payout network is required"),
  defaultAmount: z.string().optional(),
  discordWebhookUrl: z.string().optional(),
});

type SetupForm = z.infer<typeof setupSchema>;

const Dashboard = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const token = localStorage.getItem("auth_token");
  const [isTestingWebhook, setIsTestingWebhook] = useState(false);

  const { data: user, isLoading, isFetching, refetch } = useQuery({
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
    refetchOnMount: 'always', // Always refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when window regains focus
  });

  const form = useForm<SetupForm>({
    resolver: zodResolver(setupSchema),
    defaultValues: {
      payoutWallet: "",
      payoutCoin: "USDT",
      payoutNetwork: "ethereum",
      defaultAmount: "",
      discordWebhookUrl: "",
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
        discordWebhookUrl: user.discordWebhookUrl || "",
      });
    }
  }, [user, form]);

  // Fetch user's shifts for stats - must be called before any conditional returns
  const { data: shifts } = useUserShifts(user?.id);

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
          discordWebhookUrl: data.discordWebhookUrl || undefined,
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

  const testWebhook = async () => {
    const webhookUrl = form.getValues("discordWebhookUrl");
    if (!webhookUrl) {
      toast({ variant: "destructive", title: "Please enter a webhook URL first" });
      return;
    }

    // Validate URL format
    if (!webhookUrl.startsWith("https://discord.com/api/webhooks/")) {
      toast({ variant: "destructive", title: "Invalid Discord webhook URL format" });
      return;
    }

    setIsTestingWebhook(true);
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          embeds: [{
            title: "✅ Webhook Connected!",
            color: 0x57f287,
            fields: [
              {
                name: "Status",
                value: "Your Discord webhook is now connected to SideShift Payment Gateway.",
                inline: false,
              },
              {
                name: "What happens next?",
                value: "You'll receive notifications here whenever someone sends you a payment.",
                inline: false,
              },
            ],
            timestamp: new Date().toISOString(),
            footer: { text: "SideShift Payment Gateway" },
          }],
        }),
      });

      if (response.ok) {
        toast({ title: "Test message sent! Check your Discord channel." });
      } else {
        toast({ variant: "destructive", title: "Failed to send test message. Check your webhook URL." });
      }
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to connect to Discord" });
    } finally {
      setIsTestingWebhook(false);
    }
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

  // Calculate stats from shifts
  const totalTransactions = shifts?.length || 0;
  const totalAmountReceived = shifts
    ?.filter(s => s.status === ShiftStatus.SETTLED && s.settleAmount)
    .reduce((sum, s) => sum + parseFloat(s.settleAmount!.toString()), 0) || 0;

  const hasWebhook = !!user?.discordWebhookUrl;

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
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-secondary flex items-center justify-center">
                <Wallet className="h-6 w-6 fill-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Transactions</p>
                <p className="text-2xl font-bold">{totalTransactions}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-green-100 dark:bg-green-950 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Received</p>
                <p className="text-2xl font-bold">${totalAmountReceived.toFixed(2)}</p>
              </div>
            </div>
          </Card>

          {/* Webhook Status Card */}
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${hasWebhook
                ? "bg-green-100 dark:bg-green-950"
                : "bg-orange-100 dark:bg-orange-950"
                }`}>
                <Bell className={`h-6 w-6 ${hasWebhook ? "text-green-600" : "text-orange-600"}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Discord Notifications</p>
                <div className="flex items-center gap-2">
                  {hasWebhook ? (
                    <>
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="text-lg font-semibold text-green-600">Connected</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-orange-600" />
                      <span className="text-lg font-semibold text-orange-600">Not Connected</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Settings Form */}
        <Card className="p-6 mb-8">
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
                  value={form.watch("payoutNetwork") || "ethereum"}
                  defaultValue="ethereum"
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

        {/* Discord Webhook Settings */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-2">Discord Notifications</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Get instant notifications in Discord when you receive payments.
          </p>
          <div className="space-y-4 max-w-md">
            <div className="space-y-2">
              <Label htmlFor="discordWebhookUrl">Discord Webhook URL</Label>
              <Input
                id="discordWebhookUrl"
                {...form.register("discordWebhookUrl")}
                placeholder="https://discord.com/api/webhooks/..."
                type="url"
              />
              <p className="text-xs text-muted-foreground">
                Create a webhook in your Discord server settings → Integrations → Webhooks
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={testWebhook}
                disabled={isTestingWebhook || !form.watch("discordWebhookUrl")}
              >
                {isTestingWebhook ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                Test Webhook
              </Button>
              <Button
                type="button"
                onClick={form.handleSubmit(onSubmit)}
                disabled={mutation.isPending}
              >
                {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Webhook
              </Button>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
};

export default Dashboard;
