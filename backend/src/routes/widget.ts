import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { validateParams } from '../middleware/validate.js';
import { walletAddressSchema } from '../utils/wallet.js';

const router = Router();

const widgetParamsSchema = z.object({
  wallet: walletAddressSchema
});

router.get('/:wallet', validateParams(widgetParamsSchema), async (req, res, next) => {
  try {
    const { wallet } = req.params as z.infer<typeof widgetParamsSchema>;

    const user = await prisma.user.findUnique({
      where: { walletAddress: wallet }
    });

    if (!user || !user.payoutWallet || !user.payoutCoin) {
      return res.status(404).json({ message: 'Widget not configured for this wallet' });
    }

    return res.json({
      walletAddress: user.walletAddress,
      payoutWallet: user.payoutWallet,
      payoutCoin: user.payoutCoin,
      defaultAmount: user.defaultAmount?.toString() ?? null
    });
  } catch (error) {
    next(error);
  }
});

export default router;
