import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { prisma } from '../lib/prisma.js';
import { walletAddressSchema } from '../utils/wallet.js';

const router = Router();

const userSetupSchema = z.object({
  payoutWallet: walletAddressSchema,
  payoutCoin: z.string().trim().min(2, 'payoutCoin is required'),
  payoutNetwork: z.string().trim().min(2, 'payoutNetwork is required'),
  defaultAmount: z.coerce.number().positive('defaultAmount must be positive').max(1_000_000).optional(),
  discordWebhookUrl: z.string().url().optional().or(z.literal(''))
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({
      id: user.id,
      walletAddress: user.walletAddress,
      username: user.username,
      payoutWallet: user.payoutWallet,
      payoutCoin: user.payoutCoin,
      payoutNetwork: user.payoutNetwork,
      defaultAmount: user.defaultAmount?.toString() ?? null,
      discordWebhookUrl: user.discordWebhookUrl ?? null
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return next({ status: 404, message: 'User not found' });
    }
    next(error);
  }
});

router.post('/setup', requireAuth, validateBody(userSetupSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const body = req.body as z.infer<typeof userSetupSchema>;

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        payoutWallet: body.payoutWallet,
        payoutCoin: body.payoutCoin,
        payoutNetwork: body.payoutNetwork,
        defaultAmount: body.defaultAmount ?? null,
        discordWebhookUrl: body.discordWebhookUrl || null
      }
    });

    return res.json({
      id: user.id,
      walletAddress: user.walletAddress,
      payoutWallet: user.payoutWallet,
      payoutCoin: user.payoutCoin,
      payoutNetwork: user.payoutNetwork,
      defaultAmount: user.defaultAmount?.toString() ?? null,
      discordWebhookUrl: user.discordWebhookUrl ?? null
    });
  } catch (error) {
    next(error);
  }
});

export default router;
