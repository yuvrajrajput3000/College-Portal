/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import * as Lucide from 'lucide-react';

export default function StatCard({ card }) {
  // Dynamically resolve icon from string
  const LucideIcon = Lucide[card.iconName] || Lucide.HelpCircle;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6, transition: { duration: 0.2, ease: 'easeOut' } }}
      className="relative overflow-hidden rounded-2xl border border-neutral-200/60 dark:border-white/[0.08] bg-white dark:bg-white/[0.02] dark:premium-card p-6 shadow-[0_4px_20px_rgba(0,0,0,0.01)] dark:shadow-none transition-all duration-300 group"
    >
      {/* Decorative gradient overlay inside card hover */}
      <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/0 via-indigo-500/0 to-indigo-500/[0.02] dark:to-indigo-500/[0.05] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="flex items-start justify-between">
        <div className="p-3.5 bg-neutral-100/80 dark:bg-white/[0.04] rounded-xl text-neutral-800 dark:text-neutral-100 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-300">
          <LucideIcon className="w-5 h-5 stroke-[1.8]" />
        </div>
        <span className="text-[10px] font-mono tracking-widest font-semibold uppercase text-neutral-400 dark:text-neutral-500 bg-neutral-100/50 dark:bg-white/[0.03] px-2 py-0.5 rounded-full">
          {card.badgeText}
        </span>
      </div>

      <div className="mt-5 flex flex-col">
        <span className="text-[11px] font-mono font-medium tracking-wide text-neutral-500 dark:text-indigo-300/80 uppercase italic">
          // {card.title}
        </span>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-3xl md:text-4xl font-display font-black tracking-tight text-neutral-900 dark:text-indigo-400 dark:indigo-glow transition-colors">
            {typeof card.value === 'number' ? card.value.toLocaleString() : card.value}
          </span>
        </div>
        <p className="text-xs text-neutral-400 dark:text-neutral-400 mt-2 line-clamp-1">
          {card.description}
        </p>
      </div>

      {/* Modern micro line progress indicator */}
      <div className="absolute bottom-0 left-0 h-[2px] bg-indigo-500 w-0 group-hover:w-full transition-all duration-500 ease-in-out" />
    </motion.div>
  );
}
