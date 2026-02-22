
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { DifficultyLevel, MathProblem, Language } from './types';
import { translations } from './translations';

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const generateMathProblem = (level: DifficultyLevel, lang: Language = 'fr'): MathProblem => {
  let q = "";
  let a = 0;
  let w = 0;
  const t = translations[lang].math;

  switch (level) {
    case DifficultyLevel.CP: {
      const isAdd = Math.random() > 0.4;
      if (isAdd) {
        const x = randomInt(1, 5);
        const y = randomInt(1, 4);
        q = `${x} + ${y}`;
        a = x + y;
      } else {
        const x = randomInt(3, 9);
        const y = randomInt(1, x);
        q = `${x} - ${y}`;
        a = x - y;
      }
      break;
    }
    case DifficultyLevel.CE1: {
      const type = Math.random();
      if (type < 0.3) {
        const x = randomInt(1, 10);
        q = `${t.doubleOf} ${x}`;
        a = x * 2;
      } else if (type < 0.7) {
        const x = randomInt(5, 12);
        const y = randomInt(2, 8);
        q = `${x} + ${y}`;
        a = x + y;
      } else {
        const x = randomInt(10, 20);
        const y = randomInt(1, 9);
        q = `${x} - ${y}`;
        a = x - y;
      }
      break;
    }
    case DifficultyLevel.CE2: {
      const tables = [2, 5, 10];
      const table = tables[randomInt(0, 2)];
      const x = randomInt(1, 10);
      q = `${x} x ${table}`;
      a = x * table;
      break;
    }
    case DifficultyLevel.CM1: {
      if (Math.random() > 0.3) {
        const x = randomInt(2, 9);
        const y = randomInt(2, 9);
        q = `${x} x ${y}`;
        a = x * y;
      } else {
        const y = randomInt(2, 5);
        const res = randomInt(2, 10);
        const x = y * res;
        q = `${x} ÷ ${y}`;
        a = res;
      }
      break;
    }
    case DifficultyLevel.CM2: {
      if (Math.random() > 0.5) {
        const x = randomInt(2, 5);
        const y = randomInt(2, 5);
        const z = randomInt(1, 10);
        q = `${x} x ${y} + ${z}`;
        a = (x * y) + z;
      } else {
        const x = randomInt(50, 100);
        const y = randomInt(10, 40);
        q = `${x} - ${y}`;
        a = x - y;
      }
      break;
    }
  }

  const drift = Math.random() > 0.5 ? 1 : (Math.random() > 0.5 ? 2 : 10);
  w = Math.random() > 0.5 ? a + drift : a - drift;
  if (w === a || w < 0) w = a + 1;

  return {
    question: q,
    correctAnswer: a,
    wrongAnswer: w
  };
};
