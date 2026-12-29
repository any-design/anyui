export const createPreferences = () => ({
  enabled: true,
  terms: true,
  tags: ['Art'] as Array<string | number>,
  day: 0 as number | undefined,
  mode: 1 as number | undefined,
  volume: 40,
});

export const days = [0, 1, 2].map((value) => ({ label: value, value }));
export const modes = [{ label: 'Light', value: 0 }, { label: 'Dark', value: 1 }];
export const preferenceRules = {
  tags: [{ type: 'array' as const, min: 1, required: true, message: 'Choose a topic' }],
  day: [{ type: 'number' as const, required: true, triggerType: 'blur' as const, message: 'Choose a day' }],
};

export function summarize(values: ReturnType<typeof createPreferences>) {
  const terms = values.terms ? 'Agreed' : 'Pending';
  const status = values.enabled ? 'On' : 'Off';
  const tags = values.tags.join(', ') || 'None';
  return [status, terms, tags, values.day ?? '–', values.mode ?? '–', values.volume].join(' · ');
}
