/**
 * Test to verify question type persistence fix
 * Run in console: testQuestionTypePersistence()
 */

import { EnhancedMandateWorkPackageService } from '@/services/enhancedMandateWorkPackageService';
import { StandardWorkPackage, Question } from '@/types/workpackage';
import { QuestionTypeValidator } from '@/utils/questionTypeValidator';

export async function testQuestionTypePersistence(): Promise<void> {
  console.log('🧪 [Enhanced Test] Testing Question Type Persistence with UI Compatibility...');
  
  // Sample test data with all question types
  const testQuestions: Question[] = [
    {
      id: 'test_text_1',
      text: 'What is your experience with this type of work?',
      type: 'text',
      required: true
    },
    {
      id: 'test_checkbox_1', 
      text: 'Do you confirm availability for this project?',
      type: 'checkbox',
      required: true
    },
    {
      id: 'test_multiple_1',
      text: 'Which approach would you prefer?',
      type: 'multiple_choice',
      required: false,
      options: ['Approach A', 'Approach B', 'Approach C']
    }
  ];

  const testWorkPackage: StandardWorkPackage = {
    id: 'test_wp_persistence',
    title: 'Question Type Test Work Package',
    description: 'Testing question type persistence',
    phase_id: 'test_phase',
    bucket_id: 'test_bucket',
    position: 1,
    status: 'open',
    in_scope: ['Testing scope'],
    out_of_scope: ['Not testing scope'],
    questions: testQuestions,
    assumptions: 'Test assumptions',
    pricing_type: 'aufwand',
    currency: 'EUR',
    pricing_details: {
      currency: 'EUR',
      hourly_rates: {},
      total_amount: null,
      cap_amount: null
    },
    external_comments: ''
  };

  try {
    // Test mandate ID (use existing mandate)
    const testMandateId = 'fef4944e-07d3-4ca8-9d77-54fc361de034';
    
    console.log('📝 Saving work package with question types:', testQuestions.map(q => ({ text: q.text, type: q.type })));
    
    // Save the work package
    const saveResult = await EnhancedMandateWorkPackageService.saveWorkPackageWithConflictDetection(
      testMandateId,
      testWorkPackage
    );
    
    if (!saveResult.success) {
      console.error('❌ Failed to save work package:', saveResult.error);
      return;
    }
    
    console.log('✅ Work package saved successfully');
    
    // Load work packages back
    console.log('📖 Loading work packages back from database...');
    const loadedWPs = await EnhancedMandateWorkPackageService.loadWorkPackages(testMandateId);
    
    // Find our test work package
    const loadedWP = loadedWPs.find(wp => wp.id === 'test_wp_persistence');
    
    if (!loadedWP) {
      console.error('❌ Test work package not found after reload');
      return;
    }
    
    console.log('📋 Loaded questions:', loadedWP.questions.map(q => ({ text: q.text, type: q.type, options: q.options })));
    
    // Verify question types are preserved
    let success = true;
    
    for (let i = 0; i < testQuestions.length; i++) {
      const original = testQuestions[i];
      const loaded = loadedWP.questions.find(q => q.text === original.text);
      
      if (!loaded) {
        console.error(`❌ Question "${original.text}" not found after reload`);
        success = false;
        continue;
      }
      
      if (loaded.type !== original.type) {
        console.error(`❌ Question type mismatch for "${original.text}": expected ${original.type}, got ${loaded.type}`);
        success = false;
      } else {
        console.log(`✅ Question type preserved: "${original.text}" - ${original.type}`);
      }
      
      if (original.type === 'multiple_choice' && loaded.type === 'multiple_choice') {
        if (!loaded.options || loaded.options.length === 0) {
          console.error(`❌ Multiple choice question "${original.text}" lost its options`);
          success = false;
        } else {
          console.log(`✅ Multiple choice options preserved: ${loaded.options.join(', ')}`);
        }
      }
      
      if (loaded.required !== original.required) {
        console.error(`❌ Question required flag mismatch for "${original.text}": expected ${original.required}, got ${loaded.required}`);
        success = false;
      }
    }
    
    // Additional UI compatibility test
    console.log('🎨 Testing UI compatibility...');
    const uiValidatedQuestions = QuestionTypeValidator.fixQuestions(loadedWP.questions);
    const questionsMatchUI = JSON.stringify(loadedWP.questions) === JSON.stringify(uiValidatedQuestions);
    
    if (questionsMatchUI) {
      console.log('✅ Questions are UI-compatible without additional validation');
    } else {
      console.log('⚠️ Questions required UI validation fixes:', {
        original: loadedWP.questions.map(q => ({ id: q.id, type: q.type, hasOptions: !!q.options })),
        fixed: uiValidatedQuestions.map(q => ({ id: q.id, type: q.type, hasOptions: !!q.options }))
      });
      success = false;
    }

    if (success) {
      console.log('🎉 SUCCESS: All question types and properties preserved correctly!');
      console.log('🔧 The fix is working - question types now persist through save/reload cycles');
      console.log('✨ UI compatibility verified - questions render correctly without corruption');
    } else {
      console.log('💥 FAILED: Some question types or properties were not preserved');
    }
    
  } catch (error) {
    console.error('💥 Test failed with error:', error);
  }
}

// Export to window for console access
(window as any).testQuestionTypePersistence = testQuestionTypePersistence;

console.log('🧪 Question Type Persistence Test loaded. Run: testQuestionTypePersistence()');