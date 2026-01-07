export enum ShiftStatus {
    CREATED = 'CREATED',
    AWAITING_DEPOSIT = 'AWAITING_DEPOSIT',
    DEPOSIT_DETECTED = 'DEPOSIT_DETECTED',
    SETTLING = 'SETTLING',
    SETTLED = 'SETTLED',
    FAILED = 'FAILED',
    REFUNDED = 'REFUNDED'
}

/**
 * Maps SideShift API status to our internal ShiftStatus enum
 * SideShift statuses: waiting, pending, processing, reviewing, settled, refunded, expired
 */
export function mapSideShiftStatus(sideShiftStatus: string): ShiftStatus {
    switch (sideShiftStatus.toLowerCase()) {
        case 'waiting':
            return ShiftStatus.AWAITING_DEPOSIT;
        case 'pending':
        case 'processing':
            return ShiftStatus.DEPOSIT_DETECTED;
        case 'reviewing':
            return ShiftStatus.SETTLING;
        case 'settled':
        case 'completed':
            return ShiftStatus.SETTLED;
        case 'refunded':
            return ShiftStatus.REFUNDED;
        case 'expired':
        case 'failed':
            return ShiftStatus.FAILED;
        default:
            return ShiftStatus.CREATED;
    }
}

export interface ShiftResponse {
    id: string;
    status: string;
    depositAddress: string | { address: string } | { value: string } | { address: { address: string } };
    settleAddress: string;
    depositCoin: string;
    settleCoin: string;
    depositAmount: string;
    settleAmount?: string;
    depositHash?: string;
    settleHash?: string;
    depositReceivedAt?: string;
    settledAt?: string;
    expiresAt?: string;
    createdAt: string;
    updatedAt: string;
}
