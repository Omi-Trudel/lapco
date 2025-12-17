/**
 * Domain Layer - Main Index
 * Re-exports all domain modules
 */

// Shared utilities
export * from './shared';

// Domain modules
export * as AuctionDomain from './auctions';
export * as PricingDomain from './pricing';
export * as BudgetDomain from './budget';
export * as RFPDomain from './rfps';
export * as MandateDomain from './mandates';
