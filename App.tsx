import React, { useState, useRef, useEffect } from 'react';
import { Icons } from './components/Icons';
import { decomposeQuery, executeSubtask, synthesizeResults } from './services/geminiService';
import { Subtask, TaskStatus, WorkflowStatus } from './types';
import { TaskCard } from './components/TaskCard';

function App() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<WorkflowStatus>(WorkflowStatus.IDLE);
  const [tasks, setTasks] = useState<Subtask[]>([]);
  const [finalResult, setFinalResult] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  
  const logsEndRef = useRef<HTMLDivElement>(null);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    // Reset state
    setStatus(WorkflowStatus.PLANNING);
    setTasks([]);
    setFinalResult(null);
    setLogs([]);
    addLog("Master Agent initialized.");
    addLog("Analyzing query complexity...");

    try {
      // 1. Decompose
      addLog("Decomposing query into actionable subtasks...");
      const plannedTasks = await decomposeQuery(query);
      
      const initialTasks: Subtask[] = plannedTasks.map(t => ({
        ...t,
        status: TaskStatus.PENDING
      }));
      
      setTasks(initialTasks);
      addLog(`Plan created with ${initialTasks.length} subtasks.`);
      setStatus(WorkflowStatus.EXECUTING);

      // 2. Execute (Parallel)
      addLog("Distributing tasks to specialized agents...");
      
      // Create a promise for each task that updates state upon completion
      const taskPromises = initialTasks.map(async (task) => {
        // Update to IN_PROGRESS
        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: TaskStatus.IN_PROGRESS } : t));
        addLog(`Agent [${task.agentRole}] started: "${task.title}"`);
        
        // Execute
        const result = await executeSubtask(task);
        
        // Update to COMPLETED
        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: TaskStatus.COMPLETED, result } : t));
        addLog(`Agent [${task.agentRole}] finished: "${task.title}"`);
        return { ...task, result, status: TaskStatus.COMPLETED };
      });

      const completedTasks = await Promise.all(taskPromises);

      // 3. Synthesize
      setStatus(WorkflowStatus.SYNTHESIZING);
      addLog("All agents reported back. Master Agent synthesizing final response...");
      const finalOutput = await synthesizeResults(query, completedTasks as Subtask[]);
      
      setFinalResult(finalOutput);
      setStatus(WorkflowStatus.FINISHED);
      addLog("Mission complete.");

    } catch (error) {
      console.error(error);
      setStatus(WorkflowStatus.ERROR);
      addLog("Critical failure in orchestration protocol.");
    }
  };

  return (
    <div className="min-h-screen font-sans selection:bg-blue-500/30 text-slate-200 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-panel border-b border-slate-700/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Icons.Cpu className="text-white" size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">Nexus <span className="text-blue-400 font-light">Orchestrator</span></h1>
          </div>
          <div className="text-xs font-mono text-slate-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            SYSTEM ONLINE
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Input Section */}
        <section className="w-full max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-3">What can we solve for you?</h2>
            <p className="text-slate-400">Enter a complex query. Nexus will break it down and assign specialized agents to solve it.</p>
          </div>
          
          <form onSubmit={handleSubmit} className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-200"></div>
            <div className="relative flex items-center bg-slate-900 rounded-2xl p-2 border border-slate-700 shadow-2xl">
              <Icons.Search className="ml-4 text-slate-500" size={20} />
              <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={status !== WorkflowStatus.IDLE && status !== WorkflowStatus.FINISHED && status !== WorkflowStatus.ERROR}
                placeholder="e.g., 'Plan a 3-day trip to Kyoto focusing on history and ramen, and write a blog post intro about it.'"
                className="w-full bg-transparent border-none focus:ring-0 text-white px-4 py-3 placeholder-slate-500 text-lg"
              />
              <button 
                type="submit"
                disabled={status !== WorkflowStatus.IDLE && status !== WorkflowStatus.FINISHED && status !== WorkflowStatus.ERROR}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {status === WorkflowStatus.IDLE || status === WorkflowStatus.FINISHED || status === WorkflowStatus.ERROR ? (
                  <>Initialize <Icons.Play size={16} /></>
                ) : (
                  <>Processing <Icons.Loader2 size={16} className="animate-spin" /></>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Active Workflow Area */}
        {(status !== WorkflowStatus.IDLE) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            
            {/* Left Column: Agent Matrix */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Icons.Layers size={18} className="text-blue-400" />
                  Agent Matrix
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  {tasks.filter(t => t.status === TaskStatus.COMPLETED).length} / {tasks.length} TASKS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tasks.map(task => (
                  <TaskCard key={task.id} task={task} />
                ))}
                {tasks.length === 0 && status === WorkflowStatus.PLANNING && (
                  // Loading skeletons for planning phase
                  <>
                    {[1, 2, 3].map(i => (
                      <div key={i} className="glass-panel h-32 rounded-xl animate-pulse flex items-center justify-center">
                        <Icons.Loader2 className="text-slate-700 animate-spin" size={24} />
                      </div>
                    ))}
                  </>
                )}
              </div>

              {/* Final Result Display */}
              {finalResult && (
                <div className="mt-8">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="bg-emerald-500/20 p-2 rounded-lg border border-emerald-500/30">
                      <Icons.Bot className="text-emerald-400" size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-white">Synthesized Solution</h3>
                  </div>
                  <div className="glass-panel p-8 rounded-2xl border border-slate-700 shadow-2xl shadow-black/50">
                    <article className="prose prose-invert max-w-none prose-headings:text-blue-400 prose-a:text-blue-400 prose-strong:text-white prose-code:text-emerald-300">
                      <div className="whitespace-pre-wrap">{finalResult}</div>
                    </article>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: System Logs */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <div className="glass-panel rounded-xl overflow-hidden border border-slate-700/50 flex flex-col h-[500px]">
                  <div className="bg-slate-900/50 p-3 border-b border-slate-700 flex items-center gap-2">
                    <Icons.Terminal size={16} className="text-slate-400" />
                    <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider">System Logs</h3>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 font-mono text-xs space-y-3 bg-black/20">
                    {logs.map((log, idx) => (
                      <div key={idx} className="text-slate-300 break-words border-l-2 border-slate-700 pl-2">
                        <span className="text-slate-500 select-none">{log.split(']')[0]}]</span>
                        <span className={log.includes('Error') ? 'text-red-400' : ''}>
                           {log.split(']')[1]}
                        </span>
                      </div>
                    ))}
                    <div ref={logsEndRef} />
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default App;