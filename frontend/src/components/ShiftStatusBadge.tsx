import { ShiftStatus } from '@/types/shift';
import {
    Clock,
    ArrowDown,
    Loader2,
    CheckCircle,
    XCircle,
    ArrowLeft
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ShiftStatusBadgeProps {
    status: ShiftStatus;
    className?: string;
}

const statusConfig = {
    [ShiftStatus.CREATED]: {
        label: 'Created',
        color: 'bg-gray-100 text-gray-800 border-gray-300',
        icon: Clock
    },
    [ShiftStatus.AWAITING_DEPOSIT]: {
        label: 'Awaiting Deposit',
        color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
        icon: Clock
    },
    [ShiftStatus.DEPOSIT_DETECTED]: {
        label: 'Deposit Detected',
        color: 'bg-blue-100 text-blue-800 border-blue-300',
        icon: ArrowDown
    },
    [ShiftStatus.SETTLING]: {
        label: 'Settling',
        color: 'bg-blue-100 text-blue-800 border-blue-300',
        icon: Loader2
    },
    [ShiftStatus.SETTLED]: {
        label: 'Settled',
        color: 'bg-green-100 text-green-800 border-green-300',
        icon: CheckCircle
    },
    [ShiftStatus.FAILED]: {
        label: 'Failed',
        color: 'bg-red-100 text-red-800 border-red-300',
        icon: XCircle
    },
    [ShiftStatus.REFUNDED]: {
        label: 'Refunded',
        color: 'bg-orange-100 text-orange-800 border-orange-300',
        icon: ArrowLeft
    }
};

export const ShiftStatusBadge = ({ status, className }: ShiftStatusBadgeProps) => {
    const config = statusConfig[status];
    const Icon = config.icon;
    const isAnimated = status === ShiftStatus.SETTLING;

    return (
        <Badge
            variant="outline"
            className={cn(
                'px-3 py-1 text-xs font-medium border',
                config.color,
                className
            )}
        >
            <Icon className={cn('mr-1.5 h-3 w-3', isAnimated && 'animate-spin')} />
            {config.label}
        </Badge>
    );
};
