export interface UserData {
  id?: string;
  name: string;
  email: string;
  scores?: RIASECScores;
  answers?: TestAnswers;
  submittedAt?: Date;
  shareId?: string;
}

export interface RIASECScores {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
}

export interface TestAnswers {
  activities: { [key: string]: boolean | number | string };
}

export interface TestProgress {
  currentSection: number;
  completedSections: string[];
  answers: TestAnswers;
}

export interface CategoryType {
  R: 'Realistic';
  I: 'Investigative';
  A: 'Artistic';
  S: 'Social';
  E: 'Enterprising';
  C: 'Conventional';
}

export const CATEGORY_LABELS: CategoryType = {
  R: 'Realistic',
  I: 'Investigative',
  A: 'Artistic',
  S: 'Social',
  E: 'Enterprising',
  C: 'Conventional'
};

export const CATEGORY_DESCRIPTIONS = {
  R: 'Practical, physical, hands-on problem solvers',
  I: 'Analytical, intellectual, scientific',
  A: 'Creative, original, independent, chaotic',
  S: 'Helpful, cooperative, supportive',
  E: 'Persuasive, leadership, managing',
  C: 'Detail-oriented, organizing, clerical'
};
