# ShiftPay Backend

TypeScript + Express API for wallet-based authentication, freelancer payouts, and SideShift shift orchestration.

## Prerequisites

- [Bun](https://bun.sh/) 1.0+
- PostgreSQL database (used via Prisma)
- SideShift API credentials

## Setup

1. Copy the environment template and fill in your secrets:

   ```bash
   cp .env.example .env
   ```

2. Install dependencies:

   ```bash
   bun install
   ```

3. Generate the Prisma client (and run migrations once `DATABASE_URL` is configured):

   ```bash
   bunx prisma migrate dev --name init
   ```

4. Start the API locally (hot reload):

   ```bash
   bun run dev
   ```

5. Build + run the compiled server:

   ```bash
   bun run build
   bun start
   ```

## Environment Variables

| Name | Description |
| ---- | ----------- |
| `SIDESHIFT_API_KEY` | Server-side API key for SideShift |
| `SIDESHIFT_API_URL` | Base URL for SideShift (defaults to `https://api.sideshift.ai`) |
| `JWT_SECRET` | 32+ char secret used to sign 7-day JWTs |
| `DATABASE_URL` | PostgreSQL connection string for Prisma |
| `PORT` | HTTP port (default `4000`) |

## Key Endpoints

### Authentication
- `POST /auth/nonce` → generates a short-lived nonce for a wallet address.
- `POST /auth/verify` → verifies the signed nonce, rotates it, and issues a JWT.

### User Settings (JWT required)
- `GET /user/me`
- `POST /user/setup` → stores `payoutWallet`, `payoutCoin`, `defaultAmount`.

### Widget
- `GET /widget/:wallet` → public freelancer payout configuration used by the frontend widget.

### Shifts
- `POST /shift/create` → validates freelancer settings, fetches SideShift pair + quote, creates a fixed shift, returns `{ shiftId, depositAddress }`.
- `GET /shift/:shiftId` → proxies SideShift shift status.

## Implementation Notes

- Input validation handled with Zod (`src/middleware/validate.ts`).
- Wallet auth flow prevents replay attacks by storing a per-login nonce with 5-minute TTL and wiping it after a successful signature.
- JWT middleware (`src/middleware/auth.ts`) enforces a 7-day expiry and injects the authenticated user on the request.
- Prisma models (`prisma/schema.prisma`) persist `User` profiles and pending login nonces.
- All SideShift API traffic flows through `src/services/SideShiftService.ts` so retries/logging can be centralized later.
- `helmet`, `cors`, and rate-friendly defaults are configured in `src/index.ts`.

## Testing Tips

- Use a tool like `cast` or `ethers` to sign the nonce message returned by `/auth/nonce` with the user's wallet private key.
- After configuring user payout settings, hit `/widget/:wallet` to ensure the widget data is exposed before initiating a shift.
- Monitor the JSON responses from `/shift/create` and `/shift/:shiftId` to verify SideShift IDs match what the dashboard expects.
