import { forwardRef, type ComponentPropsWithoutRef } from 'react';

type Props = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  shape?: 'line' | 'circle' | 'block';
  animated?: boolean;
};

export const Skeleton = forwardRef<HTMLSpanElement, Props>(function Skeleton(
  { shape = 'line', animated = true, className, ...attrs },
  ref,
) {
  return (
    <span
      {...attrs}
      ref={ref}
      aria-hidden="true"
      className={[
        'a-skeleton',
        `a-skeleton--${shape}`,
        animated && 'a-skeleton--animated',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    />
  );
});
