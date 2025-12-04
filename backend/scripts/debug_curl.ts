import env from '../src/config/env.js';

console.log(`curl -X POST https://sideshift.ai/api/v2/quotes \\
-H "Content-Type: application/json" \\
-H "x-user-ip: 127.0.0.1" \\
-H "x-api-key: ${env.SIDESHIFT_API_KEY}" \\
-d '{"depositCoin":"USDT","depositNetwork":"ethereum","settleCoin":"USDT","settleNetwork":"ethereum","depositAmount":0.05,"affiliateId":"${env.SIDESHIFT_AFFILIATE_ID}"}'`);
