import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

export const PaymentFAQ = () => {
    return (
        <div className="mt-8 pt-6 border-t border-border">
            <h3 className="text-sm font-semibold mb-3">Frequently Asked Questions</h3>
            <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="wrong-amount">
                    <AccordionTrigger className="text-sm">
                        What happens if I send the wrong amount?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        If you send less than the required amount, your payment may fail and be refunded to your refund address.
                        If you send more, the excess may be refunded. Always send the exact amount shown.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="expires">
                    <AccordionTrigger className="text-sm">
                        What happens if the deposit expires?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        Each payment has a time window (typically 30 minutes). If you don't send funds in time,
                        the payment will expire and you'll need to create a new payment request.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="refund">
                    <AccordionTrigger className="text-sm">
                        Where does my refund go?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        Refunds are automatically sent back to the address you sent the payment from.
                        Make sure you're paying from a wallet you control, not from an exchange.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="duration">
                    <AccordionTrigger className="text-sm">
                        How long does the payment take?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        Payments are typically processed within 5-15 minutes after your transaction is confirmed on the blockchain.
                        The speed depends on network congestion and the number of block confirmations required.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="fees">
                    <AccordionTrigger className="text-sm">
                        Are there any fees?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        You only pay standard blockchain network fees (gas) for sending the transaction.
                        The currency conversion is handled automatically with transparent rates shown before payment.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="security">
                    <AccordionTrigger className="text-sm">
                        Is this payment secure?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        Yes! Payments are processed using blockchain technology and SideShift.ai's secure infrastructure.
                        You maintain full control of your funds and approve all transactions from your wallet.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="cancel">
                    <AccordionTrigger className="text-sm">
                        Can I cancel after sending?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        No, blockchain transactions cannot be reversed once confirmed. Make sure all payment details
                        are correct before sending. If there's an issue, the payment may be automatically refunded.
                    </AccordionContent>
                </AccordionItem>

                <AccordionItem value="status">
                    <AccordionTrigger className="text-sm">
                        How do I track my payment status?
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                        After sending, you'll see real-time status updates on this page. You can also click the
                        transaction hash links to view your payment on the blockchain explorer.
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
};
