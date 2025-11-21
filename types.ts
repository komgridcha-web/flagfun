export interface Question {
  isoCode: string;
  countryName: string;
  options: string[];
  funFact: string;
}

export type GameState = 'START' | 'LOADING' | 'PLAYING' | 'FINISHED' | 'ERROR';

export interface QuizConfig {
  difficulty: 'easy' | 'medium';
  questionCount: number;
}