import { z } from 'zod';
import { isAddress } from 'viem';

export const walletAddressSchema = z
  .string()
  .min(1, 'Wallet address is required')
  .transform((value) => value.trim())
  .refine((value) => isAddress(value as `0x${string}`), {
    message: 'Invalid EVM wallet address'
  })
  .transform((value) => value.toLowerCase());

export const signatureSchema = z
  .string()
  .min(1, 'Signature is required')
  .refine((value) => value.startsWith('0x'), {
    message: 'Signature must be a 0x-prefixed hex string'
  });
