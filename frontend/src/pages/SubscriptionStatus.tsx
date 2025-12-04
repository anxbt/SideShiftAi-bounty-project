import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { useParams } from "react-router-dom";
import { CheckCircle, Clock, XCircle, Loader } from "lucide-react";

const SubscriptionStatus = () => {
  const { subscriptionId } = useParams();

  // Mock data
  const subscription = {
    id: subscriptionId,
    status: "completed", // waiting, received, completed, failed
    amount: "$500",
    token: "USDT",
    freelancerName: "John Doe",
    title: "Web Design Services",
    timestamp: "2024-01-15 14:30:00",
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "waiting":
        return {
          icon: Clock,
          label: "Waiting for Payment",
          color: "bg-muted text-muted-foreground",
        };
      case "received":
        return {
          icon: Loader,
          label: "Payment Received",
          color: "bg-warning/10 text-warning",
        };
      case "completed":
        return {
          icon: CheckCircle,
          label: "Completed",
          color: "bg-success/10 text-success",
        };
      case "failed":
        return {
          icon: XCircle,
          label: "Failed",
          color: "bg-destructive/10 text-destructive",
        };
      default:
        return {
          icon: Clock,
          label: "Unknown",
          color: "bg-muted text-muted-foreground",
        };
    }
  };

  const statusConfig = getStatusConfig(subscription.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Payment Status</h1>
          <p className="text-muted-foreground mt-1">Track your payment progress</p>
        </div>

        <Card className="p-8">
          <div className="text-center mb-8">
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${statusConfig.color} mb-4`}>
              <StatusIcon className="h-5 w-5 fill-current" />
              <span className="font-medium">{statusConfig.label}</span>
            </div>
            <h2 className="text-2xl font-bold mb-2">{subscription.title}</h2>
            <p className="text-muted-foreground">{subscription.freelancerName}</p>
          </div>

          <div className="space-y-4 border-t border-border pt-6">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subscription ID</span>
              <span className="font-mono text-sm">{subscription.id}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-semibold">{subscription.amount}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Token</span>
              <span className="font-semibold">{subscription.token}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Timestamp</span>
              <span className="text-sm">{subscription.timestamp}</span>
            </div>
          </div>

          {subscription.status === "completed" && (
            <div className="mt-6 p-4 bg-success/10 border border-success/20 rounded-lg">
              <p className="text-sm text-success">
                Payment successfully completed. The freelancer has been notified.
              </p>
            </div>
          )}

          {subscription.status === "waiting" && (
            <div className="mt-6 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                Waiting for payment confirmation. This may take a few minutes.
              </p>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default SubscriptionStatus;
