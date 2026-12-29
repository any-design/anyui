import type { RuleItem } from 'async-validator';

type Rule = RuleItem & { triggerType?: 'change' | 'blur' | 'none' };
type Rules = Record<string, Rule[]>;
type Updates = Record<string, { isValid: boolean; message: string }>;
export function normalizeRules(rules?: Record<string, Rule | Rule[]>): Rules;
export function createValidation(publish: (updates: Updates) => void): {
  clear(rules: Rules, field?: string): void;
  validate(values: Record<string, unknown> | undefined, rules: Rules, field?: string): Promise<boolean>;
};
