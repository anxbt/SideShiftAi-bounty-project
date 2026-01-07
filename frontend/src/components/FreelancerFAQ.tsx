import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

export const FreelancerFAQ = () => {
    return (
        <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Frequently Asked Questions</h3>
            <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="create-link">
                    <AccordionTrigger className="text-sm">
                        How do I create a payment link?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        First, set up your payout preferences below (wallet address, preferred coin, and network).
                        Then use the payment widget by sharing your unique payment URL with clients.
                        They can pay with any supported cryptocurrency, and you'll always receive your preferred coin.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="payout-setup">
                    <AccordionTrigger className="text-sm">
                        How do I set my payout preferences?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        Use the "Payout Settings" form below to configure:
                        <ul className="list-disc list-inside mt-2 space-y-1">
                            <li>Your payout wallet address (where you'll receive funds)</li>
                            <li>Your preferred payout coin (e.g., USDT, USDC, ETH)</li>
                            <li>Your preferred network (e.g., Ethereum, Arbitrum, Base)</li>
                            <li>Optional default payment amount</li>
                        </ul>
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="when-paid">
                    <AccordionTrigger className="text-sm">
                        When will I receive my payment?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        Payments are typically received within 5-15 minutes after your client sends their transaction.
                        The actual time depends on blockchain network congestion and the number of confirmations required.
                        You can track payment status in real-time on the Transaction History page.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="change-coin">
                    <AccordionTrigger className="text-sm">
                        Can I change my payout coin later?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        Yes! You can update your payout preferences anytime using the form below.
                        Changes will apply to all new payment requests, but won't affect payments that are already in progress.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="fees">
                    <AccordionTrigger className="text-sm">
                        What fees do I pay as a freelancer?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        There are no platform fees charged to you. The only cost is the standard blockchain network fee
                        when you withdraw or move your received funds. The currency conversion is handled automatically
                        with transparent rates.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="track-payments">
                    <AccordionTrigger className="text-sm">
                        How do I track my received payments?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        Click on "History" in the navigation menu to see your complete transaction history.
                        You can filter by status (pending, completed, failed), view transaction details,
                        and access blockchain explorer links for each payment.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="client-no-pay">
                    <AccordionTrigger className="text-sm">
                        What happens if a client doesn't pay?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        Each payment request has a 30-minute expiration window. If the client doesn't send funds
                        within this time, the payment expires and they'll need to create a new payment request.
                        You can track all payment statuses in your transaction history.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="multiple-networks">
                    <AccordionTrigger className="text-sm">
                        Why should I choose a specific network?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        Different networks have different fee structures and speeds:
                        <ul className="list-disc list-inside mt-2 space-y-1">
                            <li><strong>Ethereum:</strong> Most supported, higher fees</li>
                            <li><strong>Arbitrum/Optimism:</strong> Lower fees, fast</li>
                            <li><strong>Base:</strong> Very low fees, good for small payments</li>
                            <li><strong>Polygon:</strong> Low fees, widely supported</li>
                        </ul>
                        Choose based on your withdrawal preferences and fee tolerance.
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
};
