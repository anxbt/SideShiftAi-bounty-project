import axios, { AxiosInstance } from 'axios';
import env from '../config/env.js';

interface QuotePayload {
  depositCoin: string;
  settleCoin: string;
  depositNetwork?: string;
  settleNetwork?: string;
  depositAmount: number;
  affiliateId: string;
  refundAddress?: string;
}

interface FixedShiftPayload {
  quoteId: string;
  settleAddress: string;
  affiliateId: string;
  refundAddress?: string;
}

class SideShiftService {
  private client: AxiosInstance;
  private affiliateId: string;

  constructor(apiKey: string, affiliateId: string, baseURL: string) {
    this.affiliateId = affiliateId;
    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
        'x-sideshift-secret': apiKey
      },
      timeout: 15000
    });
    console.log(`SideShiftService initialized with baseURL: ${baseURL}`);
  }

  public async getPair(fromCoin: string, toCoin: string) {
    const { data } = await this.client.get(`/v2/pair/${encodeURIComponent(fromCoin)}/${encodeURIComponent(toCoin)}`);
    return data;
  }

  /**
   * Get the rate for a trading pair
   * Returns rate, min, max deposit amounts
   */
  public async getRate(depositCoin: string, depositNetwork: string, settleCoin: string, settleNetwork: string) {
    const from = depositNetwork ? `${depositCoin.toLowerCase()}-${depositNetwork}` : depositCoin.toLowerCase();
    const to = settleNetwork ? `${settleCoin.toLowerCase()}-${settleNetwork}` : settleCoin.toLowerCase();

    const { data } = await this.client.get(`/v2/pair/${encodeURIComponent(from)}/${encodeURIComponent(to)}`);
    return data as { rate: string; min: string; max: string; depositCoin: string; settleCoin: string };
  }

  /**
   * Calculate deposit amount from USD value using the rate
   * For stablecoins (USDC/USDT), settleAmount ≈ USD value
   * So depositAmount = usdAmount / rate
   */
  public async calcDepositFromUsd(
    depositCoin: string,
    depositNetwork: string,
    settleCoin: string,
    settleNetwork: string,
    usdAmount: number
  ): Promise<{ depositAmount: number; rate: string; min: string; max: string }> {
    // Always use USDC as a stable reference for USD pricing
    const rateData = await this.getRate(depositCoin, depositNetwork, 'USDC', settleNetwork || 'ethereum');

    const rate = parseFloat(rateData.rate);
    const depositAmount = usdAmount / rate;

    // Round to 6 decimal places (SideShift max is 6)
    const roundedDeposit = Math.round(depositAmount * 1e6) / 1e6;

    return {
      depositAmount: roundedDeposit,
      rate: rateData.rate,
      min: rateData.min,
      max: rateData.max
    };
  }

  public async createQuote(payload: Omit<QuotePayload, 'affiliateId'>, userIp?: string) {
    console.log('SideShift createQuote payload:', JSON.stringify(payload, null, 2));
    try {
      const headers: Record<string, string> = {};
      if (userIp) headers['x-user-ip'] = userIp;

      const { data } = await this.client.post('/v2/quotes', { ...payload, affiliateId: this.affiliateId }, { headers });
      return data;
    } catch (error: any) {
      console.error('SideShift createQuote error:', error.response?.data || error.message);
      throw error;
    }
  }

  public async createFixedShift(payload: Omit<FixedShiftPayload, 'affiliateId'>, userIp?: string) {
    const headers: Record<string, string> = {};
    if (userIp) headers['x-user-ip'] = userIp;

    const { data } = await this.client.post('/v2/shifts/fixed', { ...payload, affiliateId: this.affiliateId }, { headers });
    return data;
  }

  public async getShift(shiftId: string) {
    const { data } = await this.client.get(`/v2/shifts/${encodeURIComponent(shiftId)}`);
    return data;
  }

  public async getCoins() {
    const { data } = await this.client.get('/v2/coins');
    return data;
  }
}

const sideShiftService = new SideShiftService(env.SIDESHIFT_API_KEY, env.SIDESHIFT_AFFILIATE_ID, env.SIDESHIFT_API_URL);

export default sideShiftService;
export type { QuotePayload, FixedShiftPayload };
