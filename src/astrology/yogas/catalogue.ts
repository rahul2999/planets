import type { Combination } from '../analysis';
import { context } from './context';
import { exchanges, houseYogas, conjunctions } from './families';
import { nabhasa } from './nabhasa';
import { phala } from './phaladipika';
import { studyRules } from './study';
import { resources } from './resources';
import { named } from './named';

export const catalogue = [
  ...named,
  ...studyRules,
  ...resources,
  ...phala,
  ...nabhasa,
  ...houseYogas,
  ...exchanges,
  ...conjunctions,
];
export const definitionByName = new Map(catalogue.map((entry) => [entry.name, entry]));
export function evaluateYogas(...args: Parameters<typeof context>): Combination[] {
  const chart = context(...args);
  return catalogue.map(({ name, rule, check }) => {
    const members = check(chart);
    return [name, !!members, rule, members ? [...new Set(members)] : []];
  });
}
