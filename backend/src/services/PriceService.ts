import axios from 'axios';

// Map our coin symbols to CoinGecko IDs
const COINGECKO_IDS: Record<string, string> = {
    ETH: 'ethereum',
    BTC: 'bitcoin',
    WBTC: 'wrapped-bitcoin',
    USDT: 'tether',
    USDC: 'usd-coin',
    DAI: 'dai',
    MATIC: 'matic-network',
    OP: 'optimism',
    ARB: 'arbitrum',
};

class PriceService {
    private cache: Map<string, { price: number; timestamp: number }> = new Map();
    private readonly CACHE_TTL_MS = 60_000; // 1 minute cache

    /**
     * Get the current USD price of a token
     */
    async getUsdPrice(symbol: string): Promise<number> {
        const upperSymbol = symbol.toUpperCase();

        // Stablecoins are always ~$1
        if (['USDT', 'USDC', 'DAI'].includes(upperSymbol)) {
            return 1;
        }

        // Check cache first
        const cached = this.cache.get(upperSymbol);
        if (cached && Date.now() - cached.timestamp < this.CACHE_TTL_MS) {
            return cached.price;
        }

        const coinId = COINGECKO_IDS[upperSymbol];
        if (!coinId) {
            throw new Error(`Unsupported token for price lookup: ${symbol}`);
        }

        try {
            const { data } = await axios.get(
                `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`,
                { timeout: 10000 }
            );

            const price = data[coinId]?.usd;
            if (!price) {
                throw new Error(`Failed to get price for ${symbol}`);
            }

            // Cache the result
            this.cache.set(upperSymbol, { price, timestamp: Date.now() });
            return price;
        } catch (error: any) {
            console.error(`PriceService error for ${symbol}:`, error.message);
            // If we have stale cache, return it as fallback
            if (cached) {
                console.warn(`Using stale cached price for ${symbol}`);
                return cached.price;
            }
            throw error;
        }
    }

    /**
     * Convert USD amount to token amount
     */
    async usdToToken(usdAmount: number, symbol: string): Promise<number> {
        const price = await this.getUsdPrice(symbol);
        const tokenAmount = usdAmount / price;
        // Round to 8 decimal places to avoid precision issues
        return Math.round(tokenAmount * 1e8) / 1e8;
    }

    /**
     * Convert token amount to USD
     */
    async tokenToUsd(tokenAmount: number, symbol: string): Promise<number> {
        const price = await this.getUsdPrice(symbol);
        return Math.round(tokenAmount * price * 100) / 100; // Round to cents
    }
}

const priceService = new PriceService();
export default priceService;
