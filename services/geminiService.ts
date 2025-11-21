import { GoogleGenAI, Type } from "@google/genai";
import { AgentRole, Subtask } from "../types";
import { MODEL_NAME } from "../constants";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

/**
 * Decomposes a complex user query into a list of actionable subtasks.
 */
export const decomposeQuery = async (query: string): Promise<Omit<Subtask, 'status'>[]> => {
  const prompt = `
    You are the Master Agent, a project manager for an advanced AI system.
    Your goal is to break down the user's request into distinct, actionable subtasks.
    Assign the most appropriate agent role (RESEARCHER, CODER, ANALYST, WRITER, GENERALIST) to each task.
    Keep the number of tasks between 2 and 5 for efficiency.
    
    User Request: "${query}"
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Short title of the task" },
              description: { type: Type.STRING, description: "Detailed instruction for the sub-agent" },
              agentRole: { 
                type: Type.STRING, 
                enum: [AgentRole.RESEARCHER, AgentRole.CODER, AgentRole.ANALYST, AgentRole.WRITER, AgentRole.GENERALIST],
                description: "The specialized role required" 
              }
            },
            required: ["title", "description", "agentRole"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || '[]');
    
    return rawData.map((item: any, index: number) => ({
      id: `task-${Date.now()}-${index}`,
      title: item.title,
      description: item.description,
      agentRole: item.agentRole as AgentRole
    }));
  } catch (error) {
    console.error("Decomposition failed:", error);
    // Fallback if decomposition fails
    return [{
      id: 'fallback-1',
      title: 'Process Request',
      description: query,
      agentRole: AgentRole.GENERALIST
    }];
  }
};

/**
 * Executes a single subtask using a specialized persona.
 */
export const executeSubtask = async (task: Subtask): Promise<string> => {
  let systemInstruction = "";
  let tools: any[] | undefined = undefined;

  switch (task.agentRole) {
    case AgentRole.RESEARCHER:
      systemInstruction = "You are an expert researcher. Provide factual, well-sourced, and comprehensive information. Focus on accuracy. Use Google Search to find the most up-to-date information.";
      tools = [{ googleSearch: {} }];
      break;
    case AgentRole.CODER:
      systemInstruction = "You are a senior software engineer. Write clean, efficient, and well-commented code. Explain your technical choices briefly. Use Google Search to verify API documentation or recent library changes if needed.";
      tools = [{ googleSearch: {} }];
      break;
    case AgentRole.ANALYST:
      systemInstruction = "You are a data analyst. Look for patterns, pros/cons, and logical inconsistencies. Be objective and critical. Use Google Search to verify facts and figures.";
      tools = [{ googleSearch: {} }];
      break;
    case AgentRole.WRITER:
      systemInstruction = "You are a creative writer. Focus on tone, engagement, and clarity. Make the text compelling. You may use search for context if the prompt requires current events.";
      tools = [{ googleSearch: {} }];
      break;
    case AgentRole.GENERALIST:
      systemInstruction = "You are a helpful assistant. Use Google Search if you need to find current information to answer the query.";
      tools = [{ googleSearch: {} }];
      break;
    default:
      systemInstruction = "You are a helpful assistant.";
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Task: ${task.description}`,
      config: {
        systemInstruction,
        tools
      }
    });
    
    let text = response.text || "No output generated.";

    // Extract and append grounding metadata (Search Sources)
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (groundingChunks && groundingChunks.length > 0) {
      const sources = groundingChunks
        .map((chunk: any) => {
          if (chunk.web?.uri && chunk.web?.title) {
             return `[${chunk.web.title}](${chunk.web.uri})`;
          }
          return null;
        })
        .filter((source: string | null) => source !== null);

      if (sources.length > 0) {
        // Deduplicate sources
        const uniqueSources = Array.from(new Set(sources));
        text += "\n\n**Sources:**\n" + uniqueSources.map(s => `- ${s}`).join("\n");
      }
    }

    return text;
  } catch (error) {
    console.error(`Task execution failed for ${task.id}:`, error);
    return "Error: Unable to complete this task due to an API failure.";
  }
};

/**
 * Merges all subtask results into a final answer.
 */
export const synthesizeResults = async (query: string, completedTasks: Subtask[]): Promise<string> => {
  const taskSummaries = completedTasks.map(t => `
    ---
    Task: ${t.title} (${t.agentRole})
    Result: ${t.result}
    ---
  `).join('\n');

  const prompt = `
    You are the Master Agent. You have coordinated a team of AI agents to solve a user's request.
    
    User Original Request: "${query}"
    
    Here are the results from your agents:
    ${taskSummaries}
    
    Please synthesize these results into a single, coherent, and beautifully formatted final response. 
    Do not explicitly mention "Agent 1 did this", just present the comprehensive solution. 
    Use Markdown for formatting (headers, code blocks, lists).
    If the agents provided sources/links, ensure they are included in the final synthesis where relevant, or aggregated at the bottom.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt
    });
    return response.text || "Failed to synthesize results.";
  } catch (error) {
    return "Error synthesizing final results.";
  }
};