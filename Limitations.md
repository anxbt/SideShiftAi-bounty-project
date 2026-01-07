# Limitations & Design Constraints

This document captures the **technical and product-level constraints** discovered while building a payment-style application on top of swap-focused infrastructure (primarily SideShift), along with the approaches explored and the acknowledgment of current trade-offs.

The goal of this document is **not** to report bugs, but to document **real-world friction** encountered when extending swap primitives into payment semantics.

---

## Context

The product being built aims to provide a **payment link abstraction**:
- Payers can use any supported crypto asset
- Receivers settle in a predefined asset
- The experience should resemble traditional payment flows (predictable, reliable, minimal user decisions)

SideShift works extremely well for **cross-asset, cross-chain settlement**.  
However, payment-style flows introduce expectations that differ from swap-first infrastructure.

---

## Key Observed Constraints

### 1. Same-Chain, Same-Asset Flows Fail by Design

SideShift intentionally does not support shifts where:
- the input asset
- output asset
- and chain  
are identical.

From a swap perspective, this is correct — no transformation is required.

From a **payments perspective**, this introduces friction:
- Users expect a payment to succeed even when no swap is required
- A failed shift appears as a failed payment, despite valid intent

This creates a semantic mismatch between **swap success** and **payment success**.

---

### 2. Payment UX Requires “Must-Succeed” Semantics

Swap infrastructure assumes:
- best-effort execution
- acceptable failure cases
- user tolerance for retries

Payments require:
- deterministic outcomes
- minimal decision points
- clear success or failure states

When swaps are used as a proxy for payments, UX compromises emerge quickly.

---

### 3. Execution Routing Infrastructure Is Production-Oriented

To handle same-chain conversions outside SideShift, routing via aggregators was explored:

#### 0x API
- Liquidity can be unreliable for **small, payment-sized amounts**
- Quotes frequently fail at low volumes
- Inconsistent execution reliability for micropayments

#### 1inch API
- Designed for production-scale usage
- Gated access and paid tiers
- Difficult for early-stage or indie builders to experiment or validate flows

These tools are excellent for mature systems, but introduce **early-stage cost and access barriers** for payment experimentation.

---

## Explored Approaches

The following approaches were evaluated, each with trade-offs:

### 1. Asset Allowlisting (Same-Chain Bypass)
- Allow payments only in a predefined set of assets
- Bypass SideShift when no swap is required

**Pros**
- Cleanest technical approach
- Minimal execution overhead

**Cons**
- Reduces “any asset” promise
- Requires payer awareness of accepted assets

---

### 2. Two-Wallet Model
- One wallet for receiving
- One intermediary or verification wallet

**Pros**
- Can enforce custom verification logic

**Cons**
- Significant UX complexity
- Poor mental model for non-technical users
- Operational overhead increases quickly

---

### 3. Chain-Specific Verification
- Manual verification of transactions per chain
- Custom logic per network

**Pros**
- Full control over payment validation

**Cons**
- Not scalable
- High maintenance cost
- Breaks chain-agnostic abstraction

---

## Summary of Trade-offs

In practice, builders are forced to choose between:

- **UX compromises**
  - multi-wallet flows
  - asset restrictions
  - chain-specific logic

**or**

- **Paid execution infrastructure**
  - early commitment to production-grade APIs
  - limited room for experimentation

This is not a flaw in any single system, but a gap between **swap primitives** and **payment expectations**.

---

## What Works Well

It’s important to note what *does* work exceptionally well:

- SideShift handles cross-chain, cross-asset settlement reliably
- API ergonomics are clear and well-documented
- The system behaves consistently within its intended scope

The limitations described here emerge only when pushing the system into **payment-first abstractions**, which is outside its original design intent.

---

## Open Questions

These observations lead to broader questions:

- Are payment-style abstractions considered in-scope or out-of-scope for SideShift-based products?
- Is same-asset payment handling intentionally left to integrators?
- Are there recommended ecosystem patterns for builders pursuing payment UX on top of swap infra?

This document exists to provide context for those discussions.

---

## Closing Note

The intent of this document is transparency, not criticism.

Documenting these constraints has helped shape a clearer understanding of:
- what swap infrastructure excels at
- where payment-specific layers must step in
- and how future ecosystem tooling might evolve

Feedback, guidance, or corrections from the community are always welcome.