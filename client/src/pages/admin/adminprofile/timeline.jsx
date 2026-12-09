/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Lucide from 'lucide-react';

export default function Timeline({ activities, onAddLogClick }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');

  const filteredActivities = activities.filter((act) => {
    const matchesSearch =
      act.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      act.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      act.operator.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'ALL' || act.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div id="activity-logs-section">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
            System & Security Audit Log
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            Real-time auditable stream of operator and workspace telemetry events.
          </p>
        </div>

        {onAddLogClick && (
          <button
            type="button"
            id="btn-simulate-event"
            onClick={onAddLogClick}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-850 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition-colors shadow-sm cursor-pointer"
          >
            <Lucide.Plus className="w-3.5 h-3.5 text-neutral-500" />
            Simulate security event
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-3 mb-6">
        <div className="relative">
          <Lucide.Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-400 dark:text-neutral-500" />
          <input
            type="text"
            id="activity-search-field"
            placeholder="Filter by title, content, operator..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded border border-neutral-200 dark:border-neutral-800 bg-transparent text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {['ALL', 'user_verified', 'faculty_added', 'notice_published', 'result_approved', 'student_registered'].map((type) => (
            <button
              key={type}
              type="button"
              id={`filter-tab-${type}`}
              onClick={() => setFilterType(type)}
              className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider whitespace-nowrap transition-colors border cursor-pointer ${
                filterType === type
                  ? 'bg-neutral-950 dark:bg-neutral-50 text-white dark:text-neutral-950 border-neutral-950 dark:border-neutral-50 font-semibold'
                  : 'bg-transparent border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100'
              }`}
            >
              {type === 'ALL' ? 'All events' : type.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Activity List: Straight rows, no timeline graphics */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded divide-y divide-neutral-200 dark:divide-neutral-800">
        <AnimatePresence mode="popLayout">
          {filteredActivities.length > 0 ? (
            filteredActivities.map((act, index) => (
              <motion.div
                key={act.id}
                id={`activity-row-${act.id}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, delay: Math.min(index * 0.02, 0.1) }}
                className="p-4 bg-white dark:bg-transparent flex flex-col md:flex-row md:items-start justify-between gap-4 text-xs"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-neutral-900 dark:text-neutral-100">
                      {act.title}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 font-mono text-[9px] uppercase border border-neutral-200/50 dark:border-neutral-800/50">
                      {act.type.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-neutral-500 dark:text-neutral-450 leading-relaxed">
                    {act.description}
                  </p>
                  <div className="flex items-center gap-1.5 text-neutral-450 dark:text-neutral-500 text-[10px] font-mono">
                    <span>Operator: <span className="text-neutral-600 dark:text-neutral-350">{act.operator}</span></span>
                  </div>
                </div>

                <div className="shrink-0 flex items-center md:items-end flex-row md:flex-col justify-between md:justify-start gap-1 text-[10px] font-mono text-neutral-450 dark:text-neutral-550">
                  <span>{act.timestamp}</span>
                  <span className="hidden md:inline-block px-1.5 py-0.2 rounded border border-emerald-500/10 dark:border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 text-[9px] uppercase font-bold tracking-widest font-mono">
                    audit ok
                  </span>
                </div>
              </motion.div>
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 text-center text-neutral-500 dark:text-neutral-500 font-mono text-xs"
            >
              No matching activity logs found.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
