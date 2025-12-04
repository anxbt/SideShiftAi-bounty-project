import axios from 'axios';

const run = async () => {
    try {
        console.log('Testing SideShift API...');

        // 1. Skip Get Pair (it fails for multi-network coins without network spec)
        // console.log('\n1. Testing Get Pair (USDC-base -> USDT-ethereum)...');
        // try {
        //   const pair = await axios.get('https://sideshift.ai/api/v2/pair/USDC/USDT');
        //   console.log('Pair info:', pair.data);
        // } catch (e: any) {
        //   console.error('Get Pair failed:', e.response?.data || e.message);
        // }

        // 2. Test Create Quote
        console.log('\n2. Testing Create Quote...');
        const payload = {
            depositCoin: 'USDC',
            depositNetwork: 'base',
            settleCoin: 'USDT',
            settleNetwork: 'ethereum',
            depositAmount: '10',
            affiliateId: 'j4qycnejpi', // Valid ID from logs
        };
        console.log('Payload:', payload);

        const response = await axios.post('https://sideshift.ai/api/v2/quotes', payload, {
            headers: {
                'x-user-ip': '46.16.200.1' // German IP
            }
        });

        console.log('Quote created successfully:', response.data);

    } catch (error: any) {
        console.error('Final Error:', {
            status: error.response?.status,
            data: error.response?.data,
            headers: error.response?.headers
        });
    }
};

run();
