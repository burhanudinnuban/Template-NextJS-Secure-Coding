import en from '@/i18n/messages/en.json';
import id from '@/i18n/messages/id.json';
import { DETECTION_RULE_IDS } from './securityAlerts.types';

type RuleTexts = Partial<
  Record<string, Partial<Record<string, { name?: string; description?: string }>>>
>;

describe('detection rule texts', () => {
  it.each([
    ['id', id.securityAlerts.rules as RuleTexts],
    ['en', en.securityAlerts.rules as RuleTexts],
  ])('names and explains every backend rule (%s)', (_locale, rules) => {
    for (const rule of DETECTION_RULE_IDS) {
      const [group = '', name = ''] = rule.split('.');
      expect(rules[group]?.[name]?.name, rule).toBeTruthy();
      expect(rules[group]?.[name]?.description, rule).toBeTruthy();
    }
  });
});
