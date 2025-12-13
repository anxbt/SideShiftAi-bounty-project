import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { verifyMessage } from 'viem';
import { z } from 'zod';
import env from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { validateBody } from '../middleware/validate.js';
import { signatureSchema, walletAddressSchema } from '../utils/wallet.js';

const LOGIN_MESSAGE_PREFIX = 'ShiftPay login nonce: ';
const NONCE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const router = Router();

const nonceSchema = z.object({
  walletAddress: walletAddressSchema
});

router.post('/nonce', validateBody(nonceSchema), async (req, res, next) => {
  try {
    const { walletAddress } = req.body as z.infer<typeof nonceSchema>;
    const nonce = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + NONCE_TTL_MS);

    await prisma.nonce.upsert({
      where: { walletAddress },
      create: { walletAddress, nonce, expiresAt },
      update: { nonce, expiresAt }
    });

    return res.json({
      walletAddress,
      nonce,
      message: `${LOGIN_MESSAGE_PREFIX}${nonce}`,
      expiresAt: expiresAt.toISOString()
    });
  } catch (error) {
    next(error);
  }
});

const verifySchema = z.object({
  walletAddress: walletAddressSchema,
  signature: signatureSchema
});

router.post('/verify', validateBody(verifySchema), async (req, res, next) => {
  try {
    const { walletAddress, signature } = req.body as z.infer<typeof verifySchema>;

    const nonceRecord = await prisma.nonce.findUnique({
      where: { walletAddress }
    });

    if (!nonceRecord) {
      return res.status(400).json({ message: 'Nonce not found. Request a new one.' });
    }

    if (nonceRecord.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({ message: 'Nonce expired. Request a new one.' });
    }

    const message = `${LOGIN_MESSAGE_PREFIX}${nonceRecord.nonce}`;
    const isValidSignature = await verifyMessage({
      address: walletAddress as `0x${string}`,
      message,
      signature: signature as `0x${string}`
    });

    if (!isValidSignature) {
      console.error('Signature verification failed');
      console.error('Expected Message:', message);
      console.error('Wallet:', walletAddress);
      console.error('Signature:', signature);

      // Try to recover address to see what happened
      try {
        const { recoverMessageAddress } = await import('viem');
        const recovered = await recoverMessageAddress({
          message,
          signature: signature as `0x${string}`
        });
        console.error('Recovered Address:', recovered);
      } catch (e) {
        console.error('Recovery failed:', e);
      }

      return res.status(401).json({ message: 'Invalid signature' });
    }

    await prisma.nonce.delete({ where: { walletAddress } });

    const user = await prisma.user.upsert({
      where: { walletAddress },
      create: { walletAddress },
      update: {}
    });

    const token = jwt.sign(
      { walletAddress, sub: user.id },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        username: user.username,
        payoutWallet: user.payoutWallet,
        payoutCoin: user.payoutCoin,
        defaultAmount: user.defaultAmount?.toString() ?? null
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
