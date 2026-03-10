

## Plan: Adjust Reverse Auction Simulation Parameters

### Goal
1. Start each bidder €200,000 higher
2. End with a 33% delta between the average of all final bids and the lowest bidder

### Math
Using `(Average - Lowest) / Lowest = 33%`:
- Meridian (aggressive, winner): lands at ~€465k
- BigLaw (strategic): lands at ~€700k (barely drops from €720k start)
- newlaw (conservative): lands at ~€695k (barely drops from €710k start)
- **Average** = (465 + 700 + 695) / 3 = **€620k**
- **Delta** = (620 - 465) / 465 = **33.3%** ✓

### Changes in `AuctionSimulationDemo.tsx`

**INITIAL_BIDDERS adjustments:**

| Bidder | Current Start | New Start | Current Floor | New Floor | Notes |
|--------|-------------|-----------|--------------|-----------|-------|
| BigLaw | €520k | **€720k** | €440k | **€698k** | Drops out fast, barely reduces |
| Meridian | €515k | **€715k** | €430k | **€460k** | Aggressive, drives price down dramatically |
| newlaw | €510k | **€710k** | €460k | **€693k** | Conservative, stops early |

Also adjust `minDecrement`/`maxDecrement` for BigLaw (2k-4k) and newlaw (1k-3k) since they have very little room to bid down. Meridian keeps large decrements (8k-20k) to cover ground.

**File:** `src/components/auctions/AuctionSimulationDemo.tsx` — only the `INITIAL_BIDDERS` constant and first bid logic (line 238 opening bid decrement) need updating.

