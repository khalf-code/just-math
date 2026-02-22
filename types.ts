
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import * as THREE from 'three';

export enum GameStatus {
  LOADING = 'LOADING',
  IDLE = 'IDLE',
  APPROACH = 'APPROACH',
  LEGAL = 'LEGAL',
  PROFILE_SELECT = 'PROFILE_SELECT',
  LEVEL_SELECT = 'LEVEL_SELECT',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY',
  PARENT_DASHBOARD = 'PARENT_DASHBOARD'
}

export type HandType = 'left' | 'right';

export enum DifficultyLevel {
  CP = 'CP',
  CE1 = 'CE1',
  CE2 = 'CE2',
  CM1 = 'CM1',
  CM2 = 'CM2'
}

export interface ScoreEntry {
  level: DifficultyLevel;
  score: number;
  date: number;
}

export interface UserProfile {
  id: string;
  name: string;
  history: ScoreEntry[];
}

export interface MathProblem {
  question: string;
  correctAnswer: number;
  wrongAnswer: number;
}

export interface TargetData {
  id: string;
  value: number;
  isCorrect: boolean;
  time: number;     // Time relative to spawn
  lineIndex: number; // 0-3 (horizontal position)
  lineLayer: number; // 0-2 (vertical position)
  hit?: boolean;
  missed?: boolean;
  hitTime?: number;
}

export interface HandPositions {
  left: THREE.Vector3 | null;
  right: THREE.Vector3 | null;
  leftVelocity: THREE.Vector3;
  rightVelocity: THREE.Vector3;
}

export const COLORS = {
  left: '#ef4444',
  right: '#3b82f6',
  correct: '#22c55e', // Green
  wrong: '#ef4444',   // Red
  gold: '#fbbf24'
};

export type Language = 'fr' | 'en';
