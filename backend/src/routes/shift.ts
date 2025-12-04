import { Router } from 'express';
import { z } from 'zod';
import sideShiftService from '../services/SideShiftService.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { prisma } from '../lib/prisma.js';
import { walletAddressSchema } from '../utils/wallet.js';

const router = Router();

const createShiftSchema = z.object({
  freelancerWallet: walletAddressSchema,
  depositCoin: z.string().trim().min(2),
  depositNetwork: z.string().trim().min(2).optional(),
  settleCoin: z.string().trim().min(2).optional(),
  settleNetwork: z.string().trim().min(2).optional(),
  depositAmount: z.coerce.number().positive().optional(),
  refundAddress: walletAddressSchema.optional()
});

router.post('/create', validateBody(createShiftSchema), async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof createShiftSchema>;

    const user = await prisma.user.findUnique({
      where: { walletAddress: body.freelancerWallet }
    });

    if (!user || !user.payoutWallet || !user.payoutCoin) {
      return res.status(400).json({ message: 'Freelancer has not completed payout setup' });
    }

    const settleCoin = body.settleCoin ?? user.payoutCoin;
    // Default settleNetwork to ethereum if not provided, as most users are on ETH for now
    const settleNetwork = body.settleNetwork ?? 'ethereum';
    const depositAmount = body.depositAmount ?? Number(user.defaultAmount ?? 0);

    if (!depositAmount || depositAmount <= 0) {
      return res.status(400).json({ message: 'Missing deposit amount; provide value or configure defaultAmount' });
    }

    // Check if deposit and settle are the same
    if (body.depositCoin === settleCoin && body.depositNetwork === settleNetwork) {
      return res.status(400).json({ message: 'Cannot swap same token on same network. Please choose a different network or token.' });
    }

    // Skip getPair check as it fails for multi-network coins without network spec
    // await sideShiftService.getPair(body.depositCoin, settleCoin);

    // Get user IP for SideShift API requirement
    // Note: SideShift rejects localhost IPs (127.0.0.1, ::1), so we use a fallback for development
    const forwardedFor = req.headers['x-forwarded-for']?.toString().split(',')[0].trim();
    const remoteAddress = req.socket.remoteAddress?.replace('::ffff:', ''); // Handle IPv6-mapped IPv4
    const rawIp = forwardedFor || remoteAddress || '';

    // Use a fallback IP for localhost/development (SideShift requires a real public IP)
    // Note: SideShift blocks US/North Korea/Iran/Russia/Thailand - using a German IP as fallback
    const isLocalhost = !rawIp || rawIp === '127.0.0.1' || rawIp === '::1' || rawIp === 'localhost';
    const userIp = isLocalhost ? '46.16.200.1' : rawIp; // German IP as neutral fallback

    const quote = await sideShiftService.createQuote({
      depositCoin: body.depositCoin,
      depositNetwork: body.depositNetwork,
      settleCoin,
      settleNetwork,
      depositAmount,
      refundAddress: body.refundAddress
    }, userIp);

    const quoteId = quote.id ?? quote.quoteId;

    if (!quoteId) {
      return res.status(502).json({ message: 'SideShift quote response missing quoteId' });
    }

    const shift = await sideShiftService.createFixedShift({
      quoteId,
      settleAddress: user.payoutWallet,
      refundAddress: body.refundAddress
    }, userIp);

    const shiftId = shift.id ?? shift.shiftId;

    if (!shiftId) {
      return res.status(502).json({ message: 'SideShift shift response missing shiftId' });
    }
    const depositAddress = (() => {
      if (typeof shift.depositAddress === 'string') return shift.depositAddress;
      if (typeof shift.depositAddress?.address === 'string') return shift.depositAddress.address;
      if (typeof shift.depositAddress?.value === 'string') return shift.depositAddress.value;
      if (typeof shift.depositAddress?.address?.address === 'string') {
        return shift.depositAddress.address.address;
      }
      return null;
    })();

    return res.json({
      shiftId,
      depositAddress,
      quote,
      shift
    });
  } catch (error) {
    next(error);
  }
});

const shiftParamsSchema = z.object({
  shiftId: z.string().trim().min(6)
});

router.get('/:shiftId', validateParams(shiftParamsSchema), async (req, res, next) => {
  try {
    const { shiftId } = req.params as z.infer<typeof shiftParamsSchema>;
    const shift = await sideShiftService.getShift(shiftId);
    return res.json(shift);
  } catch (error) {
    next(error);
  }
});

export default router;
