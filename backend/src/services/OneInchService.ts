import axios, { AxiosInstance } from 'axios';
import env from '../config/env.js';

interface QuoteResponse {
    dstAmount: string;
}

interface SwapResponse {
    tx: {
        from: string;
        to: string;
        data: string;
        value: string;
        gas: number;
        gasPrice: string;
    };
}

class OneInchService {
    private client: AxiosInstance;
    private chainIds: Record<string, number> = {
        ethereum: 1,
        arbitrum: 42161,
        optimism: 10,
        polygon: 137,
        base: 8453,
        bnb: 56,
        avalanche: 43114,
    };

    // Token addresses for common stablecoins on supported chains
    // This is a simplified map - in production we'd query token lists
    private tokenMap: Record<string, Record<string, string>> = {
        arbitrum: {
            USDT: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
            USDC: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
            DAI: '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1',
            WBTC: '0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f',
            ETH: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE', // 1inch specific for native ETH
        },
        // Add other networks as needed
    };

    constructor() {
        this.client = axios.create({
            baseURL: 'https://api.1inch.dev/swap/v6.0',
            headers: {
                Authorization: `Bearer ${env.ONEINCH_API_KEY}`,
            },
            timeout: 10000,
        });
    }

    private getChainId(network: string): number {
        const chainId = this.chainIds[network.toLowerCase()];
        if (!chainId) throw new Error(`Unsupported network for 1inch: ${network}`);
        return chainId;
    }

    private getTokenAddress(network: string, coin: string): string {
        // 1inch treats native ETH as this address
        if (coin.toUpperCase() === 'ETH') return '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE';

        // For now, require knowing the address or use the simple map
        // Ideally we would fetch this dynamically or pass it from frontend
        const addr = this.tokenMap[network.toLowerCase()]?.[coin.toUpperCase()];
        if (!addr) {
            // If we don't have it in our simple map, we can't route
            // In a full imp, we'd use 1inch tokens API to find it
            throw new Error(`Token address not found for ${coin} on ${network}. Only basic tokens supported for Same-Chain currently.`);
        }
        return addr;
    }

    /**
     * Get formatted amount with decimals
     * Basic impl: USDT/USDC = 6, others = 18
     */
    private getDecimals(coin: string): number {
        if (['USDT', 'USDC'].includes(coin.toUpperCase())) return 6;
        if (['WBTC'].includes(coin.toUpperCase())) return 8;
        return 18;
    }

    async getQuote(
        network: string,
        fromCoin: string,
        toCoin: string,
        amount: string
    ) {
        const chainId = this.getChainId(network);
        const src = this.getTokenAddress(network, fromCoin);
        const dst = this.getTokenAddress(network, toCoin);

        // Convert amount to atomic units
        const decimals = this.getDecimals(fromCoin);
        const amountAtomic = Math.floor(parseFloat(amount) * Math.pow(10, decimals)).toString();

        const { data } = await this.client.get<QuoteResponse>(`/${chainId}/quote`, {
            params: { src, dst, amount: amountAtomic },
        });

        return data;
    }

    async buildSwapTx(
        network: string,
        fromCoin: string,
        toCoin: string,
        amount: string,
        fromAddress: string,
        toAddress: string // recipient
    ) {
        const chainId = this.getChainId(network);
        const src = this.getTokenAddress(network, fromCoin);
        const dst = this.getTokenAddress(network, toCoin);

        const decimals = this.getDecimals(fromCoin);
        const amountAtomic = Math.floor(parseFloat(amount) * Math.pow(10, decimals)).toString();

        // 1inch swap params
        const params = {
            src,
            dst,
            amount: amountAtomic,
            from: fromAddress, // Wallet initiation swap
            receiver: toAddress, // Who gets the output tokens
            slippage: 1, // 1% slippage
            disableEstimate: true, // Faster response
            allowPartialFill: false,
        };

        const { data } = await this.client.get<SwapResponse>(`/${chainId}/swap`, {
            params,
        });

        return data.tx;
    }
}

export const oneInchService = new OneInchService();
export default oneInchService;
