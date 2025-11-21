import React from 'react';
import { Subtask } from '../types';
import { AGENTS } from '../constants';
import { Icons } from './Icons';
import { StatusBadge } from './StatusBadge';

interface TaskCardProps {
  task: Subtask;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  const agentDef = AGENTS[task.agentRole];
  const Icon = Icons[agentDef.icon as keyof typeof Icons] || Icons.Bot;

  return (
    <div className={`glass-panel p-4 rounded-xl transition-all duration-300 ${task.status === 'IN_PROGRESS' ? 'ring-1 ring-blue-500/50 shadow-lg shadow-blue-500/10' : ''}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${agentDef.color}`}>
            <Icon size={18} />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-200">{agentDef.name}</h3>
            <p className="text-xs text-slate-400">{agentDef.role}</p>
          </div>
        </div>
        <StatusBadge status={task.status} />
      </div>
      
      <div className="mb-3">
        <h4 className="text-sm font-medium text-white mb-1">{task.title}</h4>
        <p className="text-xs text-slate-400 leading-relaxed border-l-2 border-slate-700 pl-3">
          {task.description}
        </p>
      </div>

      {task.result && (
        <div className="mt-3 pt-3 border-t border-slate-700/50">
          <div className="text-xs font-mono text-slate-500 mb-2 uppercase tracking-wider">Output Snippet</div>
          <div className="text-xs text-slate-300 font-mono bg-slate-900/50 p-2 rounded max-h-24 overflow-y-auto">
            {task.result.substring(0, 150)}...
          </div>
        </div>
      )}
    </div>
  );
};