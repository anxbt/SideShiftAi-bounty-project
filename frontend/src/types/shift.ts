export enum ShiftStatus {
    CREATED = 'CREATED',
    AWAITING_DEPOSIT = 'AWAITING_DEPOSIT',
    DEPOSIT_DETECTED = 'DEPOSIT_DETECTED',
    SETTLING = 'SETTLING',
    SETTLED = 'SETTLED',
    FAILED = 'FAILED',
    REFUNDED = 'REFUNDED'
}

export interface Shift {
    id: string;
    shiftId: string;
    depositCoin: string;
    depositNetwork: string;
    settleCoin: string;
    settleNetwork: string;
    depositAddress: string;
    settleAddress: string;
    depositAmount: string;
    settleAmount?: string;
    status: ShiftStatus;
    sideShiftStatus?: string;
    depositHash?: string;
    settleHash?: string;
    createdAt: string;
    updatedAt: string;
    depositAt?: string;
    settledAt?: string;
    errorMessage?: string;
}
