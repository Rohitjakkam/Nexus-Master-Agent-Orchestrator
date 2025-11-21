import { AgentDefinition, AgentRole } from './types';

export const AGENTS: Record<AgentRole, AgentDefinition> = {
  [AgentRole.RESEARCHER]: {
    role: AgentRole.RESEARCHER,
    name: "Truth Seeker",
    description: "Gathers facts, statistics, and context.",
    icon: "Search",
    color: "text-blue-400 border-blue-500/30 bg-blue-500/10"
  },
  [AgentRole.CODER]: {
    role: AgentRole.CODER,
    name: "Syntax Architect",
    description: "Writes code snippets and technical solutions.",
    icon: "Code",
    color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
  },
  [AgentRole.ANALYST]: {
    role: AgentRole.ANALYST,
    name: "Logic Core",
    description: "Analyzes data patterns and identifies logical flaws.",
    icon: "BarChart",
    color: "text-purple-400 border-purple-500/30 bg-purple-500/10"
  },
  [AgentRole.WRITER]: {
    role: AgentRole.WRITER,
    name: "Creative Spark",
    description: "Drafts narratives, marketing copy, and emails.",
    icon: "PenTool",
    color: "text-pink-400 border-pink-500/30 bg-pink-500/10"
  },
  [AgentRole.GENERALIST]: {
    role: AgentRole.GENERALIST,
    name: "Nexus Node",
    description: "Handles general queries and coordination.",
    icon: "Cpu",
    color: "text-gray-400 border-gray-500/30 bg-gray-500/10"
  }
};

export const MODEL_NAME = "gemini-2.5-flash";