import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Copy, Loader2, CheckCircle, AlertCircle, Wallet } from "lucide-react";
import QRCode from "react-qr-code";
import { useParams } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useSendTransaction, useWriteContract, useAccount, useSwitchChain, useChainId } from "wagmi";
import { parseEther, parseUnits } from "viem";
import { ConnectButton } from "@rainbow-me/rainbowkit";

const API_URL = "http://localhost:4000"; // Should be in env

const ERC20_ABI = [
  {
    constant: false,
    inputs: [
      { name: "_to", type: "address" },
      { name: "_value", type: "uint256" },
    ],
    name: "transfer",
    outputs: [{ name: "", type: "bool" }],
    type: "function",
  },
] as const;

interface TokenDetail {
  contractAddress: string;
  decimals: number;
}

interface Coin {
  coin: string;
  networks: string[];
  name: string;
  hasMemo: boolean;
  tokenDetails?: Record<string, TokenDetail>;
}

const PaymentWidget = () => {
  const { widgetId } = useParams(); // widgetId is actually the wallet address in our simple implementation
  const { toast } = useToast();
  const [selectedToken, setSelectedToken] = useState("USDT");
  const [selectedNetwork, setSelectedNetwork] = useState("");
  const [shiftId, setShiftId] = useState<string | null>(null);

  const { isConnected, address } = useAccount();
  const { sendTransactionAsync } = useSendTransaction();
  const { writeContractAsync } = useWriteContract();
  const { switchChainAsync } = useSwitchChain();
  const currentChainId = useChainId();

  // Map network names to chain IDs
  const NETWORK_TO_CHAIN_ID: Record<string, number> = {
    ethereum: 1,
    arbitrum: 42161,
    optimism: 10,
    polygon: 137,
    base: 8453,
  };

  // 1. Fetch Widget Config
  const { data: config, isLoading: isConfigLoading, error: configError } = useQuery({
    queryKey: ["widget", widgetId],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/widget/${widgetId}`);
      if (!res.ok) throw new Error("Widget not found");
      return res.json();
    },
    enabled: !!widgetId,
    retry: false,
  });

  // 2. Fetch Supported Coins
  const { data: coins = [] } = useQuery<Coin[]>({
    queryKey: ["coins"],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/coins`);
      if (!res.ok) throw new Error("Failed to fetch coins");
      return res.json();
    },
  });

  const [amount, setAmount] = useState("");

  // Update amount when config loads
  if (config?.defaultAmount && !amount) {
    setAmount(config.defaultAmount);
  }

  // Filter coins to only show relevant ones (USDT, USDC, ETH, WBTC, DAI)
  const displayCoins = useMemo(() => {
    const allowed = ["USDT", "USDC", "ETH", "WBTC", "DAI"];
    return coins.filter((c) => allowed.includes(c.coin));
  }, [coins]);

  // Get networks for selected token
  const availableNetworks = useMemo(() => {
    const coin = coins.find((c) => c.coin === selectedToken);
    return coin ? coin.networks : [];
  }, [coins, selectedToken]);

  // Reset network when token changes
  if (selectedToken && availableNetworks.length > 0 && !availableNetworks.includes(selectedNetwork)) {
    // Default to ethereum if available, else first one
    if (availableNetworks.includes("ethereum")) {
      setSelectedNetwork("ethereum");
    } else {
      setSelectedNetwork(availableNetworks[0]);
    }
  }

  const handleTransaction = async (depositAddress: string, amountStr: string) => {
    const SUPPORTED_EVM_NETWORKS = ['ethereum', 'arbitrum', 'optimism', 'polygon', 'base'];

    if (!SUPPORTED_EVM_NETWORKS.includes(selectedNetwork)) {
      toast({
        title: "Manual Payment Required",
        description: `1-Click payment is not supported for ${selectedNetwork.toUpperCase()}. Please send funds manually.`
      });
      return;
    }

    try {
      if (!isConnected || !address) {
        toast({ title: "Please connect your wallet first" });
        return;
      }

      // Check and switch to the correct chain
      const requiredChainId = NETWORK_TO_CHAIN_ID[selectedNetwork];
      if (!requiredChainId) {
        throw new Error(`Unsupported network: ${selectedNetwork}`);
      }

      if (currentChainId !== requiredChainId) {
        toast({ title: "Switching network...", description: `Please approve the network switch to ${selectedNetwork.toUpperCase()}` });
        await switchChainAsync({ chainId: requiredChainId });
      }

      if (selectedToken === 'ETH') {
        await sendTransactionAsync({
          to: depositAddress as `0x${string}`,
          value: parseEther(amountStr),
          account: address,
          gas: BigInt(21000), // Standard ETH transfer gas limit
        });
      } else {
        // Find contract address
        const coinData = coins.find(c => c.coin === selectedToken);
        const tokenDetails = coinData?.tokenDetails?.[selectedNetwork];

        if (!tokenDetails?.contractAddress) {
          throw new Error(`Contract address not found for ${selectedToken} on ${selectedNetwork}`);
        }

        await writeContractAsync({
          address: tokenDetails.contractAddress as `0x${string}`,
          abi: ERC20_ABI,
          functionName: 'transfer',
          args: [depositAddress as `0x${string}`, parseUnits(amountStr, tokenDetails.decimals)],
          account: address,
          gas: BigInt(100000), // Reasonable gas limit for ERC20 transfer
        });
      }
      toast({ title: "Transaction sent!", description: "Please wait for confirmation." });
    } catch (err: any) {
      console.error("Transaction error:", err);
      // Don't show error if user rejected
      if (!err.message.includes("User rejected")) {
        toast({ variant: "destructive", title: "Transaction failed", description: err.message });
      }
    }
  };

  // 3. Create Shift Mutation
  const createShiftMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_URL}/shift/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          freelancerWallet: widgetId,
          depositCoin: selectedToken,
          depositNetwork: selectedNetwork,
          usdAmount: parseFloat(amount), // Send USD amount, backend converts to token
        }),
      });
      if (!res.ok) {
        const error = await res.json();
        // Handle nested SideShift error format: { message: { error: { message: "..." } } }
        const errorMessage =
          error.message?.error?.message ||
          error.message ||
          error.error?.message ||
          "Failed to create shift";
        throw new Error(errorMessage);
      }
      return res.json();
    },
    onSuccess: async (data) => {
      setShiftId(data.shiftId);
      const tokenAmt = data.tokenAmount?.toString() || amount;
      toast({
        title: "Payment initiated",
        description: `Sending ${tokenAmt} ${selectedToken} ($${amount})...`
      });

      // Trigger wallet transaction with the calculated token amount
      if (data.depositAddress && data.tokenAmount) {
        await handleTransaction(data.depositAddress, data.tokenAmount.toString());
      }
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Failed to initiate payment",
        description: error.message
      });
    },
  });

  // 4. Poll Shift Status
  const { data: shiftStatus } = useQuery({
    queryKey: ["shift", shiftId],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/shift/${shiftId}`);
      if (!res.ok) throw new Error("Failed to fetch status");
      return res.json();
    },
    enabled: !!shiftId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "completed" || status === "expired" ? false : 5000;
    },
  });

  const copyAddress = () => {
    if (createShiftMutation.data?.depositAddress) {
      navigator.clipboard.writeText(createShiftMutation.data.depositAddress);
      toast({ title: "Address copied" });
    }
  };

  if (isConfigLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (configError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="p-8 text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h1 className="text-xl font-bold mb-2">Widget Not Found</h1>
          <p className="text-muted-foreground">
            The payment widget you are looking for does not exist or has been disabled.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-secondary/30">
      <Card className="w-full max-w-md p-8 shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold mb-2">Payment Request</h1>
          <p className="text-muted-foreground mb-1">Pay to: {config.walletAddress.slice(0, 6)}...{config.walletAddress.slice(-4)}</p>
          <div className="flex justify-center mt-4">
            <ConnectButton showBalance={false} />
          </div>
        </div>

        {!shiftId ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Amount ({config.payoutCoin})</Label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-muted-foreground">$</span>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-7"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Token</Label>
                <Select value={selectedToken} onValueChange={setSelectedToken}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {displayCoins.map((coin) => (
                      <SelectItem key={coin.coin} value={coin.coin}>
                        {coin.coin}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Network</Label>
                <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select network" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableNetworks.map((network) => (
                      <SelectItem key={network} value={network}>
                        {network.toUpperCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              onClick={() => createShiftMutation.mutate()}
              className="w-full"
              size="lg"
              disabled={createShiftMutation.isPending || !amount || !selectedNetwork}
            >
              {createShiftMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wallet className="mr-2 h-4 w-4" />
              )}
              Pay Now
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-secondary p-6 rounded-lg text-center relative overflow-hidden">
              {shiftStatus?.status === "completed" && (
                <div className="absolute inset-0 bg-success/10 flex items-center justify-center backdrop-blur-sm z-10">
                  <div className="text-center">
                    <CheckCircle className="h-16 w-16 text-success mx-auto mb-2" />
                    <p className="font-bold text-success text-lg">Payment Complete!</p>
                  </div>
                </div>
              )}

              <div className="h-48 w-48 mx-auto bg-white rounded-lg flex items-center justify-center mb-4 p-2">
                {createShiftMutation.data?.depositAddress ? (
                  <QRCode
                    value={createShiftMutation.data.depositAddress}
                    size={176}
                    level="H"
                    bgColor="#ffffff"
                    fgColor="#000000"
                    style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                  />
                ) : (
                  <div className="text-center text-muted-foreground">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                    <p className="text-xs">Generating QR...</p>
                  </div>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-2">Scan QR code to pay</p>

              {shiftStatus && (
                <div className="mt-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${shiftStatus.status === 'waiting' ? 'bg-yellow-100 text-yellow-800' :
                    shiftStatus.status === 'pending' ? 'bg-blue-100 text-blue-800' :
                      shiftStatus.status === 'completed' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                    }`}>
                    Status: {shiftStatus.status.toUpperCase()}
                  </span>
                </div>
              )}
            </div>

            <div>
              <Label className="text-sm text-muted-foreground">Deposit Address ({selectedNetwork.toUpperCase()})</Label>
              <div className="flex gap-2 mt-2">
                <div className="flex-1 bg-secondary p-3 rounded-lg">
                  <p className="font-mono text-xs break-all">{createShiftMutation.data?.depositAddress}</p>
                </div>
                <Button size="icon" variant="outline" onClick={copyAddress}>
                  <Copy className="h-4 w-4 fill-foreground" />
                </Button>
              </div>
            </div>

            <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
              <p className="text-sm">
                Send <span className="font-bold">{createShiftMutation.data?.tokenAmount} {selectedToken}</span> on <span className="font-bold">{selectedNetwork.toUpperCase()}</span> to the address above.
                Payment will be confirmed automatically.
              </p>
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleTransaction(createShiftMutation.data?.depositAddress, createShiftMutation.data?.tokenAmount?.toString() || amount)}
            >
              <Wallet className="mr-2 h-4 w-4" />
              Retry Wallet Payment
            </Button>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-border text-center">
          <p className="text-xs text-muted-foreground">
            Powered by AutoShift & SideShift.ai
          </p>
        </div>
      </Card>
    </div>
  );
};

export default PaymentWidget;
