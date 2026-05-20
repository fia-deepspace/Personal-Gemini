'use client';

import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Wrench, CheckCircle2, Loader2, Sparkles,
  AlertCircle, Link2, Key, Layers, ChevronDown
} from 'lucide-react';
import styles from './AgentConfigPage.module.css';

interface GlobalTool {
  id: string;
  name: string;
  description: string;
  category: string;
  is_active: boolean;
}

interface CustomTool {
  id: string;
  name: string;
  description: string;
}

interface Module {
  id: string;
  name: string;
  description: string;
  tool_names: string[];
}

interface MCPServer {
  id: string;
  name: string;
  command: string;
  args: string[];
  required_envs: string[];
  transport_type: string;
  sse_url?: string;
  is_active: boolean;
}

interface AgentConfigPageProps {
  agent: {
    id: string;
    name: string;
    description: string;
    model: string;
    role: string;
    tools?: string[];
    modules?: string[];
    mcp_servers?: string[];
    sub_agents?: any[];
    instructions?: string[];
    system_prompt_key?: string;
  };
  onBack: () => void;
  onUpdate: (updatedAgent: any) => void;
}


export const AgentConfigPage: React.FC<AgentConfigPageProps> = ({
  agent,
  onBack,
  onUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<'tools' | 'modules' | 'mcp'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`app_configTab_${agent.id}`);
      if (saved === 'tools' || saved === 'modules' || saved === 'mcp') {
        return saved;
      }
    }
    return 'tools';
  });

  useEffect(() => {
    localStorage.setItem(`app_configTab_${agent.id}`, activeTab);
  }, [activeTab, agent.id]);

  const [globalTools, setGlobalTools] = useState<GlobalTool[]>([]);
  const [customTools, setCustomTools] = useState<CustomTool[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [mcpServers, setMcpServers] = useState<MCPServer[]>([]);
  const [enabledTools, setEnabledTools] = useState<string[]>(agent.tools || []);
  const [enabledModules, setEnabledModules] = useState<string[]>(agent.modules || []);
  const [enabledMcps, setEnabledMcps] = useState<string[]>(agent.mcp_servers || []);
  const [isLoadingTools, setIsLoadingTools] = useState(true);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [mcpAuthStatus, setMcpAuthStatus] = useState<'authenticated' | 'unauthenticated' | 'authenticating'>('unauthenticated');
  const [isStartingAuth, setIsStartingAuth] = useState(false);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  // Database MCP connection state
  const [dbHost, setDbHost] = useState('localhost');
  const [dbPort, setDbPort] = useState('5432');
  const [dbName, setDbName] = useState('');
  const [dbUser, setDbUser] = useState('');
  const [dbPassword, setDbPassword] = useState('');
  const [dbSsl, setDbSsl] = useState(false);
  const [dbAllowedTables, setDbAllowedTables] = useState('');
  const [dbMaxRowLimit, setDbMaxRowLimit] = useState('100');
  const [dbConfigStatus, setDbConfigStatus] = useState<'unconfigured' | 'configured'>('unconfigured');
  const [dbTestMessage, setDbTestMessage] = useState<string | null>(null);
  const [dbTestStatus, setDbTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [isSavingDbConfig, setIsSavingDbConfig] = useState(false);

  const checkMcpAuthStatus = async () => {
    try {
      const res = await fetch('/api/chat/tools/workspace-mcp/auth-status');
      if (res.ok) {
        const data = await res.json();
        setMcpAuthStatus(data.status);
      }
    } catch (err) {
      console.error('Failed to check Workspace MCP auth status:', err);
    }
  };

  const loadToolsData = async () => {
    setIsLoadingTools(true);
    try {
      const [resGlobal, resCustom, resMcp] = await Promise.all([
        fetch('/api/chat/tools'),
        fetch('/api/chat/tools/custom'),
        fetch('/api/chat/tools/mcp')
      ]);

      const globals = await resGlobal.json();
      const customs = await resCustom.json();
      const mcps = await resMcp.json();

      setGlobalTools(globals);
      setCustomTools(customs);
      setMcpServers(mcps);
      checkMcpAuthStatus();

      try {
        const resReg = await fetch('/api/v2/mcp/list');
        if (resReg.ok) {
          const regs = await resReg.json();
          const dbReg = regs.find((r: any) => r.name === 'database_mcp');
          if (dbReg) {
            setDbConfigStatus('configured');
          } else {
            setDbConfigStatus('unconfigured');
          }
        }
      } catch (regErr) {
        console.error('Failed to fetch MCP registrations:', regErr);
      }
    } catch (err) {
      console.error('Failed to load tools database registries:', err);
    } finally {
      setIsLoadingTools(false);
    }
  };

  useEffect(() => {
    loadToolsData();
  }, []);

  useEffect(() => {
    if (agent.tools) {
      setEnabledTools(agent.tools);
    }
    if (agent.modules) {
      setEnabledModules(agent.modules);
    }
    if (agent.mcp_servers) {
      setEnabledMcps(agent.mcp_servers);
    }
  }, [agent.tools, agent.modules, agent.mcp_servers]);

  const handleToggleTool = async (toolRef: string, isChecked: boolean) => {
    let updatedToolsList: string[];
    if (isChecked) {
      updatedToolsList = [...enabledTools, toolRef];
    } else {
      updatedToolsList = enabledTools.filter((id) => id !== toolRef);
    }

    setEnabledTools(updatedToolsList);
    setSaveState('saving');

    try {
      const response = await fetch(`/api/chat/agents/${agent.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tools: updatedToolsList,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update agent tools registry');
      }

      const updatedAgent = await response.json();
      setSaveState('saved');
      onUpdate(updatedAgent);

      setTimeout(() => {
        setSaveState('idle');
      }, 2000);
    } catch (error) {
      console.error('Autosave failed:', error);
      setSaveState('idle');
    }
  };

  const handleToggleModule = async (moduleRef: string, isChecked: boolean) => {
    let updatedModulesList: string[];
    if (isChecked) {
      updatedModulesList = [...enabledModules, moduleRef];
    } else {
      updatedModulesList = enabledModules.filter((id) => id !== moduleRef);
    }

    setEnabledModules(updatedModulesList);
    setSaveState('saving');

    try {
      const response = await fetch(`/api/chat/agents/${agent.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modules: updatedModulesList,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update agent modules registry');
      }

      const updatedAgent = await response.json();
      setSaveState('saved');
      onUpdate(updatedAgent);

      setTimeout(() => {
        setSaveState('idle');
      }, 2000);
    } catch (error) {
      console.error('Autosave failed:', error);
      setSaveState('idle');
    }
  };

  const handleToggleMcp = async (mcpRef: string, isChecked: boolean) => {
    let updatedMcpsList: string[];
    if (isChecked) {
      updatedMcpsList = [...enabledMcps, mcpRef];
    } else {
      updatedMcpsList = enabledMcps.filter((id) => id !== mcpRef);
    }

    setEnabledMcps(updatedMcpsList);
    setSaveState('saving');

    try {
      const response = await fetch(`/api/chat/agents/${agent.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mcp_servers: updatedMcpsList,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update agent MCP servers registry');
      }

      const updatedAgent = await response.json();
      setSaveState('saved');
      onUpdate(updatedAgent);

      setTimeout(() => {
        setSaveState('idle');
      }, 2000);
    } catch (error) {
      console.error('Autosave failed:', error);
      setSaveState('idle');
    }
  };

  const handleStartMcpAuth = async () => {
    setIsStartingAuth(true);
    try {
      const res = await fetch('/api/chat/tools/workspace-mcp/auth-start', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        window.open(data.url, '_blank');
        setMcpAuthStatus('authenticating');

        const pollInterval = setInterval(async () => {
          try {
            const statusRes = await fetch('/api/chat/tools/workspace-mcp/auth-status');
            if (statusRes.ok) {
              const statusData = await statusRes.json();
              if (statusData.status === 'authenticated') {
                setMcpAuthStatus('authenticated');
                clearInterval(pollInterval);
              }
            }
          } catch (pollErr) {
            console.error('Polling MCP auth status failed:', pollErr);
          }
        }, 2000);

        setTimeout(() => clearInterval(pollInterval), 180000);
      }
    } catch (err) {
      console.error('Failed to trigger MCP auth:', err);
    } finally {
      setIsStartingAuth(false);
    }
  };

  const handleResetMcpAuth = async () => {
    if (confirm('Are you sure you want to disconnect your Google account?')) {
      try {
        const res = await fetch('/api/chat/tools/workspace-mcp/auth-reset', { method: 'POST' });
        if (res.ok) {
          setMcpAuthStatus('unauthenticated');
        }
      } catch (err) {
        console.error('Failed to reset Workspace MCP auth:', err);
      }
    }
  };

  const moduleToolsMap: Record<string, string[]> = {
    'research-module': ['google-search', 'list-kb-files', 'search-kb'],
    'workspace-module': ['create-document'],
  };

  const toggleExpandModule = (moduleId: string) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const handleTestDbConnection = async () => {
    setDbTestStatus('testing');
    setDbTestMessage(null);
    try {
      const res = await fetch('/api/v2/mcp/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mcp_name: 'database_mcp',
          test_tool: 'list_tables',
          test_args: { schema: 'public' }
        })
      });

      const data = await res.json();
      if (res.ok && data.status === 'healthy') {
        setDbTestStatus('success');
        let displayResult = 'No tables found.';
        if (data.result && Array.isArray(data.result.content)) {
          const textBlock = data.result.content.find((c: any) => c.type === 'text');
          if (textBlock && textBlock.text) {
            displayResult = textBlock.text;
          } else {
            displayResult = JSON.stringify(data.result.content);
          }
        } else if (data.result) {
          displayResult = typeof data.result === 'string' ? data.result : JSON.stringify(data.result);
        }
        setDbTestMessage(`Success! Connection is working.\n\n${displayResult}`);
      } else {
        throw new Error(data.detail || data.message || 'Failed to connect to database.');
      }
    } catch (err: any) {
      setDbTestStatus('error');
      setDbTestMessage(err.message || 'Connection test failed.');
    }
  };

  const handleSaveDbConfig = async () => {
    if (!dbHost || !dbName || !dbUser) {
      alert('Please fill out all required connection fields (Host, Database Name, and Username).');
      return;
    }

    setIsSavingDbConfig(true);
    setDbTestMessage(null);
    try {
      const res = await fetch('/api/v2/mcp/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'database_mcp',
          server_type: 'database_mcp',
          credentials: {
            host: dbHost,
            port: parseInt(dbPort, 10) || 5432,
            database: dbName,
            username: dbUser,
            password: dbPassword,
            ssl: dbSsl,
            allowed_tables: dbAllowedTables,
            max_row_limit: parseInt(dbMaxRowLimit, 10) || 100
          }
        })
      });

      if (res.ok) {
        setDbConfigStatus('configured');
        setDbTestMessage('Database connection details saved successfully.');
        setDbTestStatus('success');
      } else {
        const errData = await res.json();
        throw new Error(errData.detail || 'Failed to save configuration.');
      }
    } catch (err: any) {
      setDbTestMessage(err.message || 'Error saving configuration.');
      setDbTestStatus('error');
    } finally {
      setIsSavingDbConfig(false);
    }
  };

  const handleResetDbConfig = async () => {
    if (!confirm('Are you sure you want to disconnect and delete your database connection details?')) {
      return;
    }
    try {
      const res = await fetch('/api/v2/mcp/database_mcp', {
        method: 'DELETE',
      });
      if (res.ok) {
        setDbConfigStatus('unconfigured');
        setDbTestMessage('Configuration disconnected.');
        setDbTestStatus('idle');
        setDbPassword('');
      } else {
        const errData = await res.json();
        throw new Error(errData.detail || 'Failed to disconnect.');
      }
    } catch (err: any) {
      alert(err.message || 'Error disconnecting.');
    }
  };

  return (
    <div className={styles.container}>
      {/* SIDEBAR NAVIGATION */}
      <aside className={styles.sidebar}>
        <button className={styles.backBtn} onClick={onBack}>
          <ArrowLeft size={12} />
          <span>Back to Agent</span>
        </button>

        <nav className={styles.menuList}>
          <button
            className={`${styles.menuItem} ${activeTab === 'tools' ? styles.menuItemActive : ''}`}
            onClick={() => setActiveTab('tools')}
          >
            <Wrench size={14} />
            <span>Tools</span>
          </button>

          <button
            className={`${styles.menuItem} ${activeTab === 'modules' ? styles.menuItemActive : ''}`}
            onClick={() => setActiveTab('modules')}
          >
            <Layers size={14} />
            <span>Modules</span>
          </button>

          <button
            className={`${styles.menuItem} ${activeTab === 'mcp' ? styles.menuItemActive : ''}`}
            onClick={() => setActiveTab('mcp')}
          >
            <Link2 size={14} />
            <span>MCPs</span>
          </button>
        </nav>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className={styles.mainContent}>
        <div className={styles.headerRow}>
          <h1 className={styles.title}>
            {activeTab === 'tools' && 'Tools'}
            {activeTab === 'modules' && 'Modules'}
            {activeTab === 'mcp' && 'MCP Connections'}
          </h1>

          {saveState === 'saving' && (
            <div className={`${styles.autosaveBadge} ${styles.savingBadge}`}>
              <Loader2 size={10} style={{ animation: 'spin 1s linear infinite' }} />
              <span>Saving...</span>
            </div>
          )}
          {saveState === 'saved' && (
            <div className={styles.autosaveBadge}>
              <CheckCircle2 size={10} />
              <span>✓ Changes Saved</span>
            </div>
          )}
        </div>

        {/* TAB 1: TOOLS */}
        {activeTab === 'tools' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Available Tools</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                All tools are loaded from the system. Enable tools to give your agent access to them.
              </p>
              {isLoadingTools ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                  <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  <span style={{ fontSize: '0.74rem' }}>Loading tools...</span>
                </div>
              ) : globalTools.length === 0 ? (
                <div className={styles.emptyBox}>
                  <Sparkles size={16} style={{ color: 'var(--text-muted)', marginBottom: '4px' }} />
                  <span className={styles.emptyText}>No tools available.</span>
                </div>
              ) : (
                <div className={styles.toolsList}>
                  {globalTools.map((tool) => {
                    const isEnabled = enabledTools.includes(tool.id);
                    return (
                      <div key={tool.id} className={styles.toolCard}>
                        <div className={styles.toolInfo}>
                          <span className={styles.toolName}>{tool.name}</span>
                          <span className={styles.toolDesc}>{tool.description}</span>
                        </div>

                        <label className={styles.switchContainer} htmlFor={`switch-${tool.id}`}>
                          <input
                            type="checkbox"
                            id={`switch-${tool.id}`}
                            className={styles.switchInput}
                            checked={isEnabled}
                            onChange={(e) => handleToggleTool(tool.id, e.target.checked)}
                          />
                          <span className={styles.switchSlider} />
                        </label>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: MODULES */}
        {activeTab === 'modules' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Available Modules</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Modules group related tools with shared system prompts. Enable modules to give your agent access to their tools.
              </p>
              {isLoadingTools ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                  <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  <span style={{ fontSize: '0.74rem' }}>Loading modules...</span>
                </div>
              ) : (
                <div className={styles.toolsList}>
                  {[
                    { id: 'research-module', name: 'Research', description: 'Web research and knowledge synthesis' },
                    { id: 'workspace-module', name: 'Workspace', description: 'Document creation and management' },
                  ].map((module) => {
                    const isEnabled = enabledModules.includes(module.id);
                    const isExpanded = expandedModules[module.id] || false;
                    const toolsInModule = moduleToolsMap[module.id] || [];
                    return (
                      <div key={module.id} style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                        <div className={styles.toolCard}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, cursor: 'pointer' }} onClick={() => toggleExpandModule(module.id)}>
                            <ChevronDown size={16} style={{ transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)', transition: 'transform 0.2s', flexShrink: 0 }} />
                            <div className={styles.toolInfo}>
                              <span className={styles.toolName}>{module.name}</span>
                              <span className={styles.toolDesc}>{module.description}</span>
                            </div>
                          </div>

                          <label className={styles.switchContainer} htmlFor={`switch-${module.id}`}>
                            <input
                              type="checkbox"
                              id={`switch-${module.id}`}
                              className={styles.switchInput}
                              checked={isEnabled}
                              onChange={(e) => handleToggleModule(module.id, e.target.checked)}
                            />
                            <span className={styles.switchSlider} />
                          </label>
                        </div>

                        {isExpanded && (
                          <div style={{ paddingLeft: '32px', paddingRight: '16px', paddingTop: '12px', paddingBottom: '12px', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {toolsInModule.length === 0 ? (
                              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>No tools in this module.</span>
                            ) : (
                              toolsInModule.map((toolName) => {
                                const globalTool = globalTools.find((t) => t.id === toolName || t.name === toolName);
                                const isToolEnabled = enabledTools.includes(toolName) || (globalTool && enabledTools.includes(globalTool.id));
                                return (
                                  <div key={toolName} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingRight: '8px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
                                      <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-primary)' }}>{globalTool?.name || toolName}</span>
                                      <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{globalTool?.description || 'No description'}</span>
                                    </div>

                                    <label className={styles.switchContainer} htmlFor={`switch-tool-${toolName}`} style={{ marginLeft: '8px', flexShrink: 0 }}>
                                      <input
                                        type="checkbox"
                                        id={`switch-tool-${toolName}`}
                                        className={styles.switchInput}
                                        checked={isToolEnabled}
                                        onChange={(e) => handleToggleTool(toolName, e.target.checked)}
                                      />
                                      <span className={styles.switchSlider} />
                                    </label>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 3: MCPs */}
        {activeTab === 'mcp' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Model Context Protocol (MCP) Connections</h2>
              {isLoadingTools ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                  <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  <span style={{ fontSize: '0.74rem' }}>Loading integrations...</span>
                </div>
              ) : (
                <div className={styles.toolsList}>
                  {mcpServers.map((server) => {
                    const isEnabled = enabledMcps.includes(server.id);
                    const description = server.id === 'google_workspace_mcp'
                      ? "Unified integration with your personal Gmail, Google Drive, Calendar, Docs, and Tasks using MCP protocol."
                      : server.id === 'database_mcp'
                      ? "Connect your agent directly to PostgreSQL databases with strict read-only execution guardrails."
                      : `Custom MCP Connection executing via stdio command: ${server.command}`;
                    return (
                      <div key={server.id} className={styles.toolCard} style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                          <div className={styles.toolInfo}>
                            <span className={styles.toolName}>{server.name}</span>
                            <span className={styles.toolDesc}>{description}</span>
                          </div>

                          <label className={styles.switchContainer} htmlFor={`switch-${server.id}`}>
                            <input
                              type="checkbox"
                              id={`switch-${server.id}`}
                              className={styles.switchInput}
                              checked={isEnabled}
                              onChange={(e) => handleToggleMcp(server.id, e.target.checked)}
                            />
                            <span className={styles.switchSlider} />
                          </label>
                        </div>

                        {isEnabled && server.id === 'google_workspace_mcp' && (
                          <div style={{ width: '100%', marginTop: '4px' }}>
                            {mcpAuthStatus === 'authenticated' && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.04)', border: '1px solid rgba(16, 185, 129, 0.12)', padding: '6px 10px', borderRadius: '4px' }}>
                                <CheckCircle2 size={12} />
                                <span style={{ fontWeight: 500 }}>Authenticated & Ready</span>
                                <button
                                  onClick={handleResetMcpAuth}
                                  style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#ef4444', fontSize: '0.7rem', fontWeight: 500, cursor: 'pointer', opacity: 0.8 }}
                                >
                                  Disconnect
                                </button>
                              </div>
                            )}

                            {mcpAuthStatus === 'unauthenticated' && (
                              <div style={{
                                padding: '8px 10px',
                                background: 'rgba(245, 158, 11, 0.04)',
                                border: '1px solid rgba(245, 158, 11, 0.12)',
                                borderRadius: '4px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '6px'
                              }}>
                                <div style={{ fontSize: '0.74rem', color: '#d97706', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <AlertCircle size={12} />
                                  <span>Google Account Connection Required</span>
                                </div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', lineHeight: '1.35' }}>
                                  To allow this agent to access your Gmail, Google Drive, Calendar, Docs, and Tasks, you must authorize your Google Workspace account first.
                                </div>
                                <button
                                  onClick={handleStartMcpAuth}
                                  disabled={isStartingAuth}
                                  style={{
                                    alignSelf: 'flex-start',
                                    background: '#eab308',
                                    color: '#000',
                                    border: 'none',
                                    borderRadius: '4px',
                                    padding: '4px 8px',
                                    fontSize: '0.7rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    transition: 'opacity 0.2s'
                                  }}
                                >
                                  {isStartingAuth ? (
                                    <>
                                      <Loader2 size={10} style={{ animation: 'spin 1s linear infinite' }} />
                                      <span>Starting Auth Server...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Key size={10} />
                                      <span>Connect Google Account</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            )}

                            {mcpAuthStatus === 'authenticating' && (
                              <div style={{
                                padding: '8px 10px',
                                background: 'rgba(59, 130, 246, 0.04)',
                                border: '1px solid rgba(59, 130, 246, 0.12)',
                                borderRadius: '4px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '4px'
                              }}>
                                <div style={{ fontSize: '0.74rem', color: '#2563eb', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} />
                                  <span>Awaiting Authorization...</span>
                                </div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', lineHeight: '1.35' }}>
                                  A redirect tab has been opened. Please log in and authorize the requested permissions, and this view will refresh immediately.
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {isEnabled && server.id === 'database_mcp' && (
                          <div style={{
                            width: '100%',
                            marginTop: '8px',
                            padding: '12px',
                            background: 'rgba(0, 0, 0, 0.15)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: '6px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px'
                          }}>
                            {dbConfigStatus === 'configured' ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.04)', border: '1px solid rgba(16, 185, 129, 0.12)', padding: '8px 10px', borderRadius: '4px' }}>
                                  <CheckCircle2 size={12} />
                                  <span style={{ fontWeight: 500 }}>Connection Details Configured & Encrypted</span>
                                  <button
                                    onClick={handleResetDbConfig}
                                    style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#ef4444', fontSize: '0.7rem', fontWeight: 500, cursor: 'pointer', opacity: 0.8 }}
                                  >
                                    Disconnect
                                  </button>
                                </div>

                                <div style={{ display: 'flex', gap: '8px' }}>
                                  <button
                                    onClick={handleTestDbConnection}
                                    disabled={dbTestStatus === 'testing'}
                                    style={{
                                      padding: '6px 12px',
                                      background: 'var(--accent-color, #0099ff)',
                                      border: 'none',
                                      borderRadius: '4px',
                                      color: 'var(--bg-primary, #000)',
                                      fontWeight: '600',
                                      fontSize: '0.7rem',
                                      cursor: 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      opacity: dbTestStatus === 'testing' ? 0.5 : 1,
                                    }}
                                  >
                                    {dbTestStatus === 'testing' ? (
                                      <>
                                        <Loader2 size={10} style={{ animation: 'spin 1s linear infinite' }} />
                                        <span>Testing...</span>
                                      </>
                                    ) : (
                                      <span>Test Connection</span>
                                    )}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                                  Configure PostgreSQL Database Connection
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                                  <div>
                                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Host</label>
                                    <input
                                      type="text"
                                      value={dbHost}
                                      onChange={(e) => setDbHost(e.target.value)}
                                      placeholder="localhost"
                                      style={{ width: '100%', padding: '6px 8px', fontSize: '0.74rem', borderRadius: '4px', border: '1px solid var(--border-subtle)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                                    />
                                  </div>
                                  <div>
                                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Port</label>
                                    <input
                                      type="text"
                                      value={dbPort}
                                      onChange={(e) => setDbPort(e.target.value)}
                                      placeholder="5432"
                                      style={{ width: '100%', padding: '6px 8px', fontSize: '0.74rem', borderRadius: '4px', border: '1px solid var(--border-subtle)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Database Name</label>
                                  <input
                                    type="text"
                                    value={dbName}
                                    onChange={(e) => setDbName(e.target.value)}
                                    placeholder="my_database"
                                    style={{ width: '100%', padding: '6px 8px', fontSize: '0.74rem', borderRadius: '4px', border: '1px solid var(--border-subtle)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                                  />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                  <div>
                                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Username</label>
                                    <input
                                      type="text"
                                      value={dbUser}
                                      onChange={(e) => setDbUser(e.target.value)}
                                      placeholder="postgres"
                                      style={{ width: '100%', padding: '6px 8px', fontSize: '0.74rem', borderRadius: '4px', border: '1px solid var(--border-subtle)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                                    />
                                  </div>
                                  <div>
                                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Password</label>
                                    <input
                                      type="password"
                                      value={dbPassword}
                                      onChange={(e) => setDbPassword(e.target.value)}
                                      placeholder="••••••••"
                                      style={{ width: '100%', padding: '6px 8px', fontSize: '0.74rem', borderRadius: '4px', border: '1px solid var(--border-subtle)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                                    />
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <input
                                    type="checkbox"
                                    id="db-ssl-checkbox"
                                    checked={dbSsl}
                                    onChange={(e) => setDbSsl(e.target.checked)}
                                  />
                                  <label htmlFor="db-ssl-checkbox" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                    Enable SSL
                                  </label>
                                </div>

                                <div>
                                  <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Whitelisted Tables (optional)</label>
                                  <input
                                    type="text"
                                    value={dbAllowedTables}
                                    onChange={(e) => setDbAllowedTables(e.target.value)}
                                    placeholder="e.g. users, orders"
                                    style={{ width: '100%', padding: '6px 8px', fontSize: '0.74rem', borderRadius: '4px', border: '1px solid var(--border-subtle)', background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                                  />
                                </div>

                                <button
                                  onClick={handleSaveDbConfig}
                                  disabled={isSavingDbConfig}
                                  style={{
                                    padding: '8px 12px',
                                    background: 'var(--accent-color, #0099ff)',
                                    border: 'none',
                                    borderRadius: '4px',
                                    color: 'var(--bg-primary, #000)',
                                    fontWeight: '600',
                                    fontSize: '0.74rem',
                                    cursor: 'pointer',
                                    opacity: isSavingDbConfig ? 0.5 : 1,
                                  }}
                                >
                                  {isSavingDbConfig ? 'Saving...' : 'Save Configuration'}
                                </button>
                              </div>
                            )}

                            {dbTestMessage && (
                              <div style={{
                                padding: '8px 10px',
                                background: dbTestStatus === 'success' ? 'rgba(16, 185, 129, 0.05)' : 'rgba(239, 68, 68, 0.05)',
                                border: `1px solid ${dbTestStatus === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)'}`,
                                borderRadius: '4px',
                                fontSize: '0.7rem',
                                color: dbTestStatus === 'success' ? '#059669' : '#dc2626',
                                wordBreak: 'break-all'
                              }}>
                                {dbTestMessage}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {mcpServers.length === 0 && (
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>No MCP servers registered.</span>
                  )}
                </div>
              )}
            </section>
          </div>
        )}

      </main>
    </div>
  );
};
