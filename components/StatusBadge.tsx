import React from 'react';
import { TaskStatus } from '../types';
import { Icons } from './Icons';

interface StatusBadgeProps {
  status: TaskStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  switch (status) {
    case TaskStatus.PENDING:
      return (
        <span className="flex items-center gap-1 text-xs font-mono text-slate-400 bg-slate-800/50 px-2 py-1 rounded border border-slate-700">
          <Icons.Layers size={12} />
          QUEUED
        </span>
      );
    case TaskStatus.IN_PROGRESS:
      return (
        <span className="flex items-center gap-1 text-xs font-mono text-blue-400 bg-blue-900/20 px-2 py-1 rounded border border-blue-500/30 animate-pulse">
          <Icons.Loader2 size={12} className="animate-spin" />
          WORKING
        </span>
      );
    case TaskStatus.COMPLETED:
      return (
        <span className="flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-900/20 px-2 py-1 rounded border border-emerald-500/30">
          <Icons.CheckCircle size={12} />
          DONE
        </span>
      );
    case TaskStatus.FAILED:
      return (
        <span className="flex items-center gap-1 text-xs font-mono text-red-400 bg-red-900/20 px-2 py-1 rounded border border-red-500/30">
          <Icons.AlertCircle size={12} />
          FAILED
        </span>
      );
    default:
      return null;
  }
};