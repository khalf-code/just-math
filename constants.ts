
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { DifficultyLevel } from "./types";

// Game World Config
export const PLAYER_Z = 0;
export const SPAWN_Z = -20; // Point d'apparition des cibles

export const LANE_WIDTH = 1.0;
export const LAYER_HEIGHT = 0.8;
export const NOTE_SIZE = 0.6;

// Positions des 4 couloirs
export const LANE_X_POSITIONS = [-1.5 * LANE_WIDTH, -0.5 * LANE_WIDTH, 0.5 * LANE_WIDTH, 1.5 * LANE_WIDTH];
export const LAYER_Y_POSITIONS = [1.0, 1.8, 2.6];

/**
 * Configuration des niveaux
 * Tous les niveaux commencent désormais à la même vitesse (3.0)
 * La difficulté réside initialement uniquement dans la complexité mathématique.
 * La vitesse augmente dynamiquement avec les bonnes réponses.
 */
export const LEVEL_CONFIG: Record<DifficultyLevel, { label: string, desc: string, speed: number, missZ: number }> = {
  [DifficultyLevel.CP]: { 
      label: 'CP', 
      desc: 'Additions & Soustractions (0-10)',
      speed: 3.0,    
      missZ: 6.0       
  },
  [DifficultyLevel.CE1]: { 
      label: 'CE1', 
      desc: 'Calculs jusqu\'à 20 & Doubles',
      speed: 3.0, 
      missZ: 6.0 
  },
  [DifficultyLevel.CE2]: { 
      label: 'CE2', 
      desc: 'Multiplications (x2, x5, x10)',
      speed: 3.0,    
      missZ: 6.0 
  },
  [DifficultyLevel.CM1]: { 
      label: 'CM1', 
      desc: 'Multiplications & Divisions simples',
      speed: 3.0,      
      missZ: 6.0 
  },
  [DifficultyLevel.CM2]: { 
      label: 'CM2', 
      desc: 'Priorités & Grands Nombres',
      speed: 3.0,    
      missZ: 6.0     
  },
};
