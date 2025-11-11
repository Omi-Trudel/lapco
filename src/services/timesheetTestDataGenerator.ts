/**
 * Test Data Generator for Timesheet Items
 * Generates realistic synthesized timesheet data for testing WIP tracking and invoice management
 */

import { supabase } from '@/integrations/supabase/client';

interface TimesheetTestItem {
  timesheet_code: string;
  entry_date: string;
  lawyer_name: string;
  seniority_level: string;
  narrative: string;
  hours_worked: number;
  hourly_rate: number;
}

// Lawyer pool with realistic German names and rates
const LAWYERS: Array<{ name: string; seniority: string; rateRange: [number, number] }> = [
  { name: 'Dr. Maria Schmidt', seniority: 'Partner', rateRange: [600, 650] },
  { name: 'Dr. Thomas Weber', seniority: 'Partner', rateRange: [550, 600] },
  { name: 'Anna Müller', seniority: 'Senior Associate', rateRange: [400, 450] },
  { name: 'Michael König', seniority: 'Senior Associate', rateRange: [380, 430] },
  { name: 'Sarah Fischer', seniority: 'Senior Associate', rateRange: [350, 400] },
  { name: 'Julia Becker', seniority: 'Associate', rateRange: [280, 320] },
  { name: 'Markus Hoffmann', seniority: 'Associate', rateRange: [260, 300] },
  { name: 'Lisa Zimmermann', seniority: 'Associate', rateRange: [250, 290] },
  { name: 'Tim Schulz', seniority: 'Junior Associate', rateRange: [200, 220] },
  { name: 'Laura Wagner', seniority: 'Junior Associate', rateRange: [180, 210] },
];

// Realistic M&A work narratives
const NARRATIVES = [
  'Review of financial statements and Q&A responses',
  'Draft purchase agreement - liability provisions',
  'Due diligence call with target management team',
  'Analysis of employment contracts and pension obligations',
  'Review data room documents - IP and contracts section',
  'Negotiate warranty and indemnity provisions',
  'Preparation of disclosure schedules',
  'Client meeting regarding transaction structure',
  'Legal analysis of regulatory approvals required',
  'Draft ancillary transaction documents',
  'Review and comment on financial due diligence report',
  'Tax structuring analysis and memorandum',
  'Preparation of signing documents and closing checklist',
  'Review of material contracts and change of control provisions',
  'Analysis of real estate portfolio and lease agreements',
  'Corporate housekeeping and pre-closing reorganization',
  'Negotiation call with seller counsel',
  'Draft board resolutions and corporate approvals',
  'Review of insurance policies and claims history',
  'Environmental due diligence coordination',
  'Intellectual property assignment and licensing review',
  'Employee consultation and works council coordination',
  'Antitrust filing preparation and strategy discussion',
  'Review of financial statements IFRS to GAAP reconciliation',
  'Analysis of earn-out and deferred consideration mechanisms',
  'Draft non-compete and non-solicitation provisions',
  'Review of IT systems and data protection compliance',
  'Customer and supplier contract analysis',
  'Warranty insurance policy negotiation',
  'Post-closing integration planning meeting',
];

// Work package distribution for Project Exit (16 work packages across 6 phases)
const WORK_PACKAGE_DISTRIBUTION = [
  // Phase 1: Preparation (15% of entries = 45 items)
  { code: '1.1', weight: 3 },  // Projektplan aktualisieren
  { code: '1.2', weight: 4 },  // Team zusammenstellen
  { code: '1.3', weight: 2 },  // Test Card
  { code: '1.4', weight: 6 },  // Vertraulichkeitsvereinbarungen
  
  // Phase 2: Due Diligence (40% of entries = 120 items)
  { code: '2.1', weight: 18 }, // Commercial DD
  { code: '2.2', weight: 15 }, // Datenraum prüfen
  { code: '2.3', weight: 22 }, // Financial DD
  { code: '2.4', weight: 35 }, // Legal DD (heaviest)
  { code: '2.5', weight: 30 }, // Tax DD
  
  // Phase 3: Negotiation (25% of entries = 75 items)
  { code: '3.1', weight: 15 }, // Bewertung finalisieren
  { code: '3.2', weight: 40 }, // Kaufvertragsverhandlung (heaviest in phase)
  { code: '3.3', weight: 20 }, // Letter of Intent
  
  // Phase 4: Signing (10% of entries = 30 items)
  { code: '4.1', weight: 12 }, // Vollzugsbedingungen
  { code: '4.2', weight: 18 }, // Signing-Dokumentation
  
  // Phase 5: Closing (5% of entries = 15 items)
  { code: '5.1', weight: 15 }, // Closing-Durchführung
  
  // Phase 6: Post Closing (5% of entries = 15 items)
  { code: '6.1', weight: 15 }, // Integration Support
];

/**
 * Generate a random date within the last N days
 */
function randomDateInLastNDays(days: number): string {
  const now = new Date();
  const daysAgo = Math.floor(Math.random() * days);
  const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  return date.toISOString().split('T')[0];
}

/**
 * Generate random hours based on seniority
 */
function randomHours(seniority: string): number {
  const ranges: Record<string, [number, number]> = {
    'Partner': [2, 4.5],
    'Senior Associate': [3, 6.5],
    'Associate': [4, 8],
    'Junior Associate': [5, 9],
  };
  
  const [min, max] = ranges[seniority] || [3, 7];
  const hours = min + Math.random() * (max - min);
  return Math.round(hours * 4) / 4; // Round to nearest 0.25
}

/**
 * Generate random rate within lawyer's range
 */
function randomRate(rateRange: [number, number]): number {
  const [min, max] = rateRange;
  return Math.round(min + Math.random() * (max - min));
}

/**
 * Select random item from array
 */
function randomItem<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Generate 300 timesheet items following realistic distribution
 */
export function generateTimesheetTestData(): TimesheetTestItem[] {
  const items: TimesheetTestItem[] = [];
  
  // Calculate total weight
  const totalWeight = WORK_PACKAGE_DISTRIBUTION.reduce((sum, wp) => sum + wp.weight, 0);
  
  // Generate items proportionally to weight
  WORK_PACKAGE_DISTRIBUTION.forEach(({ code, weight }) => {
    const itemCount = Math.round((weight / totalWeight) * 300);
    
    for (let i = 0; i < itemCount; i++) {
      const lawyer = randomItem(LAWYERS);
      
      items.push({
        timesheet_code: code,
        entry_date: randomDateInLastNDays(90),
        lawyer_name: lawyer.name,
        seniority_level: lawyer.seniority,
        narrative: randomItem(NARRATIVES),
        hours_worked: randomHours(lawyer.seniority),
        hourly_rate: randomRate(lawyer.rateRange),
      });
    }
  });
  
  // Ensure we have exactly 300 items (adjust if rounding created variance)
  while (items.length < 300) {
    const lawyer = randomItem(LAWYERS);
    items.push({
      timesheet_code: randomItem(WORK_PACKAGE_DISTRIBUTION).code,
      entry_date: randomDateInLastNDays(90),
      lawyer_name: lawyer.name,
      seniority_level: lawyer.seniority,
      narrative: randomItem(NARRATIVES),
      hours_worked: randomHours(lawyer.seniority),
      hourly_rate: randomRate(lawyer.rateRange),
    });
  }
  
  // Sort by date for more realistic import
  return items.slice(0, 300).sort((a, b) => a.entry_date.localeCompare(b.entry_date));
}

/**
 * Import generated test data via edge function
 */
export async function importTimesheetTestData(
  mandateId: string,
  anbieterId: string
): Promise<{ success: boolean; batchId?: string; error?: string }> {
  try {
    console.log('🎲 Generating 300 test timesheet items...');
    const items = generateTimesheetTestData();
    
    console.log('📊 Test data statistics:');
    console.log(`  Total items: ${items.length}`);
    console.log(`  Date range: ${items[0].entry_date} to ${items[items.length - 1].entry_date}`);
    
    const totalBilling = items.reduce((sum, item) => sum + (item.hours_worked * item.hourly_rate), 0);
    console.log(`  Total billing: €${totalBilling.toLocaleString('de-DE', { minimumFractionDigits: 2 })}`);
    
    // Call the import edge function
    console.log('📤 Calling import-timesheet-data edge function...');
    const { data, error } = await supabase.functions.invoke('import-timesheet-data', {
      body: {
        mandate_id: mandateId,
        anbieter_id: anbieterId,
        source_file_name: 'Test_Dataset_300_Items.csv',
        items,
      },
    });
    
    if (error) {
      console.error('❌ Import failed:', error);
      return { success: false, error: error.message };
    }
    
    console.log('✅ Import successful:', data);
    return {
      success: true,
      batchId: data.batch_id,
    };
  } catch (error) {
    console.error('❌ Exception during import:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
