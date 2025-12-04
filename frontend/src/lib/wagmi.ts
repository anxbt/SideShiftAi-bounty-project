import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { mainnet, arbitrum, optimism, polygon, base } from 'wagmi/chains';

export const config = getDefaultConfig({
    appName: 'AutoShift',
    projectId: 'YOUR_PROJECT_ID', // Replace with actual WalletConnect project ID if needed, or use a dummy one for dev
    chains: [mainnet, arbitrum, optimism, polygon, base],
    ssr: false, // If your dApp uses server side rendering (SSR)
});
