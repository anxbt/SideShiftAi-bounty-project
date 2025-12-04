import { Router } from 'express';
import sideShiftService from '../services/SideShiftService.js';

const router = Router();

router.get('/', async (req, res, next) => {
    try {
        const coins = await sideShiftService.getCoins();
        return res.json(coins);
    } catch (error) {
        next(error);
    }
});

export default router;
