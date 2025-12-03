import { RIASECScores, TestAnswers } from '../types';
import { getTestStructure } from '../data/multiLanguageTestStructure';

export const calculateRIASECScores = (answers: TestAnswers, language: 'en' | 'fr' = 'en'): RIASECScores => {
  const scores: RIASECScores = {
    R: 0,
    I: 0,
    A: 0,
    S: 0,
    E: 0,
    C: 0
  };

  // Get test structure based on language
  const testStructure = getTestStructure(language);

  // Calculate scores for all sections
  testStructure.sections.forEach(section => {
    // Handle categories as object with keys
    Object.entries(section.categories).forEach(([categoryType, questions]) => {
      (questions as string[]).forEach(question => {
        const answer = answers.activities[question];
        
        if (section.answer_type === 'scale') {
          // For scale questions, add the numeric value
          if (typeof answer === 'number' && answer > 0) {
            scores[categoryType as keyof RIASECScores] += answer;
          }
        } else {
          // For checkbox questions, add 1 if checked
          if (answer === true) {
            scores[categoryType as keyof RIASECScores]++;
          }
        }
      });
    });
  });

  return scores;
};

export const getTopCategories = (scores: RIASECScores, count: number = 3): string[] => {
  const sortedCategories = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .map(([category]) => category);
  
  return sortedCategories.slice(0, count);
};

export const generateShareId = (): string => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};
