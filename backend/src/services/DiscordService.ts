/**
 * Discord Webhook Service
 * Sends payment notifications to Discord via webhooks
 */

const DISCORD_EMBED_COLOR = 0x5865f2; // Discord blurple

interface PaymentNotification {
    amount: string;
    coin: string;
    network: string;
    settleHash?: string;
    depositCoin: string;
    depositNetwork: string;
    depositAmount: string;
}

interface DiscordEmbed {
    title: string;
    color: number;
    fields: { name: string; value: string; inline?: boolean }[];
    timestamp: string;
    footer?: { text: string };
}

interface DiscordMessage {
    embeds: DiscordEmbed[];
}

class DiscordService {
    /**
     * Send a payment received notification to Discord
     */
    async sendPaymentNotification(
        webhookUrl: string,
        payment: PaymentNotification
    ): Promise<boolean> {
        try {
            const embed: DiscordEmbed = {
                title: '💰 Payment Received!',
                color: DISCORD_EMBED_COLOR,
                fields: [
                    {
                        name: 'Amount Received',
                        value: `**${payment.amount} ${payment.coin}**`,
                        inline: true,
                    },
                    {
                        name: 'Network',
                        value: payment.network,
                        inline: true,
                    },
                    {
                        name: 'Original Payment',
                        value: `${payment.depositAmount} ${payment.depositCoin} (${payment.depositNetwork})`,
                        inline: false,
                    },
                ],
                timestamp: new Date().toISOString(),
                footer: {
                    text: 'SideShift Payment Gateway',
                },
            };

            // Add transaction hash if available
            if (payment.settleHash) {
                embed.fields.push({
                    name: 'Transaction Hash',
                    value: `\`${payment.settleHash}\``,
                    inline: false,
                });
            }

            const message: DiscordMessage = {
                embeds: [embed],
            };

            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(message),
            });

            if (!response.ok) {
                console.error(
                    `Discord webhook failed: ${response.status} ${response.statusText}`
                );
                return false;
            }

            console.log('Discord notification sent successfully');
            return true;
        } catch (error) {
            console.error('Failed to send Discord notification:', error);
            return false;
        }
    }

    /**
     * Test webhook connection by sending a test message
     */
    async testWebhook(webhookUrl: string): Promise<boolean> {
        try {
            const embed: DiscordEmbed = {
                title: '✅ Webhook Connected!',
                color: 0x57f287, // Discord green
                fields: [
                    {
                        name: 'Status',
                        value: 'Your Discord webhook is now connected to SideShift Payment Gateway.',
                        inline: false,
                    },
                    {
                        name: 'What happens next?',
                        value:
                            "You'll receive notifications here whenever someone sends you a payment.",
                        inline: false,
                    },
                ],
                timestamp: new Date().toISOString(),
                footer: {
                    text: 'SideShift Payment Gateway',
                },
            };

            const message: DiscordMessage = {
                embeds: [embed],
            };

            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(message),
            });

            return response.ok;
        } catch (error) {
            console.error('Failed to test Discord webhook:', error);
            return false;
        }
    }

    /**
     * Validate webhook URL format
     */
    isValidWebhookUrl(url: string): boolean {
        try {
            const parsed = new URL(url);
            return (
                parsed.hostname === 'discord.com' &&
                parsed.pathname.startsWith('/api/webhooks/')
            );
        } catch {
            return false;
        }
    }
}

export const discordService = new DiscordService();
export default discordService;
