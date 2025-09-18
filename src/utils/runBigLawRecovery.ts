import { recoverBigLawData, checkDataRecoveryNeeded } from './bigLawDataRecovery';

/**
 * Quick script to run Big Law data recovery for the current RFP
 */
export async function runRecoveryForCurrentRFP() {
  const rfpId = 'a5fed7c5-5b7c-453d-b8de-482f433af39d';
  
  console.log('Checking if data recovery is needed...');
  const check = await checkDataRecoveryNeeded(rfpId);
  
  if (check.needsRecovery) {
    console.log('Data recovery needed for:', check.anbieter.map(a => a.anbieter_name));
    
    for (const anbieter of check.anbieter) {
      if (anbieter.anbieter_name === 'Big Law') {
        console.log('Running data recovery for Big Law...');
        const result = await recoverBigLawData(rfpId);
        console.log('Recovery result:', result);
        return result;
      }
    }
  } else {
    console.log('No data recovery needed');
    return { success: true, message: 'No recovery needed' };
  }
}

// Auto-run the recovery
if (typeof window !== 'undefined') {
  (window as any).runBigLawRecovery = runRecoveryForCurrentRFP;
}