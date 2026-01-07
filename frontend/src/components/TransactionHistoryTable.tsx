import { useState } from 'react';
import { Shift, ShiftStatus } from '@/types/shift';
import { ShiftStatusBadge } from './ShiftStatusBadge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';

interface TransactionHistoryTableProps {
    shifts: Shift[];
    limit?: number;
    title?: string;
    description?: string;
}

export const TransactionHistoryTable = ({
    shifts,
    limit,
    title = "Transaction History",
    description = "Your recent cryptocurrency swaps"
}: TransactionHistoryTableProps) => {
    const [expandedRow, setExpandedRow] = useState<string | null>(null);

    const displayShifts = limit ? shifts.slice(0, limit) : shifts;

    const formatAmount = (amount: string | number) => {
        const num = typeof amount === 'string' ? parseFloat(amount) : amount;
        return num.toFixed(6);
    };

    const getExplorerUrl = (hash: string, network: string) => {
        const explorers: Record<string, string> = {
            ethereum: 'https://etherscan.io/tx',
            arbitrum: 'https://arbiscan.io/tx',
            optimism: 'https://optimistic.etherscan.io/tx',
            polygon: 'https://polygonscan.com/tx',
            base: 'https://basescan.org/tx',
        };
        return `${explorers[network] || explorers.ethereum}/${hash}`;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
                {displayShifts.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        No transactions yet
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>From</TableHead>
                                    <TableHead>To</TableHead>
                                    <TableHead className="text-right">Amount</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {displayShifts.map((shift) => (
                                    <>
                                        <TableRow
                                            key={shift.id}
                                            className="cursor-pointer hover:bg-muted/50"
                                            onClick={() => setExpandedRow(expandedRow === shift.id ? null : shift.id)}
                                        >
                                            <TableCell className="font-medium">
                                                {format(new Date(shift.createdAt), 'MMM d, yyyy HH:mm')}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold">{shift.depositCoin}</span>
                                                    <Badge variant="outline" className="text-xs">
                                                        {shift.depositNetwork.toUpperCase()}
                                                    </Badge>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold">{shift.settleCoin}</span>
                                                    <Badge variant="outline" className="text-xs">
                                                        {shift.settleNetwork.toUpperCase()}
                                                    </Badge>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="text-sm">
                                                    <div>{formatAmount(shift.depositAmount)} {shift.depositCoin}</div>
                                                    {shift.settleAmount && (
                                                        <div className="text-muted-foreground text-xs">
                                                            → {formatAmount(shift.settleAmount)} {shift.settleCoin}
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <ShiftStatusBadge status={shift.status} />
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setExpandedRow(expandedRow === shift.id ? null : shift.id);
                                                    }}
                                                >
                                                    {expandedRow === shift.id ? (
                                                        <ChevronUp className="h-4 w-4" />
                                                    ) : (
                                                        <ChevronDown className="h-4 w-4" />
                                                    )}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                        {expandedRow === shift.id && (
                                            <TableRow>
                                                <TableCell colSpan={6} className="bg-muted/30">
                                                    <div className="p-4 space-y-3">
                                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                                            <div>
                                                                <span className="text-muted-foreground">SideShift ID:</span>
                                                                <p className="font-mono text-xs break-all">{shift.shiftId}</p>
                                                            </div>
                                                            <div>
                                                                <span className="text-muted-foreground">Deposit Address:</span>
                                                                <p className="font-mono text-xs break-all">{shift.depositAddress}</p>
                                                            </div>
                                                            <div>
                                                                <span className="text-muted-foreground">Settle Address:</span>
                                                                <p className="font-mono text-xs break-all">{shift.settleAddress}</p>
                                                            </div>
                                                            <div>
                                                                <span className="text-muted-foreground">Created:</span>
                                                                <p className="text-xs">{format(new Date(shift.createdAt), 'PPpp')}</p>
                                                            </div>
                                                        </div>

                                                        {(shift.depositHash || shift.settleHash) && (
                                                            <div className="flex gap-3 pt-2 border-t">
                                                                {shift.depositHash && (
                                                                    <a
                                                                        href={getExplorerUrl(shift.depositHash, shift.depositNetwork)}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                                                                        onClick={(e) => e.stopPropagation()}
                                                                    >
                                                                        View Deposit Tx <ExternalLink className="h-3 w-3" />
                                                                    </a>
                                                                )}
                                                                {shift.settleHash && (
                                                                    <a
                                                                        href={getExplorerUrl(shift.settleHash, shift.settleNetwork)}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                                                                        onClick={(e) => e.stopPropagation()}
                                                                    >
                                                                        View Settlement Tx <ExternalLink className="h-3 w-3" />
                                                                    </a>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
