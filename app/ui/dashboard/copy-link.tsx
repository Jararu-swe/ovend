'use client';

import { useState, useEffect } from 'react';
import { LinkIcon, CheckIcon } from '@heroicons/react/24/outline';
import { AnimatePresence, motion } from 'framer-motion';
import { TELEGRAM_SPRING } from '@/app/ui/motion/primitives';

export default function CopyLinkButton({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  const [storeUrl, setStoreUrl] = useState(`/s/${slug}`);

  useEffect(() => {
    setStoreUrl(`${window.location.origin}/s/${slug}`);
  }, [slug]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2">
      <div className="hidden sm:block truncate rounded-xl border border-[#E6E0D4] bg-[#FAF8F4] px-3.5 py-2 text-xs font-mono text-[#5C6460] max-w-[210px] md:max-w-xs">
        {storeUrl.replace(/^https?:\/\//, '')}
      </div>
      <motion.button
        type="button"
        whileTap={{ scale: 0.965 }}
        transition={{ duration: 0.1 }}
        onClick={copyToClipboard}
        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors ${
          copied ? 'bg-[#0E6B47]' : 'bg-[#141917] hover:bg-[#0E6B47]'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span
              key="copied"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={TELEGRAM_SPRING}
              className="inline-flex items-center gap-1.5"
            >
              <CheckIcon className="h-4 w-4" />
              <span>Copied</span>
            </motion.span>
          ) : (
            <motion.span
              key="copy"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={TELEGRAM_SPRING}
              className="inline-flex items-center gap-1.5"
            >
              <LinkIcon className="h-4 w-4" />
              <span>Copy Store Link</span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
