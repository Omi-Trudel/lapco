

## Plan: Realistic Reverse Auction Simulation

### New Starting Bids
- BigLaw: €835,000
- Meridian: €785,000
- newlaw: €695,000

### Key Change: Percentage-Based Decrements (8–13%)
Replace the current absolute `minDecrement`/`maxDecrement` with percentage-based logic in `calculateCompetitiveBid`. Each bid reduces by 8–13% of the bidder's current bid.

### Realistic Scenario Design
Expected progression (each step ~10% avg drop):

| Round | BigLaw | Meridian | newlaw |
|-------|--------|----------|--------|
| Start | 835k   | 785k     | 695k   |
| 1     | 752k   | 706k     | 625k   |
| 2     | drops  | 636k     | 563k   |
| 3     | —      | drops    | 506k   |
| 4     | —      | —        | 465k   |

**Finals:** BigLaw ~752k, Meridian ~636k, newlaw ~465k
**Average:** (752+636+465)/3 = **617.7k**
**Delta:** (617.7 - 465) / 465 = **32.8% ≈ 33%** ✓

### Parameter Changes in `INITIAL_BIDDERS`

| Bidder | Start | Floor | Personality | Dropout Threshold |
|--------|-------|-------|-------------|-------------------|
| BigLaw | 835k | 745k | strategic (drops after 1 bid) | 0.15 |
| Meridian | 785k | 630k | conservative (drops after 2 bids) | 0.12 |
| newlaw | 695k | 460k | aggressive (wins after 4 bids) | 0.05 |

### Code Changes in `AuctionSimulationDemo.tsx`

1. **Update `INITIAL_BIDDERS`** — new `currentBid`, `floorPrice` values; remove absolute `minDecrement`/`maxDecrement`, add `minDecrementPct: 0.08` and `maxDecrementPct: 0.13`
2. **Update `DemoBidder` interface** — replace `minDecrement`/`maxDecrement` with `minDecrementPct`/`maxDecrementPct`
3. **Update `calculateCompetitiveBid`** — compute decrement as `bidder.currentBid * (minPct + random * (maxPct - minPct))` instead of absolute values
4. **Update initial bid** (line 238) — first bid uses percentage-based drop instead of flat `- 5000`
5. **Re-enable dropout logic** in `triggerCompetitiveReactions` — call `shouldDropOut` so BigLaw/Meridian realistically exit when they hit their floor

Single file change: `src/components/auctions/AuctionSimulationDemo.tsx`

