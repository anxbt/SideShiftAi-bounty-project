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
