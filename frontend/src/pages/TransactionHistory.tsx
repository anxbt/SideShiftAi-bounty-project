import { useState } from 'react';
import { Loader2, XCircle, Filter } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { TransactionHistoryTable } from '@/components/TransactionHistoryTable';
import { useUserShifts } from '@/hooks/useUserShifts';
import { useAuth } from '@/context/AuthContext';
import { ShiftStatus } from '@/types/shift';

const TransactionHistory = () => {
    const { user } = useAuth();
    const { data: shifts, isLoading, error } = useUserShifts(user?.id);
    const [statusFilter, setStatusFilter] = useState<string>('all');

    const filteredShifts = shifts ? shifts.filter(shift => {
        if (statusFilter === 'all') return true;
        if (statusFilter === 'pending') {
            return shift.status === ShiftStatus.AWAITING_DEPOSIT ||
                shift.status === ShiftStatus.DEPOSIT_DETECTED ||
                shift.status === ShiftStatus.SETTLING;
        }
        if (statusFilter === 'completed') return shift.status === ShiftStatus.SETTLED;
        if (statusFilter === 'failed') {
            return shift.status === ShiftStatus.FAILED || shift.status === ShiftStatus.REFUNDED;
        }
        return true;
    }) : [];

    if (isLoading) {
        return (
            <div className="min-h-screen bg-secondary/30 p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header Skeleton */}
                    <div className="flex items-center justify-between">
                        <div>
                            <Skeleton className="h-9 w-64 mb-2" />
                            <Skeleton className="h-5 w-48" />
                        </div>
                        <Skeleton className="h-10 w-[180px]" />
                    </div>

                    {/* Table Skeleton */}
                    <Card>
                        <CardHeader>
                            <CardTitle><Skeleton className="h-6 w-48" /></CardTitle>
                            <CardDescription><Skeleton className="h-4 w-64" /></CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="flex items-center gap-4 p-4 border rounded-lg">
                                        <Skeleton className="h-10 w-32" />
                                        <Skeleton className="h-10 w-24" />
                                        <Skeleton className="h-10 w-24" />
                                        <Skeleton className="h-10 flex-1" />
                                        <Skeleton className="h-8 w-28" />
                                        <Skeleton className="h-8 w-8" />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Card className="p-8 text-center max-w-md">
                    <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                    <h1 className="text-xl font-bold mb-2">Error Loading History</h1>
                    <p className="text-muted-foreground">Failed to load your transaction history</p>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-secondary/30 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Transaction History</h1>
                        <p className="text-muted-foreground">
                            All your cryptocurrency swaps ({shifts?.length || 0} total)
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Transactions</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="failed">Failed/Refunded</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Full Transaction Table */}
                <TransactionHistoryTable
                    shifts={filteredShifts}
                    title={`${statusFilter === 'all' ? 'All' : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)} Transactions`}
                    description={`Showing ${filteredShifts.length} ${statusFilter === 'all' ? '' : statusFilter} transaction${filteredShifts.length !== 1 ? 's' : ''}`}
                />
            </div>
        </div>
    );
};

export default TransactionHistory;
