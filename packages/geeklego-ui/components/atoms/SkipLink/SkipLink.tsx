"use client"
import { forwardRef, memo, useMemo } from 'react';
import type { SkipLinkProps, SkipLinkSize } from './SkipLink.types';
import { sanitizeHref } from '../../utils/security/sanitize';

// Size classes — hoisted to module scope (never recomputed)
const sizeClasses: Record<SkipLinkSize, string> = {
  sm: 'h-[var(--skip-link-height-sm)] py-[var(--skip-link-py-sm)] px-[var(--skip-link-px-sm)] text-button-sm',
  md: 'h-[var(--skip-link-height-md)] py-[var(--skip-link-py-md)] px-[var(--skip-link-px-md)] text-button-md',
};

// Base classes — static, never changes
const BASE_CLASSES = 'skip-link content-nowrap focus-visible:outline-none focus-visible:focus-ring';

export const SkipLink = memo(
  forwardRef<HTMLAnchorElement, SkipLinkProps>(
    (
      {
        href,
        size = 'md',
        forceVisible = false,
        children = 'Skip to main content',
        className,
        ...rest
      },
      ref,
    ) => {
      const safeHref = useMemo(() => sanitizeHref(href), [href]);

      const classes = useMemo(
        () =>
          [
            BASE_CLASSES,
            sizeClasses[size],
            forceVisible ? 'skip-link--force-visible' : '',
            className,
          ]
            .filter(Boolean)
            .join(' '),
        [size, forceVisible, className],
      );

      return (
        <a ref={ref} href={safeHref} className={classes} {...rest}>
          {children}
        </a>
      );
    },
  ),
);

SkipLink.displayName = 'SkipLink';
