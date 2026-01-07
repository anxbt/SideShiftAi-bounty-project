import axios from 'axios';
import env from '../config/env.js';

interface ZeroExQuoteResponse {
    to: string;
    data: string;
    value: string;
    buyAmount: string;
    sellAmount: string;
    allowanceTarget: string;
    estimatedGas: string;
}

export class ZeroExService {
    private readonly baseUrl = 'https://api.0x.org/swap/v1';
    private readonly apiKey: string;

    // Map of network names to Chain IDs
    private readonly chainIds: Record<string, number> = {
        'ethereum': 1,
        'optimism': 10,
        'bsc': 56,
        'polygon': 137,
        'base': 8453,
        'arbitrum': 42161,
        'avalanche': 43114,
    };

    // Basic token map for common tokens
    private readonly tokenMap: Record<string, Record<string, string>> = {
        'ethereum': {
            'USDT': '0xdac17f958d2ee523a2206206994597c13d831ec7',
            'USDC': '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
            'DAI': '0x6b175474e89094c44da98b954eedeac495271d0f',
            'WBTC': '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599',
            'ETH': '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'
        },
        'arbitrum': {
            'USDT': '0xfd086bc7cd5c481dcc9c85eb42909490f654e5e3',
            'USDC': '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
            'USDC.e': '0xff970a61a04b1ca14834a43f5de4533ebddb5cc8',
            'DAI': '0xda10009cbd5d07dd0cecc66161fc93d7c9000da1',
            'WBTC': '0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f',
            'ETH': '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'
        },
        'optimism': {
            'USDT': '0x94b008aa00579c1307b0ef2c499ad98a8ce9874e',
            'USDC': '0x0b2c639c533813f4aa9d7837caf99d555f578850',
            'USDC.e': '0x7f5c764cbc14f9669b88837ca1490cca17c31607',
            'DAI': '0xda10009cbd5d07dd0cecc66161fc93d7c9000da1',
            'WBTC': '0x68f180fcce6836688e9084f035309e29bf0a2095',
            'ETH': '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'
        },
        'polygon': {
            'USDT': '0xc2132d05d31c914a87c6611c10748aeb04b58e8f',
            'USDC': '0x3c499c542cbb5e3e6006e0700c87349198e6dacf',
            'DAI': '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
            'WBTC': '0x1bfd6703df43dd56d6928f261f88711855df04b4',
            'ETH': '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'
        },
    };

    constructor() {
        this.apiKey = env.ZEROEX_API_KEY;
    }

    private getTokenAddress(network: string, coin: string): string {
        const addresses = this.tokenMap[network.toLowerCase()];
        if (!addresses) throw new Error(`Network ${network} not configured in ZeroExService`);

        if (addresses[coin]) return addresses[coin];
        if (coin === 'USDC' && addresses['USDC.e']) return addresses['USDC.e'];

        throw new Error(`Token ${coin} not found on ${network}`);
    }

    async getQuote(
        network: string,
        sellToken: string,
        buyToken: string,
        sellAmount: string,
        taker: string
    ): Promise<ZeroExQuoteResponse> {
        const chainId = this.chainIds[network.toLowerCase()];
        if (!chainId) throw new Error(`Unsupported network: ${network}`);

        const sellTokenAddress = this.getTokenAddress(network, sellToken);
        const buyTokenAddress = this.getTokenAddress(network, buyToken);

        try {
            // Using 0x v1 API with chainId param
            const response = await axios.get(`${this.baseUrl}/quote`, {
                headers: {
                    '0x-api-key': this.apiKey,
                },
                params: {
                    chainId,
                    sellToken: sellTokenAddress,
                    buyToken: buyTokenAddress,
                    sellAmount,
                    takerAddress: taker
                }
            });

            console.log('[0x v1 QUOTE RESPONSE]:', JSON.stringify(response.data, null, 2));
            return response.data;
        } catch (error: any) {
            console.error('0x API Error:', error?.response?.data || error.message);
            throw new Error(
                error?.response?.data?.reason ||
                error?.response?.data?.validationErrors?.[0]?.reason ||
                error?.response?.data?.message ||
                'Failed to fetch 0x quote'
            );
        }
    }
}

export const zeroExService = new ZeroExService();
