import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { badgeText } from '../../../svelte/src/internal/badge.js';

type Props = ComponentPropsWithoutRef<'span'> & {
  count?: number;
  max?: number;
  showZero?: boolean;
  dot?: boolean;
  label?: string;
};

export const Badge = forwardRef<HTMLSpanElement, Props>(function Badge(
  { count, max = 99, showZero = false, dot = false, label, children, className = '', ...attrs },
  ref,
) {
  const text = badgeText(count, max, showZero, dot);
  const attached = children != null && typeof children !== 'boolean';
  return (
    <span {...attrs} ref={ref} className={`a-badge ${className}`.trim()}>
      {children}
      {text !== null && (
        <span
          className={[
            'a-badge__mark',
            dot && 'a-badge__mark--dot',
            attached && 'a-badge__mark--attached',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <span aria-hidden="true">{text}</span>
          {(label || !dot) && <span className="a-badge__description">{label || count}</span>}
        </span>
      )}
    </span>
  );
});
