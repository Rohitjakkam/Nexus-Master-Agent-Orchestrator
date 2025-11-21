export enum AgentRole {
  RESEARCHER = 'RESEARCHER',
  CODER = 'CODER',
  ANALYST = 'ANALYST',
  WRITER = 'WRITER',
  GENERALIST = 'GENERALIST'
}

export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export enum WorkflowStatus {
  IDLE = 'IDLE',
  PLANNING = 'PLANNING',
  EXECUTING = 'EXECUTING',
  SYNTHESIZING = 'SYNTHESIZING',
  FINISHED = 'FINISHED',
  ERROR = 'ERROR'
}

export interface Subtask {
  id: string;
  title: string;
  description: string;
  agentRole: AgentRole;
  status: TaskStatus;
  result?: string;
  thoughtProcess?: string; // Short "thinking" snippet
}

export interface AgentDefinition {
  role: AgentRole;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface WorkflowState {
  status: WorkflowStatus;
  originalQuery: string;
  plan: Subtask[];
  finalResult: string | null;
  error: string | null;
  executionTime: number;
}