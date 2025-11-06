/**
 * Utility functions for generating timesheet codes for Work Packages
 * Format: {PhaseNumber}.{WorkPackageNumber} (e.g., "1.1", "1.2", "2.1")
 */

import { StandardWorkPackage, StandardBucket } from '@/types/workpackage';

/**
 * Generates a timesheet code for a work package based on its position
 * within the phase and the phase's position in the template
 */
export function generateTimesheetCode(
  workPackageId: string,
  buckets: StandardBucket[],
  workPackages: StandardWorkPackage[]
): string {
  console.log('🔍 [TIMESHEET_GEN] Generating code for:', {
    workPackageId,
    bucketsCount: buckets.length,
    workPackagesCount: workPackages.length
  });

  // Find the work package
  const workPackage = workPackages.find(wp => wp.id === workPackageId);
  if (!workPackage) {
    console.log('🔍 [TIMESHEET_GEN] Work package not found');
    return '';
  }

  // Find the bucket/phase this work package belongs to
  const bucketId = workPackage.bucket_id || workPackage.phase_id;
  if (!bucketId) {
    console.log('🔍 [TIMESHEET_GEN] No bucket_id found for:', workPackage.title);
    return '';
  }

  const bucket = buckets.find(b => b.id === bucketId);
  if (!bucket) {
    console.log('🔍 [TIMESHEET_GEN] Bucket not found:', bucketId);
    return '';
  }

  // Calculate phase number (buckets sorted by position from left to right)
  const sortedBuckets = [...buckets].sort((a, b) => a.position - b.position);
  const phaseNumber = sortedBuckets.findIndex(b => b.id === bucket.id) + 1;

  // Calculate work package number within the phase (sorted by position from top to bottom)
  const workPackagesInPhase = workPackages
    .filter(wp => (wp.bucket_id === bucketId || wp.phase_id === bucketId))
    .sort((a, b) => a.position - b.position);
  
  const wpNumber = workPackagesInPhase.findIndex(wp => wp.id === workPackageId) + 1;

  const code = `${phaseNumber}.${wpNumber}`;
  console.log('🔍 [TIMESHEET_GEN] Generated code:', code, 'for', workPackage.title);
  return code;
}

/**
 * Generates timesheet codes for all work packages in a template
 * Returns a Map with work package ID as key and timesheet code as value
 */
export function generateAllTimesheetCodes(
  buckets: StandardBucket[],
  workPackages: StandardWorkPackage[]
): Map<string, string> {
  const codeMap = new Map<string, string>();
  
  workPackages.forEach(wp => {
    const code = generateTimesheetCode(wp.id, buckets, workPackages);
    if (code) {
      codeMap.set(wp.id, code);
    }
  });
  
  return codeMap;
}