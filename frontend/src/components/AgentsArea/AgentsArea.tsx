'use client';

import React, { useState } from 'react';
import styles from './AgentsArea.module.css';
import { AgentsDashboard } from './components/AgentsDashboard/AgentsDashboard';
import { AgentDetail } from './components/AgentDetail/AgentDetail';
import { chatApi } from '../../utils/api';

interface ReferenceFile {
  id: string;
  name: string;
  size: string;
}

import { AgentThread } from '../../types/chat';

interface Agent {
  id: string;
  name: string;
  description: string;
  model: string;
  role: 'code' | 'design' | 'writing' | 'data' | 'custom';
  status: string;
  instructions?: string[];
  attached_files?: ReferenceFile[];
  threads?: AgentThread[];
}

const INITIAL_AGENTS: Agent[] = [];

const INITIAL_AGENT_THREADS: AgentThread[] = [];

interface ReferenceFile {
  id: string;
  name: string;
  size: string;
}

interface AgentsAreaProps {
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenDocument?: (doc: any) => void;
}

export const AgentsArea: React.FC<AgentsAreaProps> = ({
  isSidebarCollapsed = false,
  onToggleSidebar,
  onOpenDocument
}) => {
  const [agents, setAgents] = useState<Agent[]>(INITIAL_AGENTS);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  // Detail panel states
  const [threads, setThreads] = useState<AgentThread[]>(INITIAL_AGENT_THREADS);
  const [attachedFiles, setAttachedFiles] = useState<ReferenceFile[]>([]);
  const [instructions, setInstructions] = useState<string[]>([]);

  // Fetch custom specialized agents from PostgreSQL on mount
  React.useEffect(() => {
    const fetchCustomAgents = async () => {
      try {
        const customAgents = await chatApi.agents.list();
        console.log("Fetched Custom Agents on mount:", customAgents);
        setAgents(customAgents);
        
        const savedAgentId = localStorage.getItem('app_selectedAgentId');
        if (savedAgentId) {
          const found = customAgents.find((a: Agent) => a.id === savedAgentId);
          if (found) setSelectedAgent(found);
        }
      } catch (err) {
        console.error("Failed to load specialized agents:", err);
      }
    };
    fetchCustomAgents();
  }, []);

  // Listen to global view-reset to return to all agents dashboard
  React.useEffect(() => {
    const handleReset = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.view === 'agents') {
        handleSelectAgent(null);
      }
    };
    window.addEventListener('view-reset', handleReset);
    return () => window.removeEventListener('view-reset', handleReset);
  }, []);

  const handleSelectAgent = (agent: Agent | null) => {
    setSelectedAgent(agent);
    if (agent) {
      localStorage.setItem('app_selectedAgentId', agent.id);
    } else {
      localStorage.removeItem('app_selectedAgentId');
    }
  };

  // Update directives, files, and threads when selected agent changes
  React.useEffect(() => {
    if (selectedAgent) {
      setInstructions(selectedAgent.instructions || []);
      setAttachedFiles(selectedAgent.attached_files || []);
      
      // Fetch threads dynamically
      chatApi.agents.listThreads(selectedAgent.id)
        .then(data => {
            setThreads(data);
        })
        .catch(err => console.error("Failed to fetch threads:", err));
    } else {
      setInstructions([]);
      setAttachedFiles([]);
      setThreads([]);
    }
  }, [selectedAgent]);

  const handleAddAgent = async (
    name: string, 
    description: string, 
    model: string, 
    role: 'code' | 'design' | 'writing' | 'data' | 'custom'
  ) => {
    try {
      const newAgent = await chatApi.agents.create({ name, description, model, role });
      setAgents(prev => [newAgent, ...prev]);
    } catch (err) {
      console.error("Failed to deploy specialized agent:", err);
    }
  };

  const handleDeleteAgent = async (id: string) => {
    try {
      await chatApi.agents.delete(id);
      setAgents(prev => prev.filter(a => a.id !== id));
      if (selectedAgent?.id === id) {
        handleSelectAgent(null);
      }
    } catch (err) {
      console.error("Failed to delete specialized agent:", err);
    }
  };

  const handleAddInstruction = async (text: string) => {
    if (!selectedAgent) return;
    try {
      const data = await chatApi.agents.addInstruction(selectedAgent.id, text);
      setInstructions(data.instructions);
      setAgents(prev => prev.map(a => a.id === selectedAgent.id ? { ...a, instructions: data.instructions } : a));
    } catch (err) {
      console.error("Failed to add instruction:", err);
    }
  };

  const handleDeleteInstruction = async (index: number) => {
    if (!selectedAgent) return;
    try {
      const data = await chatApi.agents.deleteInstruction(selectedAgent.id, index);
      setInstructions(data.instructions);
      setAgents(prev => prev.map(a => a.id === selectedAgent.id ? { ...a, instructions: data.instructions } : a));
    } catch (err) {
      console.error("Failed to delete instruction:", err);
    }
  };

  const handleAddFile = async (files: File[]) => {
    if (!selectedAgent) return;
    try {
      const data = await chatApi.agents.addFiles(selectedAgent.id, files);
      setAttachedFiles(data.attached_files);
      setAgents(prev => prev.map(a => a.id === selectedAgent.id ? { ...a, attached_files: data.attached_files } : a));
    } catch (err) {
      console.error("Failed to add context file:", err);
    }
  };

  const handleRenameFile = (fileId: string, currentName: string) => {
    const newName = window.prompt("Rename this context document:", currentName);
    if (newName?.trim()) {
      setAttachedFiles(prev => prev.map(f => f.id === fileId ? { ...f, name: newName.trim() } : f));
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!selectedAgent) return;
    try {
      const data = await chatApi.agents.deleteFile(selectedAgent.id, fileId);
      setAttachedFiles(data.attached_files);
      setAgents(prev => prev.map(a => a.id === selectedAgent.id ? { ...a, attached_files: data.attached_files } : a));
    } catch (err) {
      console.error("Failed to delete context file:", err);
    }
  };

  const handleUpdateAgentThreads = (agentId: string, updatedThreads: AgentThread[]) => {
    setThreads(updatedThreads);
    setAgents(prev => prev.map(a => a.id === agentId ? { ...a, threads: updatedThreads } : a));
    if (selectedAgent?.id === agentId) {
      setSelectedAgent(prev => prev ? { ...prev, threads: updatedThreads } : null);
    }
  };

  const handleRenameThread = async (threadId: string, newTitle: string) => {
    if (!selectedAgent) return;
    if (newTitle?.trim()) {
      try {
        await chatApi.agents.renameThread(selectedAgent.id, threadId, newTitle.trim());
        // Optimistically update the thread
        const updated = threads.map(t => t.id === threadId ? { ...t, title: newTitle.trim() } : t);
        handleUpdateAgentThreads(selectedAgent.id, updated);
      } catch (err) {
        console.error("Failed to rename conversation thread:", err);
      }
    }
  };

  const handleDeleteThread = async (threadId: string) => {
    if (!selectedAgent) return;
    try {
      await chatApi.agents.deleteThread(selectedAgent.id, threadId);
      const updated = threads.filter(t => t.id !== threadId);
      handleUpdateAgentThreads(selectedAgent.id, updated);
    } catch (err) {
      console.error("Failed to delete conversation thread:", err);
    }
  };

  const handleAddThread = async (title: string): Promise<AgentThread> => {
    if (!selectedAgent) throw new Error("No active specialized agent selected");
    const newThread = await chatApi.agents.createThread(selectedAgent.id, title);
    
    const updated = [newThread, ...threads];
    handleUpdateAgentThreads(selectedAgent.id, updated);
    
    return newThread;
  };

  const handleUpdateAgent = (updatedAgent: Agent) => {
    setAgents(prev => prev.map(a => a.id === updatedAgent.id ? updatedAgent : a));
    setSelectedAgent(updatedAgent);
  };

  return (
    <div className={styles.agentsAreaContainer}>
      {!selectedAgent ? (
        <AgentsDashboard
          agents={agents}
          onSelectAgent={handleSelectAgent}
          onAddAgent={handleAddAgent}
          onDeleteAgent={handleDeleteAgent}
        />
      ) : (
        <AgentDetail
          agent={selectedAgent}
          threads={threads}
          attachedFiles={attachedFiles}
          instructions={instructions}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={onToggleSidebar}
          onOpenDocument={onOpenDocument}
          onBack={() => {
            handleSelectAgent(null);
            setInstructions([]);
          }}
          onAddInstruction={handleAddInstruction}
          onDeleteInstruction={handleDeleteInstruction}
          onAddFile={handleAddFile}
          onRenameFile={handleRenameFile}
          onDeleteFile={handleDeleteFile}
          onRenameThread={handleRenameThread}
          onDeleteThread={handleDeleteThread}
          onAddThread={handleAddThread}
          onUpdateAgentThreads={handleUpdateAgentThreads}
          onUpdateAgent={handleUpdateAgent}
        />
      )}
    </div>
  );
};

export default AgentsArea;
