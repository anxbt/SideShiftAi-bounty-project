import { Router } from 'express';
import priceService from '../services/PriceService.js';

const router = Router();

// Get price for a single token
router.get('/:symbol', async (req, res, next) => {
    try {
        const { symbol } = req.params;
        const price = await priceService.getUsdPrice(symbol);
        return res.json({ symbol: symbol.toUpperCase(), price });
    } catch (error) {
        next(error);
    }
});

// Convert USD to token amount
router.get('/convert/:symbol', async (req, res, next) => {
    try {
        const { symbol } = req.params;
        const usd = parseFloat(req.query.usd as string);

        if (isNaN(usd) || usd <= 0) {
            return res.status(400).json({ message: 'Invalid USD amount' });
        }

        const tokenAmount = await priceService.usdToToken(usd, symbol);
        const price = await priceService.getUsdPrice(symbol);

        return res.json({
            symbol: symbol.toUpperCase(),
            usdAmount: usd,
            tokenAmount,
            price
        });
    } catch (error) {
        next(error);
    }
});

export default router;
