
import { describe, it, expect, mock, beforeEach } from "bun:test";
import request from "supertest";
import express from "express";
import shiftRouter from "./shift";
import widgetRouter from "./widget";
import { prisma } from "../lib/prisma";
import sideShiftService from "../services/SideShiftService";

// Mock dependencies
mock.module("../lib/prisma", () => ({
    prisma: {
        user: {
            findUnique: mock(),
        },
    },
}));

mock.module("../services/SideShiftService", () => ({
    default: {
        getPair: mock(),
        createQuote: mock(),
        createFixedShift: mock(),
        getShift: mock(),
    },
}));

const app = express();
app.use(express.json());
app.use("/shift", shiftRouter);
app.use("/widget", widgetRouter);

const VALID_WALLET = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";
const VALID_PAYOUT = "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045";

describe("Widget Routes", () => {
    beforeEach(() => {
        mock.restore();
    });

    it("GET /widget/:wallet - should return user config", async () => {
        const mockUser = {
            walletAddress: VALID_WALLET.toLowerCase(),
            payoutWallet: VALID_PAYOUT.toLowerCase(),
            payoutCoin: "USDT",
            defaultAmount: 100,
        };
        (prisma.user.findUnique as any).mockResolvedValue(mockUser);

        const res = await request(app).get(`/widget/${VALID_WALLET}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            walletAddress: VALID_WALLET.toLowerCase(),
            payoutWallet: VALID_PAYOUT.toLowerCase(),
            payoutCoin: "USDT",
            defaultAmount: "100",
        });
    });

    it("GET /widget/:wallet - should return 404 if user not found", async () => {
        (prisma.user.findUnique as any).mockResolvedValue(null);

        const res = await request(app).get(`/widget/${VALID_WALLET}`);

        expect(res.status).toBe(404);
    });
});

describe("Shift Routes", () => {
    beforeEach(() => {
        mock.restore();
    });

    it("POST /shift/create - should create a shift", async () => {
        const mockUser = {
            walletAddress: VALID_WALLET.toLowerCase(),
            payoutWallet: VALID_PAYOUT.toLowerCase(),
            payoutCoin: "USDT",
            defaultAmount: 100,
        };
        (prisma.user.findUnique as any).mockResolvedValue(mockUser);
        (sideShiftService.getPair as any).mockResolvedValue({});
        (sideShiftService.createQuote as any).mockResolvedValue({ id: "quote_123" });
        (sideShiftService.createFixedShift as any).mockResolvedValue({
            id: "shift_123",
            depositAddress: "0xDeposit",
        });

        const res = await request(app).post("/shift/create").send({
            freelancerWallet: VALID_WALLET,
            depositCoin: "ETH",
        });

        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            shiftId: "shift_123",
            depositAddress: "0xDeposit",
            quote: { id: "quote_123" },
            shift: { id: "shift_123", depositAddress: "0xDeposit" },
        });
    });

    it("POST /shift/create - should fail if freelancer not found", async () => {
        (prisma.user.findUnique as any).mockResolvedValue(null);

        const res = await request(app).post("/shift/create").send({
            freelancerWallet: VALID_WALLET,
            depositCoin: "ETH",
        });

        expect(res.status).toBe(400);
        expect(res.body.message).toContain("Freelancer has not completed payout setup");
    });

    it("GET /shift/:shiftId - should return shift status", async () => {
        const mockShift = {
            id: "shift_123",
            status: "waiting",
        };
        (sideShiftService.getShift as any).mockResolvedValue(mockShift);

        const res = await request(app).get("/shift/shift_123");

        expect(res.status).toBe(200);
        expect(res.body).toEqual(mockShift);
    });
});
