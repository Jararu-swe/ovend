'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Telegram-inspired motion grammar:
 * Fast initiation, critically-damped settling (zero sluggishness or toysy wobble),
 * and full interruptibility on repeated user input.
 */
export const TELEGRAM_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 34,
  mass: 0.8,
};

export const SHEET_SPRING = {
  type: 'spring' as const,
  stiffness: 390,
  damping: 33,
  mass: 0.9,
};

export const ACCORDION_EASE = [0.22, 1, 0.36, 1] as const;

/** Tactile button / row press micro-feedback */
export function PressScale({
  children,
  className = '',
  scale = 0.975,
}: {
  children: React.ReactNode;
  className?: string;
  scale?: number;
}) {
  return (
    <motion.div
      whileTap={{ scale }}
      transition={{ duration: 0.1 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Shared-element sliding segmented pill selector (Telegram folder-tab feel) */
export interface SegmentedTabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId = 'segmented-pill',
  className = '',
  variant = 'sand',
}: {
  options: SegmentedTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId?: string;
  className?: string;
  variant?: 'sand' | 'white';
}) {
  const trackBg =
    variant === 'sand'
      ? 'bg-[#F3EFE6] border border-[#E6E0D4]'
      : 'bg-white border border-[#E6E0D4] shadow-xs';

  return (
    <div
      role="tablist"
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl p-1 ${trackBg} ${className}`}
    >
      {options.map((option) => {
        const isActive = option.id === value;
        return (
          <button
            key={option.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(option.id)}
            className={`relative z-10 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
              isActive
                ? 'text-[#141917]'
                : 'text-[#5C6460] hover:text-[#141917]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={TELEGRAM_SPRING}
                className="absolute inset-0 -z-10 rounded-lg bg-white shadow-sm ring-1 ring-[#E6E0D4]/80"
              />
            )}
            <span>{option.label}</span>
            {typeof option.count === 'number' && (
              <span
                className={`inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums transition-colors ${
                  isActive
                    ? 'bg-[#0E6B47]/10 text-[#0E6B47]'
                    : 'bg-[#E6E0D4]/70 text-[#5C6460]'
                }`}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Telegram-style animated counter pill that pops only when value changes */
export function CountBadge({
  count,
  className = '',
}: {
  count: number;
  className?: string;
}) {
  if (count <= 0) return null;
  const label = count > 99 ? '99+' : String(count);

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={label}
        initial={{ scale: 0.72, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.72, opacity: 0 }}
        transition={TELEGRAM_SPRING}
        className={`inline-flex items-center justify-center rounded-full tabular-nums ${className}`}
      >
        {label}
      </motion.span>
    </AnimatePresence>
  );
}

/** Smooth height + opacity accordion container */
export function CollapsePanel({
  isOpen,
  children,
  className = '',
}: {
  isOpen: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{
            height: 'auto',
            opacity: 1,
            transition: {
              height: { duration: 0.24, ease: ACCORDION_EASE },
              opacity: { duration: 0.18, delay: 0.04 },
            },
          }}
          exit={{
            height: 0,
            opacity: 0,
            transition: {
              height: { duration: 0.2, ease: ACCORDION_EASE },
              opacity: { duration: 0.12 },
            },
          }}
          className={`overflow-hidden ${className}`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Bottom-sheet on mobile, spring dialog on desktop */
export function SpringSheet({
  isOpen,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
  closeOnBackdrop = true,
  labelledBy,
}: {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  closeOnBackdrop?: boolean;
  labelledBy?: string;
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeOnBackdrop ? onClose : undefined}
            className="fixed inset-0 bg-[#141917]/50 backdrop-blur-[3px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={SHEET_SPRING}
            className={`relative z-10 w-full ${maxWidthClass}`}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Crisp entrance animation (snappy settle, no floaty drift) */
export function CrispReveal({
  children,
  delay = 0,
  className = '',
  y = 14,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.34, delay, ease: ACCORDION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
