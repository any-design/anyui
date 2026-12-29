import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import type { BreadcrumbItem } from '../types';

type Props = Omit<ComponentPropsWithoutRef<'nav'>, 'children'> & {
  items?: readonly BreadcrumbItem[];
  label?: string;
};

export const Breadcrumb = forwardRef<HTMLElement, Props>(function Breadcrumb(
  { items = [], label = 'Breadcrumb', className = '', ...attrs },
  ref,
) {
  if (!items.length) return null;
  return (
    <nav aria-label={label} {...attrs} ref={ref} className={`a-breadcrumb ${className}`.trim()}>
      <ol role="list">
        {items.map(({ label: text, href }, index) => {
          const current = index === items.length - 1 ? 'page' : undefined;
          return (
            <li key={index}>
              {href ? (
                <a href={href} aria-current={current}>
                  {text}
                </a>
              ) : (
                <span aria-current={current}>{text}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
