/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Lucide from 'lucide-react';

export default function NotificationPanel({
  isOpen,
  onClose,
  notifications,
  onMarkAllAsRead,
  onClearNotification,
}) {
  
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success':
        return <Lucide.CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'alert':
        return <Lucide.AlertCircle className="w-4 h-4 text-amber-500" />;
      case 'update':
        return <Lucide.Zap className="w-4 h-4 text-indigo-500" />;
      default:
        return <Lucide.Info className="w-4 h-4 text-sky-500" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Transparent Backdrop to close on clicking elsewhere */}
          <div className="fixed inset-0 z-40" onClick={onClose} />

          {/* Floating Card */}
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-14 w-80 md:w-96 rounded border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xl z-50 overflow-hidden font-sans"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-neutral-100 dark:border-white/[0.06] bg-neutral-50/50 dark:bg-white/[0.005]">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500">
                  <Lucide.Bell className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-xs font-bold text-neutral-800 dark:text-neutral-100">
                    Notifications
                  </span>
                  <p className="text-[10px] font-mono text-neutral-400 dark:text-neutral-500">
                    {notifications.filter((n) => n.unread).length} Unread System Messages
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onMarkAllAsRead}
                  className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
                <span className="text-neutral-300 dark:text-neutral-700 text-xs">|</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-[10px] font-mono text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-72 overflow-y-auto divide-y divide-neutral-100 dark:divide-white/[0.04]">
              {notifications.length > 0 ? (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 flex gap-3 hover:bg-neutral-50/80 dark:hover:bg-white/[0.01] transition-all relative ${
                      item.unread ? 'bg-indigo-50/10 dark:bg-indigo-500/[0.015]' : ''
                    }`}
                  >
                    {/* Status marker */}
                    {item.unread && (
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    )}

                    <div className="flex-shrink-0 mt-0.5 pb-2">
                      <div className="p-1.5 rounded-lg bg-neutral-100/50 dark:bg-white/[0.04]">
                        {getNotificationIcon(item.type)}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-neutral-800 dark:text-white truncate">
                          {item.title}
                        </p>
                        <span className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500 whitespace-nowrap">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-relaxed mt-1">
                        {item.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onClearNotification(item.id)}
                      className="text-neutral-300 hover:text-neutral-500 dark:text-neutral-700 dark:hover:text-neutral-400 p-1 self-start cursor-pointer transition-colors"
                      title="Clear notification"
                    >
                      <Lucide.Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs font-mono text-neutral-400 dark:text-neutral-500">
                  <Lucide.Inbox className="w-6 h-6 mx-auto mb-2 text-neutral-300 dark:text-neutral-700" />
                  Your inbox is completely clear!
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 bg-neutral-50 dark:bg-[#080808] border-t border-neutral-100 dark:border-white/[0.04] text-center">
              <span className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase">
                // System Monitor Log: Active
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
