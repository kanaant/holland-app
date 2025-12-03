export interface Translations {
  title: string;
  subtitle: string;
  languageLabel: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  startButton: string;
  assessmentTime: string;
  localSave: string;
  nameRequired: string;
  emailRequired: string;
  invalidEmail: string;
  // Test page translations
  testTitle: string;
  sectionProgress: string;
  questionInstruction: string;
  scaleInstruction: string;
  previousButton: string;
  nextButton: string;
  finishButton: string;
  progressTitle: string;
  step: string;
  of: string;
  consent: string;
}

export const translations: Record<'en' | 'fr', Translations> = {
  en: {
    title: 'Holland Test',
    subtitle: 'Discover your career personality with the Holland Test (RIASEC)',
    languageLabel: 'Language',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    emailLabel: 'Email Address',
    emailPlaceholder: 'Enter your email address',
    startButton: 'Start Assessment',
    assessmentTime: 'This assessment will take approximately 10-15 minutes to complete.',
    localSave: 'Your responses will be saved locally and you can resume at any time.',
    nameRequired: 'Name is required',
    emailRequired: 'Email is required',
    invalidEmail: 'Please enter a valid email address',
    // Test page translations
    testTitle: 'Holland Test',
    sectionProgress: 'Section',
    questionInstruction: 'Please indicate which activities interest you by checking the boxes below.',
    scaleInstruction: 'Please rate each skill on a scale of 1 (low) to 5 (high).',
    previousButton: 'Previous',
    nextButton: 'Next',
    finishButton: 'Finish',
    progressTitle: 'Progress',
    step: 'Step',
    of: 'of',
    consent: 'I agree to share my name and results on the public status page. (Email will never be shared)'
  },
  fr: {
    title: 'Test de Holland',
    subtitle: 'Découvrez votre personnalité professionnelle avec le Test de Holland (RIASEC)',
    languageLabel: 'Langue',
    fullNameLabel: 'Nom complet',
    fullNamePlaceholder: 'Entrez votre nom complet',
    emailLabel: 'Adresse e-mail',
    emailPlaceholder: 'Entrez votre adresse e-mail',
    startButton: 'Commencer l\'évaluation',
    assessmentTime: 'Cette évaluation prendra environ 10-15 minutes à compléter.',
    localSave: 'Vos réponses seront sauvegardées localement et vous pourrez reprendre à tout moment.',
    nameRequired: 'Le nom est requis',
    emailRequired: 'L\'e-mail est requis',
    invalidEmail: 'Veuillez entrer une adresse e-mail valide',
    // Test page translations
    testTitle: 'Test de Holland',
    sectionProgress: 'Section',
    questionInstruction: 'Veuillez indiquer quelles activités vous intéressent en cochant les cases ci-dessous.',
    scaleInstruction: 'Veuillez évaluer chaque compétence sur une échelle de 1 (faible) à 5 (élevé).',
    previousButton: 'Précédent',
    nextButton: 'Suivant',
    finishButton: 'Terminer',
    progressTitle: 'Progression',
    step: 'Étape',
    of: 'sur',
    consent: 'J\'accepte de partager mon nom et mes résultats sur la page publique de statut. (L\'e-mail ne sera jamais partagé)'
  }
};
