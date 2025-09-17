/**
 * Question Type Validator and Fixer
 * Ensures question types are preserved during save operations
 */

import { Question } from "@/types/workpackage";

export class QuestionTypeValidator {
  
  /**
   * Validates that a question has a proper type and structure
   */
  static validateQuestion(question: any): question is Question {
    if (!question || typeof question !== 'object') {
      console.warn('🔍 [QuestionTypeValidator] Invalid question object:', question);
      return false;
    }

    // Check required fields
    if (!question.id || !question.text || !question.type) {
      console.warn('🔍 [QuestionTypeValidator] Missing required fields:', {
        hasId: !!question.id,
        hasText: !!question.text,
        hasType: !!question.type,
        question
      });
      return false;
    }

    // Check valid type
    const validTypes = ['text', 'checkbox', 'multiple_choice'];
    if (!validTypes.includes(question.type)) {
      console.warn('🔍 [QuestionTypeValidator] Invalid question type:', {
        type: question.type,
        validTypes,
        question
      });
      return false;
    }

    // Check multiple choice structure
    if (question.type === 'multiple_choice') {
      if (!Array.isArray(question.options) || question.options.length === 0) {
        console.warn('🔍 [QuestionTypeValidator] Multiple choice question missing options:', question);
        return false;
      }
    }

    return true;
  }

  /**
   * Validates and fixes a question object, ensuring type integrity
   */
  static fixQuestion(question: any): Question {
    console.log('🔍 [QuestionTypeValidator.fixQuestion] Processing:', {
      id: question?.id,
      type: question?.type,
      text: question?.text,
      hasOptions: !!question?.options,
      options: question?.options
    });

    // Ensure basic structure
    const fixed: Question = {
      id: question.id || `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      text: question.text || '',
      type: 'text', // Default to text, will be inferred or corrected below
      required: question.required || false
    };

    // Smart type inference and preservation
    let inferredType = question.type;
    
    // If no type specified, try to infer from content
    if (!inferredType || !['text', 'checkbox', 'multiple_choice'].includes(inferredType)) {
      // Infer from options existence
      if (Array.isArray(question.options) && question.options.length > 0) {
        inferredType = 'multiple_choice';
      }
      // Infer from question text patterns
      else if (question.text) {
        const text = question.text.toLowerCase();
        if (text.includes('ja/nein') || text.includes('checkbox') || text.includes('confirm')) {
          inferredType = 'checkbox';
        } else if (text.includes('auswahl') || text.includes('wählen') || text.includes('option')) {
          inferredType = 'multiple_choice';
        } else {
          inferredType = 'text';
        }
      } else {
        inferredType = 'text';
      }
    }

    fixed.type = inferredType as 'text' | 'checkbox' | 'multiple_choice';

    // Ensure multiple choice has options - preserve existing or add defaults
    if (fixed.type === 'multiple_choice') {
      if (!Array.isArray(question.options) || question.options.length === 0) {
        console.warn('🔍 [QuestionTypeValidator] Adding default options for multiple choice question');
        fixed.options = ['Option 1', 'Option 2'];
      } else {
        // Filter and clean options, preserve non-empty ones
        fixed.options = question.options
          .filter((opt: any) => typeof opt === 'string' && opt.trim())
          .map((opt: string) => opt.trim());
        
        // Ensure at least two options
        if (fixed.options.length === 0) {
          fixed.options = ['Option 1', 'Option 2'];
        } else if (fixed.options.length === 1) {
          fixed.options.push('Option 2');
        }
      }
    }

    // Remove options property for non-multiple-choice questions to prevent confusion
    if (fixed.type !== 'multiple_choice' && 'options' in fixed) {
      delete (fixed as any).options;
    }

    console.log('🔍 [QuestionTypeValidator.fixQuestion] Fixed result:', {
      id: fixed.id,
      type: fixed.type,
      hasOptions: !!fixed.options,
      optionsCount: fixed.options?.length,
      originalType: question.type,
      inferredType
    });

    return fixed;
  }

  /**
   * Validates and fixes an array of questions
   */
  static fixQuestions(questions: any[]): Question[] {
    if (!Array.isArray(questions)) {
      console.warn('🔍 [QuestionTypeValidator] Questions is not an array:', questions);
      return [];
    }

    console.log('🔍 [QuestionTypeValidator.fixQuestions] Processing', questions.length, 'questions');

    const fixed = questions.map(q => this.fixQuestion(q));
    
    console.log('🔍 [QuestionTypeValidator.fixQuestions] Fixed questions:', {
      originalCount: questions.length,
      fixedCount: fixed.length,
      typeDistribution: fixed.reduce((acc, q) => {
        acc[q.type] = (acc[q.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    });

    return fixed;
  }

  /**
   * Detects if questions have been corrupted (all showing as 'text')
   */
  static detectQuestionCorruption(questions: Question[]): boolean {
    if (!Array.isArray(questions) || questions.length === 0) {
      return false;
    }

    // If all questions are text type, this might indicate corruption
    const allText = questions.every(q => q.type === 'text');
    const hasLegacyIds = questions.some(q => q.id && q.id.includes('legacy_'));
    
    if (allText && hasLegacyIds && questions.length > 1) {
      console.warn('🔍 [QuestionTypeValidator] Detected potential question corruption:', {
        questionsCount: questions.length,
        allText,
        hasLegacyIds,
        questions: questions.map(q => ({ id: q.id, text: q.text, type: q.type }))
      });
      return true;
    }

    return false;
  }
}