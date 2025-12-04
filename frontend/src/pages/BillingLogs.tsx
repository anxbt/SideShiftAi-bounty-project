import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const BillingLogs = () => {
  // Mock data
  const logs = [
    {
      id: "sub_1",
      timestamp: "2024-01-15 14:30:00",
      amount: "$500",
      token: "USDT",
      status: "completed",
    },
    {
      id: "sub_2",
      timestamp: "2024-01-14 10:15:00",
      amount: "$1,200",
      token: "USDC",
      status: "completed",
    },
    {
      id: "sub_3",
      timestamp: "2024-01-13 16:45:00",
      amount: "$750",
      token: "ETH",
      status: "completed",
    },
    {
      id: "sub_4",
      timestamp: "2024-01-12 09:20:00",
      amount: "$300",
      token: "USDT",
      status: "failed",
    },
    {
      id: "sub_5",
      timestamp: "2024-01-11 13:10:00",
      amount: "$2,500",
      token: "BTC",
      status: "completed",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-success/10 text-success";
      case "waiting":
        return "bg-muted text-muted-foreground";
      case "failed":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Billing Logs</h1>
          <p className="text-muted-foreground mt-1">View all payment transactions</p>
        </div>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subscription ID</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Token</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-sm">{log.id}</TableCell>
                  <TableCell className="text-muted-foreground">{log.timestamp}</TableCell>
                  <TableCell className="font-semibold">{log.amount}</TableCell>
                  <TableCell>{log.token}</TableCell>
                  <TableCell>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(log.status)}`}>
                      {log.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </main>
    </div>
  );
};

export default BillingLogs;
