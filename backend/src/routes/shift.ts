import { Router } from 'express';
import { z } from 'zod';
import sideShiftService from '../services/SideShiftService.js';
import discordService from '../services/DiscordService.js';
import { zeroExService } from '../services/ZeroExService.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { prisma } from '../lib/prisma.js';
import { walletAddressSchema } from '../utils/wallet.js';
import { ShiftStatus, mapSideShiftStatus } from '../types/shift.js';

const router = Router();

const createShiftSchema = z.object({
  freelancerWallet: walletAddressSchema,
  depositCoin: z.string().trim().min(2),
  depositNetwork: z.string().trim().min(2).optional(),
  settleCoin: z.string().trim().min(2).optional(),
  settleNetwork: z.string().trim().min(2).optional(),
  usdAmount: z.coerce.number().positive().optional(), // Amount in USD
  depositAmount: z.coerce.number().positive().optional(), // Direct token amount (legacy)
  refundAddress: walletAddressSchema.optional(),
  payerWallet: walletAddressSchema.optional() // Required for 1inch swaps
});

router.post('/create', validateBody(createShiftSchema), async (req, res, next) => {
  try {
    console.log('[SHIFT CREATE] Request body:', JSON.stringify(req.body, null, 2));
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

    console.log(`[ROUTING DEBUG] depositNetwork: "${depositNetwork}", settleNetwork: "${settleNetwork}", depositCoin: "${body.depositCoin}", settleCoin: "${settleCoin}", payerWallet: "${body.payerWallet}"`);

    // SMART ROUTING LOGIC - Check BEFORE calculating amounts
    // 1. Same Network -> Use 1inch
    // 2. Different Network -> Use SideShift

    if (depositNetwork === settleNetwork) {
      // SAME-CHAIN ROUTING (1inch or Direct Transfer)

      // For 1inch, we need the USD amount converted to token amount
      // Use a simple conversion: $1 ≈ 1 USDC/USDT for stablecoins
      let depositAmount: number;
      if (body.usdAmount && body.usdAmount > 0) {
        depositAmount = body.usdAmount; // For now, assume 1:1 for stablecoins
      } else if (body.depositAmount && body.depositAmount > 0) {
        depositAmount = body.depositAmount;
      } else if (user.defaultAmount && Number(user.defaultAmount) > 0) {
        depositAmount = Number(user.defaultAmount);
      } else {
        return res.status(400).json({ message: 'Missing amount; provide usdAmount or configure defaultAmount' });
      }

      if (body.depositCoin === settleCoin) {
        // Same coin same network = Direct Transfer
        // Create a shift record marked as SETTLED immediately
        const shift = await prisma.shift.create({
          data: {
            userId: user.id,
            depositCoin: body.depositCoin,
            depositNetwork: depositNetwork,
            depositAmount: depositAmount.toString(),
            settleCoin: settleCoin,
            settleNetwork: settleNetwork,
            settleAddress: user.payoutWallet,
            status: 'SETTLED', // Direct transfers are immediately settled
            sideShiftId: `DIRECT_${Date.now()}`, // Unique ID for direct transfers
          }
        });

        // Trigger Discord webhook notification
        if (user.discordWebhookUrl) {
          try {
            await discordService.sendPaymentNotification(
              user.discordWebhookUrl,
              {
                amount: depositAmount.toString(),
                coin: body.depositCoin,
                network: depositNetwork,
                type: 'Direct Transfer',
                txId: shift.id
              }
            );
          } catch (error) {
            console.error('Discord webhook failed for direct transfer:', error);
            // Don't fail the payment if webhook fails
          }
        }

        return res.json({
          type: 'DIRECT_TRANSFER',
          depositAddress: user.payoutWallet,
          tokenAmount: depositAmount,
          coin: body.depositCoin,
          network: depositNetwork,
          shiftId: shift.id
        });
      }


      if (!body.payerWallet) {
        return res.status(400).json({ message: 'payerWallet is required for same-chain swaps (0x API)' });
      }

      try {
        console.log(`Routing via 0x API: ${body.depositCoin} -> ${settleCoin} on ${depositNetwork}`);

        // Convert human amount to atomic units (assuming 6 decimals for now for stablecoins)
        // TODO: ideally fetch token metadata or use a library for units
        const atomicAmount = Math.floor(depositAmount * 1_000_000).toString();

        const quote = await zeroExService.getQuote(
          depositNetwork,
          body.depositCoin,
          settleCoin,
          atomicAmount,
          body.payerWallet
        );

        console.log('[0x QUOTE RESPONSE]:', JSON.stringify(quote, null, 2));

        return res.json({
          // We keep type '1INCH' to maintain frontend compatibility as the flow is identical (EVM swap)
          // The frontend expects { tx: { to, data, value }, tokenAmount }
          type: '1INCH',
          tx: {
            to: quote.to,
            data: quote.data,
            value: quote.value
          },
          depositAddress: quote.to,
          tokenAmount: depositAmount
        });
      } catch (error: any) {
        console.error('0x swap error:', error?.message || error);
        return res.status(500).json({
          message: 'Failed to generate 0x swap transaction',
          details: error?.message || 'Unknown 0x error'
        });
      }
    }

    // CROSS-CHAIN ROUTING (SideShift)
    // Calculate deposit amount using SideShift rate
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

    // Persist shift to database
    const dbShift = await prisma.shift.create({
      data: {
        shiftId,
        userId: user.id,
        depositCoin: body.depositCoin,
        depositNetwork,
        settleCoin,
        settleNetwork,
        depositAddress: depositAddress || '',
        settleAddress: user.payoutWallet,
        depositAmount,
        status: ShiftStatus.AWAITING_DEPOSIT,
        sideShiftStatus: shift.status || 'waiting'
      }
    });

    return res.json({
      shiftId,
      depositAddress,
      tokenAmount: depositAmount,
      rateInfo,
      quote,
      shift,
      dbShiftId: dbShift.id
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

    // Fetch from SideShift API
    const sideShiftData = await sideShiftService.getShift(shiftId);

    // Try to find in database and update status
    const dbShift = await prisma.shift.findUnique({ where: { shiftId } });

    if (dbShift) {
      // Update database with latest status from SideShift
      const newStatus = mapSideShiftStatus(sideShiftData.status);
      const updatedShift = await prisma.shift.update({
        where: { shiftId },
        data: {
          status: newStatus,
          sideShiftStatus: sideShiftData.status,
          settleAmount: sideShiftData.settleAmount ? parseFloat(sideShiftData.settleAmount) : undefined,
          depositHash: sideShiftData.depositHash,
          settleHash: sideShiftData.settleHash,
          depositAt: sideShiftData.depositReceivedAt ? new Date(sideShiftData.depositReceivedAt) : undefined,
          settledAt: sideShiftData.settledAt ? new Date(sideShiftData.settledAt) : undefined
        }
      });

      // Send Discord notification if shift just settled
      if (newStatus === ShiftStatus.SETTLED && sideShiftData.settleAmount) {
        const user = await prisma.user.findUnique({ where: { id: dbShift.userId } });
        if (user?.discordWebhookUrl) {
          discordService.sendPaymentNotification(user.discordWebhookUrl, {
            amount: sideShiftData.settleAmount,
            coin: dbShift.settleCoin,
            network: dbShift.settleNetwork,
            settleHash: sideShiftData.settleHash,
            depositCoin: dbShift.depositCoin,
            depositNetwork: dbShift.depositNetwork,
            depositAmount: dbShift.depositAmount.toString()
          }).catch(err => console.error('Discord notification error:', err));
        }
      }

      return res.json({ ...sideShiftData, dbStatus: updatedShift.status });
    }

    return res.json(sideShiftData);
  } catch (error) {
    next(error);
  }
});

const userIdSchema = z.object({
  userId: z.string().trim().min(1)
});

router.get('/user/:userId', validateParams(userIdSchema), async (req, res, next) => {
  try {
    const { userId } = req.params as z.infer<typeof userIdSchema>;

    const shifts = await prisma.shift.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50 // Limit to last 50 shifts
    });

    return res.json(shifts);
  } catch (error) {
    next(error);
  }
});

export default router;
