// Import the JSON files
import enData from './holland_test_en.json';
import frData from './holland_test_fr.json';

export interface Question {
  text: string;
  type: 'checkbox' | 'rating';
  scale?: number[];
}

export interface QuestionObject {
  id: string;
  text: string;
  type: 'checkbox' | 'radio' | 'text' | 'scale';
  options?: string[]; // For radio/select
  required?: boolean;
}

export interface Category {
  type: 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
  questions: (string | QuestionObject)[];
}

export interface Section {
  id: string;
  title: string;
  answer_type: 'checkbox' | 'rating' | 'scale';
  categories: { [key: string]: (string | QuestionObject)[] };
  scale?: number[];
}

export interface TestStructure {
  sections: Section[];
}

export interface MultiLanguageTestStructure {
  en: TestStructure;
  fr: TestStructure;
}

export const multiLanguageTestStructure: MultiLanguageTestStructure = {
  en: enData as unknown as TestStructure,
  fr: frData as unknown as TestStructure
};

export const getTestStructure = (language: 'en' | 'fr'): TestStructure => {
  return multiLanguageTestStructure[language];
};

export const availableLanguages = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' }
];
