
import axios from 'axios';
import { createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { mainnet } from 'viem/chains';
import { generatePrivateKey } from 'viem/accounts';

const BASE_URL = 'http://localhost:4000';

async function main() {
  console.log('Starting backend verification...');

  try {
    // 1. Health Check
    console.log('\n1. Testing /health...');
    const healthRes = await axios.get(`${BASE_URL}/health`);
    console.log('✅ /health:', healthRes.data);

    // 2. Auth Flow
    console.log('\n2. Testing Auth Flow...');
    
    // Generate random wallet
    const privateKey = generatePrivateKey();
    const account = privateKeyToAccount(privateKey);
    const walletAddress = account.address;
    console.log('Generated wallet:', walletAddress);

    // Get Nonce
    console.log('Requesting nonce...');
    const nonceRes = await axios.post(`${BASE_URL}/auth/nonce`, { walletAddress });
    const { nonce, message } = nonceRes.data;
    console.log('✅ Got nonce:', nonce);

    // Sign Message
    const client = createWalletClient({
      account,
      chain: mainnet,
      transport: http()
    });
    
    const signature = await client.signMessage({ message });
    console.log('Signed message');

    // Verify & Login
    console.log('Verifying signature...');
    const verifyRes = await axios.post(`${BASE_URL}/auth/verify`, {
      walletAddress,
      signature
    });
    const { token, user } = verifyRes.data;
    console.log('✅ Logged in. Token received.');
    console.log('User:', user);

    const authHeaders = {
      headers: { Authorization: `Bearer ${token}` }
    };

    // 3. User Endpoints
    console.log('\n3. Testing User Endpoints...');
    
    // Get Me
    const meRes = await axios.get(`${BASE_URL}/user/me`, authHeaders);
    console.log('✅ /user/me:', meRes.data);

    // Setup User (Update profile)
    console.log('Setting up user profile...');
    const setupRes = await axios.post(`${BASE_URL}/user/setup`, {
      payoutWallet: walletAddress, // using same wallet for payout for test
      payoutCoin: 'USDT',
      defaultAmount: 100
    }, authHeaders);
    console.log('✅ /user/setup:', setupRes.data);

    // 4. Widget Endpoint
    console.log('\n4. Testing Widget Endpoint...');
    const widgetRes = await axios.get(`${BASE_URL}/widget/${walletAddress}`);
    console.log('✅ /widget/:wallet:', widgetRes.data);

    // 5. Shift Endpoints
    console.log('\n5. Testing Shift Endpoints...');
    
    // Create Shift
    // Note: This might fail if SideShift API keys aren't set in .env, but we'll try
    console.log('Attempting to create a shift...');
    try {
      const shiftRes = await axios.post(`${BASE_URL}/shift/create`, {
        freelancerWallet: walletAddress,
        depositCoin: 'ETH',
        depositNetwork: 'ethereum',
        settleCoin: 'USDT',
        settleNetwork: 'ethereum',
        depositAmount: 50
      });
      console.log('✅ /shift/create:', shiftRes.data);
      
      const shiftId = shiftRes.data.shiftId;
      if (shiftId) {
          // Get Shift
          const getShiftRes = await axios.get(`${BASE_URL}/shift/${shiftId}`);
          console.log('✅ /shift/:shiftId:', getShiftRes.data);
      }

    } catch (error: any) {
        if (error.response) {
            console.log('⚠️ /shift/create failed as expected (likely missing API keys or external dependency):', error.response.data);
        } else {
            console.log('⚠️ /shift/create failed:', error.message);
        }
    }

    console.log('\n🎉 Verification Complete!');

  } catch (error: any) {
    console.error('\n❌ Verification Failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
    process.exit(1);
  }
}

main();
