'use client';

import React, { useState, useEffect } from 'react';
import { Search, ArrowUpDown, Plus, Trash2, Sparkles, X, Bot } from 'lucide-react';
import { useModels } from '../../../../context/ModelContext';
import { getRoleIcon, getRoleStyleClass } from '../../../../utils/helpers';
import styles from './AgentsDashboard.module.css';

interface Agent {
  id: string;
  name: string;
  description: string;
  model: string;
  role: 'code' | 'design' | 'writing' | 'data' | 'custom';
  status: string;
}

interface AgentsDashboardProps {
  agents: Agent[];
  onSelectAgent: (agent: Agent) => void;
  onAddAgent: (name: string, description: string, model: string, role: 'code' | 'design' | 'writing' | 'data' | 'custom') => void;
  onDeleteAgent: (id: string) => void;
}

export const AgentsDashboard: React.FC<AgentsDashboardProps> = ({
  agents,
  onSelectAgent,
  onAddAgent,
  onDeleteAgent
}) => {
  const [activeTab, setActiveTab] = useState<'yours' | 'team' | 'market'>('yours');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal creation states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const { models } = useModels();
  const [model, setModel] = useState('gemini-2.5-flash');
  const [role, setRole] = useState<'code' | 'design' | 'writing' | 'data' | 'custom'>('custom');

  useEffect(() => {
    if (models.length > 0) {
      const defaultModel = models.find((m: any) => m.is_default);
      if (defaultModel) {
        setModel(defaultModel.id);
      } else {
        setModel(models[0].id);
      }
    }
  }, [models]);

  // Agent Deletion Confirmation state
  const [agentToDelete, setAgentToDelete] = useState<Agent | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddAgent(name.trim(), description.trim(), model, role);
    setName('');
    setDescription('');
    setModel('gemini-2.5-flash');
    setRole('custom');
    setIsModalOpen(false);
  };


  const filteredAgents = agents.filter(a =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={styles.agentsArea}>
      {/* 1. HEADER ROW */}
      <header className={styles.header}>
        <h1 className={styles.agentsTitle}>Agents</h1>

        <div className={styles.headerActions}>
          {/* Pill Segment Controls */}
          <div className={styles.segments}>
            <button 
              className={`${styles.segmentTab} ${activeTab === 'yours' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('yours')}
            >
              Your agents
            </button>
            <button 
              className={`${styles.segmentTab} ${activeTab === 'team' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('team')}
            >
              Shared with team
            </button>
            <button 
              className={`${styles.segmentTab} ${activeTab === 'market' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('market')}
            >
              Browse market
            </button>
          </div>

          {/* Quick Search & CTA */}
          <div className={styles.actionRow}>
            <div className={styles.searchWrapper}>
              <Search size={15} className={styles.searchIcon} />
              <input 
                type="text" 
                placeholder="Search agents..." 
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search Agents Input"
              />
            </div>

            <button className={styles.iconBtn} title="Sort agents" aria-label="Sort agents">
              <ArrowUpDown size={15} />
            </button>

            <button 
              className={styles.newAgentBtn}
              onClick={() => setIsModalOpen(true)}
              title="Create a custom cognitive agent"
            >
              <Plus size={14} />
              <span>New agent</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. DYNAMIC CARD GRID */}
      <div className={styles.gridContainer}>
        {filteredAgents.length > 0 ? (
          <div className={styles.agentsGrid}>
            {filteredAgents.map((agent) => (
              <div 
                key={agent.id} 
                className={styles.agentCard}
                onClick={() => onSelectAgent(agent)}
              >
                <div className={styles.cardHeader}>
                  <div className={styles.headerLeft}>
                    <div className={`${styles.avatarCircle} ${getRoleStyleClass(agent.role, styles)}`}>
                      {getRoleIcon(agent.role)}
                    </div>
                    <div className={styles.titleGroup}>
                      <h3 className={styles.cardTitle}>{agent.name}</h3>
                      <span className={styles.modelTag}>{agent.model}</span>
                    </div>
                  </div>

                  <button 
                    className={styles.deleteBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      setAgentToDelete(agent);
                    }}
                    title="Remove agent"
                    aria-label="Remove agent"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                <p className={styles.cardDescription}>{agent.description}</p>

                <div className={styles.cardFooter}>
                  <div className={styles.statusGroup}>
                    <span className={`${styles.statusIndicator} ${agent.status === 'Active' ? styles.statusActive : styles.statusIdle}`}></span>
                    <span>{agent.status}</span>
                  </div>
                  <span className={styles.metadataLabel}>Cognitive Agent</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <Bot size={44} className={styles.emptyIcon} />
            <h3 className={styles.emptyTitle}>No agents found</h3>
            <p className={styles.emptyText}>Create a specialized agent or refine your filters to fetch custom capabilities.</p>
          </div>
        )}
      </div>

      {/* 3. DYNAMIC NEW AGENT CREATION MODAL */}
      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <Sparkles size={16} className={styles.modalTitleIcon} />
                <h2 className={styles.modalHeading}>Deploy Specialized Agent</h2>
              </div>
              <button 
                className={styles.closeBtn}
                onClick={() => setIsModalOpen(false)}
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </header>

            <form onSubmit={handleSubmit} className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <label htmlFor="agentName" className={styles.label}>Agent Name</label>
                <input 
                  id="agentName"
                  type="text" 
                  className={styles.modalInput}
                  placeholder="e.g. Cognitive Coder" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup} style={{ flex: 1 }}>
                  <label htmlFor="agentModel" className={styles.label}>Brain Model</label>
                  <select 
                    id="agentModel"
                    className={styles.modalSelect}
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  >
                    {models.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.family === 'reasoning' ? 'Reasoning' : m.family === 'image-generation' ? 'Image Gen' : m.family === 'realtime' ? 'Realtime' : 'General'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.fieldGroup} style={{ flex: 1 }}>
                  <label htmlFor="agentRole" className={styles.label}>Specialty</label>
                  <select 
                    id="agentRole"
                    className={styles.modalSelect}
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                  >
                    <option value="code">Software Engineer (Terminal)</option>
                    <option value="design">Design & Spacing (Eye)</option>
                    <option value="writing">Copy & Strategy (Pen)</option>
                    <option value="data">SysOps & Hardware (Cpu)</option>
                    <option value="custom">General Agent (Bot)</option>
                  </select>
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="agentDesc" className={styles.label}>Description</label>
                <textarea 
                  id="agentDesc"
                  className={styles.modalTextarea}
                  placeholder="e.g. Reviews file system architectures and designs clean Tailwind-free custom CSS modules..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className={styles.modalActions}>
                <button 
                  type="button" 
                  className={styles.cancelBtn} 
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  Deploy Agent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* DELETE AGENT CONFIRMATION MODAL */}
      {agentToDelete && (
        <div className={styles.modalOverlay} onClick={() => setAgentToDelete(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <Trash2 size={16} className={styles.modalTitleIcon} style={{ color: '#E0785C' }} />
                <h2 className={styles.modalHeading}>Delete Agent</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setAgentToDelete(null)}>
                <X size={16} />
              </button>
            </header>

            <div className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <p className={styles.emptyText} style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', textAlign: 'left', padding: 0 }}>
                  Are you sure you want to remove the specialized agent <strong>{agentToDelete.name}</strong>? This action cannot be undone.
                </p>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setAgentToDelete(null)}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={styles.submitBtn}
                  style={{ background: '#E0785C' }}
                  onClick={() => {
                    onDeleteAgent(agentToDelete.id);
                    setAgentToDelete(null);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentsDashboard;
