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
  usdAmount: z.coerce.number().positive().optional(), // Amount in USD
  depositAmount: z.coerce.number().positive().optional(), // Direct token amount (legacy)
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
    // Use user's configured payoutNetwork, fallback to ethereum only if nothing is set
    const settleNetwork = body.settleNetwork ?? user.payoutNetwork ?? 'ethereum';
    const depositNetwork = body.depositNetwork ?? 'ethereum';

    // Calculate deposit amount - prefer usdAmount, fallback to direct depositAmount
    let depositAmount: number;
    let rateInfo: { rate: string; min: string; max: string } | null = null;

    if (body.usdAmount && body.usdAmount > 0) {
      // Convert USD to token amount using SideShift rate
      const calcResult = await sideShiftService.calcDepositFromUsd(
        body.depositCoin,
        depositNetwork,
        settleCoin,
        settleNetwork,
        body.usdAmount
      );
      depositAmount = calcResult.depositAmount;
      rateInfo = { rate: calcResult.rate, min: calcResult.min, max: calcResult.max };
      console.log(`USD conversion: $${body.usdAmount} -> ${depositAmount} ${body.depositCoin} (rate: ${calcResult.rate})`);
    } else if (body.depositAmount && body.depositAmount > 0) {
      // Use direct token amount (legacy support)
      depositAmount = body.depositAmount;
    } else if (user.defaultAmount && Number(user.defaultAmount) > 0) {
      // Use default amount as USD
      const calcResult = await sideShiftService.calcDepositFromUsd(
        body.depositCoin,
        depositNetwork,
        settleCoin,
        settleNetwork,
        Number(user.defaultAmount)
      );
      depositAmount = calcResult.depositAmount;
      rateInfo = { rate: calcResult.rate, min: calcResult.min, max: calcResult.max };
    } else {
      return res.status(400).json({ message: 'Missing amount; provide usdAmount or configure defaultAmount' });
    }

    // Check if deposit and settle are the same
    if (body.depositCoin === settleCoin && depositNetwork === settleNetwork) {
      return res.status(400).json({ message: 'Cannot swap same token on same network. Please choose a different network or token.' });
    }

    // Get user IP for SideShift API requirement
    const forwardedFor = req.headers['x-forwarded-for']?.toString().split(',')[0].trim();
    const remoteAddress = req.socket.remoteAddress?.replace('::ffff:', '');
    const rawIp = forwardedFor || remoteAddress || '';

    // Use a fallback IP for localhost/development
    const isLocalhost = !rawIp || rawIp === '127.0.0.1' || rawIp === '::1' || rawIp === 'localhost';
    const userIp = isLocalhost ? '46.16.200.1' : rawIp;

    const quote = await sideShiftService.createQuote({
      depositCoin: body.depositCoin,
      depositNetwork,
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
      tokenAmount: depositAmount,
      rateInfo,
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
