import Schema from 'async-validator';

// Native ESM importing async-validator's CommonJS build gets { default: Schema }.
const Validator = Schema.default ?? Schema;

export function normalizeRules(rules) {
  return Object.fromEntries(Object.entries(rules ?? {}).map(([field, value]) => [
    field, (Array.isArray(value) ? value : [value]).map(rule => ({ triggerType: 'change', ...rule })),
  ]));
}

// A whole-form validation can finish after a newer field validation (or clear).
// Only publish results for the fields still owned by each request.
export function createValidation(publish) {
  const pending = new Map();

  function clear(rules, field) {
    const fields = field ? [field] : [...new Set([...Object.keys(rules), ...pending.keys()])];
    for (const name of fields) pending.delete(name);
    publish(Object.fromEntries(fields.map(name => [name, { isValid: true, message: '' }])));
  }

  async function validate(values, rules, field) {
    const fields = field ? (Object.hasOwn(rules, field) ? [field] : []) : Object.keys(rules);
    if (!fields.length) return true;
    if (!values) throw new Error('Invalid form values.');
    const token = Symbol();
    for (const name of fields) pending.set(name, token);
    const validator = new Validator(field ? { [field]: rules[field] } : rules);
    let errors = [];
    try {
      await validator.validate({ ...values }, { suppressWarning: true });
    } catch (reason) {
      if (!Array.isArray(reason?.errors)) throw reason;
      errors = reason.errors;
    }

    const updates = [];
    for (const name of fields) {
      if (pending.get(name) !== token) continue;
      pending.delete(name);
      const error = errors.find(item =>
        item.field === name || (item.field?.startsWith(name + '.') && !Object.hasOwn(rules, item.field)),
      );
      updates.push([name, {
        isValid: !error,
        message: error ? error.message || name + ' is invalid' : '',
      }]);
    }
    if (updates.length) publish(Object.fromEntries(updates));
    return errors.length === 0;
  }

  return { clear, validate };
}
