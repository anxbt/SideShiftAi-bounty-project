import { useQuery } from '@tanstack/react-query';
import { Shift } from '@/types/shift';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const useUserShifts = (userId?: string) => {
    return useQuery<Shift[]>({
        queryKey: ['shifts', userId],
        queryFn: async () => {
            if (!userId) throw new Error('User ID required');

            const res = await fetch(`${API_URL}/shift/user/${userId}`);
            if (!res.ok) {
                throw new Error('Failed to fetch shifts');
            }
            return res.json();
        },
        enabled: !!userId,
        staleTime: 30000, // 30 seconds
    });
};
