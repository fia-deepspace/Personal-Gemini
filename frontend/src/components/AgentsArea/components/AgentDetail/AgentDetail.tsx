'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  Lock, 
  MoreVertical, 
  Bookmark, 
  Plus, 
  ArrowUpDown, 
  Mic, 
  ExternalLink, 
  MessageSquare, 
  Clock, 
  FileText, 
  X,
  Sparkles,
  File,
  PlusCircle,
  Trash2,
  Wrench,
  PenTool
} from 'lucide-react';
import { MessageTimeline } from '../../../ChatArea/components/MessageTimeline/MessageTimeline';
import { ChatInput, Attachment } from '../../../ChatArea/components/ChatInput/ChatInput';
import { Message, AgentThread } from '../../../../types/chat';
import { AgentConfigPage } from '../AgentConfigPage/AgentConfigPage';
import { useChatStream } from '../../../../hooks/useChatStream';
import { chatApi } from '../../../../utils/api';
import { getStreamUrl, getRoleIcon, getRoleStyleClass } from '../../../../utils/helpers';
import styles from './AgentDetail.module.css';


interface Agent {
  id: string;
  name: string;
  description: string;
  model: string;
  role: 'code' | 'design' | 'writing' | 'data' | 'custom';
  status: string;
  tools?: string[];
  sub_agents?: any[];
  instructions?: string[];
}


interface ReferenceFile {
  id: string;
  name: string;
  size: string;
}

interface AgentDetailProps {
  agent: Agent;
  threads: AgentThread[];
  attachedFiles: ReferenceFile[];
  instructions: string[];
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  onOpenDocument?: (doc: any) => void;
  onBack: () => void;
  onAddInstruction: (text: string) => void;
  onDeleteInstruction: (index: number) => void;
  onAddFile: (files: File[]) => void;
  onRenameFile: (id: string, name: string) => void;
  onDeleteFile: (id: string) => void;
  onRenameThread: (id: string, title: string) => void;
  onDeleteThread: (id: string) => void;
  onAddThread: (title: string) => Promise<AgentThread>;
  onUpdateAgentThreads: (agentId: string, threads: AgentThread[]) => void;
  onUpdateAgent: (updatedAgent: any) => void;
}

export const AgentDetail: React.FC<AgentDetailProps> = ({
  agent,
  threads,
  attachedFiles,
  instructions,
  isSidebarCollapsed = false,
  onToggleSidebar,
  onOpenDocument,
  onBack,
  onAddInstruction,
  onDeleteInstruction,
  onAddFile,
  onRenameFile,
  onDeleteFile,
  onRenameThread,
  onDeleteThread,
  onAddThread,
  onUpdateAgentThreads,
  onUpdateAgent
}) => {
  const [promptText, setPromptText] = useState('');
  const [activeDetailTab, setActiveDetailTab] = useState<'chats' | 'activity'>('chats');
  const [agentChats, setAgentChats] = useState<Message[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

  const {
    isTyping,
    sendMessageStream,
    editMessageStream,
    retryMessageStream
  } = useChatStream({
    getStreamUrl: (threadId) => getStreamUrl(`/agents/${agent.id}/threads/${threadId}/chat_stream`),
    onTruncate: async (threadId, keepCount) => {
      await chatApi.agents.truncateThread(agent.id, threadId, keepCount);
    },
    onStreamDone: () => {
      chatApi.agents.listThreads(agent.id)
        .then(data => {
          onUpdateAgentThreads(agent.id, data);
        })
        .catch(err => console.error("Failed to sync threads:", err));
    }
  });
  const [isConfiguring, setIsConfiguring] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(`app_isConfiguring_${agent.id}`) === 'true';
    }
    return false;
  });

  useEffect(() => {
    localStorage.setItem(`app_isConfiguring_${agent.id}`, String(isConfiguring));
  }, [isConfiguring, agent.id]);
  const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);
  const [isWebSearchActive, setIsWebSearchActive] = useState(false);
  const [visibleThreadsCount, setVisibleThreadsCount] = useState(5);
  const [visibleActivitiesCount, setVisibleActivitiesCount] = useState(5);

  useEffect(() => {
    if (isTyping) return;
    
    const savedThreadId = localStorage.getItem(`app_activeThreadId_${agent.id}`);
    if (savedThreadId && threads.length > 0) {
      const found = threads.find(t => t.id === savedThreadId);
      if (found) {
        setActiveThreadId(savedThreadId);
        // Only load messages from the thread if switching threads or local state is empty
        if (activeThreadId !== savedThreadId || agentChats.length === 0) {
          setAgentChats(found.messages);
          setIsWebSearchActive(found.websearch ?? false);
        }
      }
    }
  }, [threads, agent.id, activeThreadId, agentChats.length, isTyping]);

  const handleSetActiveThread = (threadId: string | null, messages: Message[] = [], websearch: boolean = false) => {
    setActiveThreadId(threadId);
    setAgentChats(messages);
    setIsWebSearchActive(websearch);
    if (threadId) {
      localStorage.setItem(`app_activeThreadId_${agent.id}`, threadId);
    } else {
      localStorage.removeItem(`app_activeThreadId_${agent.id}`);
    }
  };

  const handleToggleWebSearch = (enabled: boolean) => {
    setIsWebSearchActive(enabled);
    if (activeThreadId) {
      chatApi.sessions.updateState(activeThreadId, { websearch: enabled })
        .catch(err => console.error('Failed to persist websearch status:', err));
    }
  };

  // Safe inline markdown & text renderer
  const renderInlineElements = (text: string, parentKey: string = '') => {
    const regex = /(\*\*.*?\*\*|`.*?`)/g;
    const parts = text.split(regex);
    
    return parts.map((part, index) => {
      const key = `${parentKey}-inline-${index}`;
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={key} style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={key} className={styles.inlineCode}>{part.slice(1, -1)}</code>;
      }
      return <React.Fragment key={key}>{part}</React.Fragment>;
    });
  };

  const renderFormattedText = (text: string) => {
    if (!text) return null;
    
    const parts = text.split(/```/g);
    
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        const lines = part.split('\n');
        const code = lines.slice(1).join('\n').trim();
        return (
          <pre key={`pre-${index}`} className={styles.formattedCode}>
            <code>{code}</code>
          </pre>
        );
      }
      
      const lines = part.split('\n');
      return lines.map((line, lineIndex) => {
        const blockKey = `block-${index}-${lineIndex}`;
        if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
          const content = line.trim().substring(2);
          return (
            <ul key={blockKey} className={styles.formattedUl}>
              <li className={styles.formattedLi}>{renderInlineElements(content, blockKey)}</li>
            </ul>
          );
        }
        
        return (
          <p key={blockKey} className={styles.paragraph}>
            {renderInlineElements(line, blockKey)}
          </p>
        );
      });
    });
  };
  
  // Dropdown controls for specific items
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

  // Overlays for adding files and instructions
  const [isInsModalOpen, setIsInsModalOpen] = useState(false);
  const [newInstructionText, setNewInstructionText] = useState('');
  const [isFileModalOpen, setIsFileModalOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileSize, setNewFileSize] = useState('1.5 KB');

  // Renaming Thread
  const [isRenameThreadModalOpen, setIsRenameThreadModalOpen] = useState(false);
  const [threadToRename, setThreadToRename] = useState<AgentThread | null>(null);
  const [newThreadTitle, setNewThreadTitle] = useState('');
  
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // File Deletion Confirmation state
  const [fileToDelete, setFileToDelete] = useState<{ id: string, name: string } | null>(null);
  
  // Thread Deletion Confirmation state
  const [threadToDelete, setThreadToDelete] = useState<AgentThread | null>(null);

  // Click outside listener to automatically collapse active dropdown popovers
  useEffect(() => {
    if (!activeDropdownId) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(`.${styles.itemActions}`)) {
        setActiveDropdownId(null);
      }
    };

    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [activeDropdownId]);

  useEffect(() => {
    if (!isHeaderMenuOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(`.${styles.headerControls}`)) {
        setIsHeaderMenuOpen(false);
      }
    };

    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [isHeaderMenuOpen]);

  const sidebarWasCollapsedRef = useRef(isSidebarCollapsed);

  useEffect(() => {
    if (isConfiguring) {
      sidebarWasCollapsedRef.current = isSidebarCollapsed;
      if (!isSidebarCollapsed && onToggleSidebar) {
        onToggleSidebar();
      }
    } else {
      if (!sidebarWasCollapsedRef.current && isSidebarCollapsed && onToggleSidebar) {
        onToggleSidebar();
      }
    }
  }, [isConfiguring]);

  useEffect(() => {
    return () => {
      if (isConfiguring && !sidebarWasCollapsedRef.current && onToggleSidebar) {
        onToggleSidebar();
      }
    };
  }, [isConfiguring, onToggleSidebar]);

  const handleSend = async (text: string, attachments: Attachment[], modelId?: string) => {
    if (!text.trim() && attachments.length === 0) return;

    let finalMsg = text.trim();
    if (attachments.length > 0) {
      const attachmentNames = attachments.map(a => `📎 ${a.name} (${a.size})`).join(', ');
      finalMsg = `${finalMsg}\n\n*Sent with attachments: ${attachmentNames}*`;
    }

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: finalMsg,
      timestamp: new Date(),
      attachments: attachments
    };

    const isImageModel = !!modelId && (
      modelId.endsWith('-image') ||
      modelId.includes('-image-') ||
      modelId.startsWith('imagen-') ||
      modelId === 'imagen-4'
    );

    const botMessageId = `bot-${Date.now()}`;
    const botPlaceholder: Message = {
      id: botMessageId,
      sender: 'bot',
      text: '',
      thinking: isImageModel ? undefined : '',
      imageLoading: isImageModel ? true : undefined,
      timestamp: new Date()
    };

    setAgentChats(prev => [...prev, userMsg, botPlaceholder]);

    try {
      let targetThreadId = activeThreadId;

      // Automatically create a new thread in PostgreSQL if starting fresh
      if (!targetThreadId) {
        const title = finalMsg.length > 30 ? finalMsg.slice(0, 27) + "..." : finalMsg;
        const newThread = await onAddThread(title);
        targetThreadId = newThread.id;
        handleSetActiveThread(newThread.id, [userMsg, botPlaceholder]);
      }

      await sendMessageStream(
        text,
        attachments,
        targetThreadId,
        modelId,
        isWebSearchActive,
        setAgentChats,
        botMessageId,
        false
      );
    } catch (err) {
      console.error("Failed to execute agent chat turn:", err);
    }
  };

  const handleEditMessage = async (messageId: string, newText: string) => {
    if (!newText.trim() || !activeThreadId) return;

    await editMessageStream(
      messageId,
      newText,
      activeThreadId,
      isWebSearchActive,
      agentChats,
      setAgentChats,
      false
    );
  };

  const handleRetryMessage = async (messageId: string) => {
    if (!activeThreadId) return;

    await retryMessageStream(
      messageId,
      activeThreadId,
      isWebSearchActive,
      agentChats,
      setAgentChats,
      false
    );
  };

  const handleAddInstructionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newInstructionText.trim()) {
      onAddInstruction(newInstructionText.trim());
      setNewInstructionText('');
      setIsInsModalOpen(false);
    }
  };

  const handleAddFileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFiles.length > 0) {
      onAddFile(newFiles);
      setNewFiles([]);
      setIsFileModalOpen(false);
    }
  };


  const hasChats = agentChats.length > 0;

  if (isConfiguring) {
    return (
      <AgentConfigPage 
        agent={agent}
        onBack={() => setIsConfiguring(false)}
        onUpdate={onUpdateAgent}
      />
    );
  }

  return (
    <div className={styles.workspaceDetail}>
      {/* BACK NAVIGATION BAR & MINIMAL TOP CONTEXT TITLE */}
      <div className={styles.backRow}>
        <button 
          className={styles.backLink}
          onClick={() => {
            if (hasChats) {
              handleSetActiveThread(null, []);
            } else {
              onBack();
            }
          }}
        >
          <ArrowLeft size={14} />
          <span>All agents</span>
        </button>

        {hasChats && (
          <div className={styles.minimalTopHeader}>
            <span className={styles.minimalTopTitle}>{agent.name}</span>
            <span className={styles.minimalTopBadge}>{agent.model}</span>
          </div>
        )}
      </div>

      {/* WORKSPACE DETAIL MAIN GRID */}
      <div className={styles.workspaceGrid}>
        {/* LEFT COLUMN: CHAT PANEL */}
        <div className={styles.leftCol}>
          {!hasChats ? (
            /* EMPTY BASELINE VIEWPORT */
            <>
              {/* FIXED TOP CONTAINER (Header, Prompt, Cowork trigger) */}
              <div className={styles.landingFixedHeader}>
                {/* 1. Header info */}
                <div className={styles.detailHeader}>
                  <div className={styles.metaLeft}>
                    <div className={styles.titleRow}>
                      <div className={`${styles.avatarCircle} ${getRoleStyleClass(agent.role, styles)}`} style={{ width: '28px', height: '28px' }}>
                        {getRoleIcon(agent.role)}
                      </div>
                      <h1 className={styles.detailTitle}>{agent.name}</h1>
                    </div>
                    <p className={styles.detailDescription}>{agent.description}</p>
                    <div className={styles.detailBadgeRow}>
                      <span className={styles.modelTag} style={{ fontSize: '0.6rem' }}>{agent.model}</span>
                      <span className={styles.badgeDivider}>·</span>
                      <span>System Agent</span>
                      <span className={styles.badgeDivider}>·</span>
                      <div className={styles.privacyBadge}>
                        <Lock size={10} />
                        <span>Private</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions row */}
                  <div className={styles.headerControls} style={{ position: 'relative' }}>
                    <button 
                      className={styles.configBtn} 
                      title="Configure Agent Settings" 
                      onClick={() => setIsConfiguring(true)}
                    >
                      <Wrench size={14} />
                      <span>Configure Settings</span>
                    </button>
                    <button className={styles.iconActionBtn} title="Bookmark agent" aria-label="Bookmark agent">
                      <Bookmark size={16} />
                    </button>
                    <button className={styles.shareBtn} title="Share agent">
                      <span>Share</span>
                    </button>
                  </div>
                </div>

                {/* 2. Prompt input field */}
                <div className={styles.promptFormWrapper} style={{ marginTop: '20px' }}>
                  <ChatInput
                    value={promptText}
                    onChange={setPromptText}
                    onSend={handleSend}
                    variant="landing"
                    isWebSearchActive={isWebSearchActive}
                    onToggleWebSearch={handleToggleWebSearch}
                    agentId={agent.id}
                  />
                </div>

                {/* 3. Centered Cowork Task Trigger */}
                <button className={styles.coworkBtn} type="button">
                  <ExternalLink size={13} />
                  <span>Start a task in Cowork</span>
                </button>
              </div>

              {/* SCROLLABLE BOTTOM CONTAINER (Tabs viewport panel) */}
              <div className={styles.landingScrollableArea}>
                {/* 4. Inner detail Tabs control */}
                <div className={styles.tabSection}>
                  <div className={styles.detailTabs}>
                    <button 
                      className={`${styles.detailTab} ${activeDetailTab === 'chats' ? styles.activeDetailTab : ''}`}
                      onClick={() => setActiveDetailTab('chats')}
                    >
                      Your chats
                    </button>
                    <button 
                      className={`${styles.detailTab} ${activeDetailTab === 'activity' ? styles.activeDetailTab : ''}`}
                      onClick={() => setActiveDetailTab('activity')}
                    >
                      Activity
                    </button>
                  </div>

                  <div className={styles.privateDisclaimer}>
                    <Lock size={11} className={styles.disclaimerLock} />
                    <span>Your chats are private until shared</span>
                  </div>
                </div>

                {/* 5. Tab viewport panel with scrollable pagination */}
                <div className={styles.viewportPanel}>
                  {activeDetailTab === 'chats' ? (
                    <div className={styles.threadsSection}>
                      <span className={styles.sectionHeading}>Recent discussions with this agent</span>
                      
                      <div className={styles.threadsList}>
                        {threads.slice(0, visibleThreadsCount).map((thread) => (
                          <div 
                            key={thread.id} 
                            className={styles.threadItem}
                            onClick={() => {
                              handleSetActiveThread(thread.id, thread.messages);
                            }}
                          >
                            <div className={styles.threadLeft}>
                              <MessageSquare size={16} className={styles.threadIcon} />
                              <div className={styles.threadMeta}>
                                <span className={styles.threadTitle}>{thread.title}</span>
                                <span className={styles.threadTime}>Active {thread.time} · {thread.messages.length} messages</span>
                              </div>
                            </div>
                            
                            {/* Ellipsis Action trigger */}
                            <div className={styles.itemActions} onClick={(e) => e.stopPropagation()}>
                              <button 
                                className={styles.miniMoreBtn} 
                                onClick={() => setActiveDropdownId(activeDropdownId === `thread-${thread.id}` ? null : `thread-${thread.id}`)}
                                title="More options"
                                aria-label="More options"
                              >
                                <MoreVertical size={13} />
                              </button>

                              {activeDropdownId === `thread-${thread.id}` && (
                                <div className={styles.dropdownMenu}>
                                  <button className={styles.dropdownBtn} onClick={() => {
                                    setActiveDropdownId(null);
                                    setThreadToRename(thread);
                                    setNewThreadTitle(thread.title);
                                    setIsRenameThreadModalOpen(true);
                                  }}>
                                    <span>Rename</span>
                                  </button>
                                  <button className={`${styles.dropdownBtn} ${styles.dangerBtn}`} onClick={() => {
                                    setThreadToDelete(thread);
                                    setActiveDropdownId(null);
                                  }}>
                                    <span>Delete</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {threads.length > visibleThreadsCount && (
                        <button 
                          className={styles.loadMoreBtn} 
                          onClick={() => setVisibleThreadsCount(prev => prev + 5)}
                        >
                          Show older discussions ({threads.length - visibleThreadsCount} more)
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className={styles.activityFeed}>
                      {(() => {
                        const list = [
                          { type: 'deploy', text: 'Agent deployed in workspace - Just now' },
                          ...attachedFiles.map(file => ({ type: 'file', text: `Context file <strong>${file.name}</strong> uploaded - Just now` })),
                          ...instructions.map(ins => ({ type: 'directive', text: `System directive added - Just now` }))
                        ];
                        return (
                          <>
                            {list.slice(0, visibleActivitiesCount).map((act, i) => (
                              <div key={i} className={styles.activityItem}>
                                <Clock size={12} className={styles.activityIcon} />
                                <span dangerouslySetInnerHTML={{ __html: act.text }} />
                              </div>
                            ))}
                            {list.length > visibleActivitiesCount && (
                              <button 
                                className={styles.loadMoreBtn} 
                                onClick={() => setVisibleActivitiesCount(prev => prev + 5)}
                              >
                                Show older activity ({list.length - visibleActivitiesCount} more)
                              </button>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* FOCUSSED SUB-CHAT MODE */
            <div className={styles.subChatContainer}>
              <div className={styles.chatsFlow} style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <MessageTimeline 
                  messages={agentChats}                   isTyping={isTyping} 
                  onOpenDocument={onOpenDocument || (() => {})} 
                  onEditMessage={handleEditMessage}
                  onRetryMessage={handleRetryMessage}
                />
              </div>

              <div className={styles.bottomPromptFormWrapper}>
                <ChatInput
                  value={promptText}
                  onChange={setPromptText}
                  onSend={handleSend}
                  variant="timeline"
                  isWebSearchActive={isWebSearchActive}
                  onToggleWebSearch={handleToggleWebSearch}
                  agentId={agent.id}
                />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: DETAIL KNOWLEDGE SIDEBAR */}
        <div className={styles.rightCol}>
          {/* INSTRUCTIONS BOX */}
          <div className={styles.widgetBox}>
            <div className={styles.widgetHeader}>
              <h2 className={styles.widgetTitle}>Instructions</h2>
              <button 
                className={styles.widgetPlusBtn} 
                onClick={() => setIsInsModalOpen(true)}
                title="Add instructions"
                aria-label="Add instructions"
              >
                <Plus size={16} />
              </button>
            </div>

            {instructions.length > 0 ? (
              <div className={styles.instructionsList}>
                {instructions.map((ins, idx) => (
                  <div key={idx} className={styles.instructionPill}>
                    <span>{ins}</span>
                    <button 
                      className={styles.deletePillBtn}
                      onClick={() => onDeleteInstruction(idx)}
                      aria-label="Delete instruction"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className={styles.widgetSub}>Add instructions to tailor Claude's responses</p>
            )}
          </div>

          {/* KNOWLEDGE FILES BOX */}
          <div className={styles.widgetBox}>
            <div className={styles.widgetHeader}>
              <h2 className={styles.widgetTitle}>Files</h2>
              <button 
                className={styles.widgetPlusBtn} 
                onClick={() => setIsFileModalOpen(true)}
                title="Attach file"
                aria-label="Attach file"
              >
                <Plus size={16} />
              </button>
            </div>

            {attachedFiles.length > 0 ? (
              <div className={styles.filesList}>
                {attachedFiles.map((file) => (
                  <div key={file.id} className={styles.fileRow}>
                    <div className={styles.fileLabel}>
                      <FileText size={14} className={styles.fileIcon} />
                      <span>{file.name}</span>
                    </div>

                    <div className={styles.itemActions} onClick={(e) => e.stopPropagation()}>
                      <button 
                        className={styles.miniMoreBtn} 
                        onClick={() => setActiveDropdownId(activeDropdownId === `file-${file.id}` ? null : `file-${file.id}`)}
                        title="More options"
                        aria-label="More options"
                      >
                        <MoreVertical size={13} />
                      </button>

                      {activeDropdownId === `file-${file.id}` && (
                        <div className={styles.dropdownMenu}>
                          <button className={styles.dropdownBtn} onClick={() => onRenameFile(file.id, file.name)}>
                            <span>Rename</span>
                          </button>
                          <button className={`${styles.dropdownBtn} ${styles.dangerBtn}`} onClick={() => {
                            setFileToDelete({ id: file.id, name: file.name });
                            setActiveDropdownId(null);
                          }}>
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.fileDropzone} onClick={() => setIsFileModalOpen(true)} title="Attach file sources">
                <div className={styles.graphicBox}>
                  <div className={`${styles.graphicCard} ${styles.cardLeft}`}></div>
                  <div className={`${styles.graphicCard} ${styles.cardCenter}`}></div>
                  <div className={`${styles.graphicCard} ${styles.cardRight}`}>
                    <Plus size={8} className={styles.cardPlus} />
                  </div>
                </div>
                <p className={styles.dropzoneText}>
                  Add PDFs, documents, or other text to reference in this project.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ADD INSTRUCTION MODAL */}
      {isInsModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsInsModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <Sparkles size={16} className={styles.modalTitleIcon} />
                <h2 className={styles.modalHeading}>Configure Agent Directive</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setIsInsModalOpen(false)}>
                <X size={16} />
              </button>
            </header>

            <form onSubmit={handleAddInstructionSubmit} className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <label htmlFor="insText" className={styles.label}>Agent Directive</label>
                <textarea 
                  id="insText"
                  className={styles.modalTextarea}
                  placeholder="e.g. Always generate code comments in TypeScript and focus on accessibility guidelines..."
                  value={newInstructionText}
                  onChange={(e) => setNewInstructionText(e.target.value)}
                  rows={4}
                  required
                />
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsInsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  Save Directive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD FILE MODAL */}
      {isFileModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsFileModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <File size={16} className={styles.modalTitleIcon} />
                <h2 className={styles.modalHeading}>Upload Context Document</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setIsFileModalOpen(false)}>
                <X size={16} />
              </button>
            </header>

            <form onSubmit={handleAddFileSubmit} className={styles.modalForm}>
              <input 
                id="fileUpload"
                type="file"
                multiple
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={(e) => {
                  if (e.target.files) {
                    setNewFiles(Array.from(e.target.files));
                  }
                }}
              />

              <div 
                className={`${styles.modalUploadBox} ${newFiles.length > 0 ? styles.modalUploadBoxActive : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    setNewFiles(Array.from(e.dataTransfer.files));
                  }
                }}
              >
                {newFiles.length > 0 ? (
                  <>
                    <FileText size={32} className={styles.uploadBoxIcon} style={{ color: 'var(--text-primary)' }} />
                    <span className={styles.uploadBoxText} style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                      {newFiles.length === 1 ? newFiles[0].name : `${newFiles.length} files selected`}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Click or drag to replace selection</span>
                  </>
                ) : (
                  <>
                    <PlusCircle size={32} className={styles.uploadBoxIcon} />
                    <span className={styles.uploadBoxText}>Click or drag files here to upload securely to agent brain</span>
                  </>
                )}
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => {
                  setIsFileModalOpen(false);
                  setNewFiles([]);
                }}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn} disabled={newFiles.length === 0}>
                  Attach Context
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RENAME THREAD MODAL */}
      {isRenameThreadModalOpen && threadToRename && (
        <div className={styles.modalOverlay} onClick={() => setIsRenameThreadModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <PenTool size={16} className={styles.modalTitleIcon} />
                <h2 className={styles.modalHeading}>Rename Thread</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setIsRenameThreadModalOpen(false)}>
                <X size={16} />
              </button>
            </header>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (newThreadTitle.trim()) {
                onRenameThread(threadToRename.id, newThreadTitle.trim());
                setIsRenameThreadModalOpen(false);
                setThreadToRename(null);
              }
            }} className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <label htmlFor="threadTitle" className={styles.label}>Thread Title</label>
                <input 
                  id="threadTitle"
                  type="text"
                  className={styles.modalInput}
                  value={newThreadTitle}
                  onChange={(e) => setNewThreadTitle(e.target.value)}
                  required
                />
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsRenameThreadModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {fileToDelete && (
        <div className={styles.modalOverlay} onClick={() => setFileToDelete(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <Trash2 size={16} className={styles.modalTitleIcon} />
                <h2 className={styles.modalHeading}>Remove File</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setFileToDelete(null)}>
                <X size={16} />
              </button>
            </header>

            <div className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <p className={styles.widgetSub} style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Are you sure you want to remove <strong>{fileToDelete.name}</strong> from the agent's knowledge base? This action cannot be undone.
                </p>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setFileToDelete(null)}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={`${styles.submitBtn} ${styles.dangerBtn}`}
                  style={{ background: '#E0785C' }}
                  onClick={() => {
                    onDeleteFile(fileToDelete.id);
                    setFileToDelete(null);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE THREAD CONFIRMATION MODAL */}
      {threadToDelete && (
        <div className={styles.modalOverlay} onClick={() => setThreadToDelete(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <Trash2 size={16} className={styles.modalTitleIcon} />
                <h2 className={styles.modalHeading}>Delete Conversation</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setThreadToDelete(null)}>
                <X size={16} />
              </button>
            </header>

            <div className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <p className={styles.widgetSub} style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Are you sure you want to delete the thread <strong>{threadToDelete.title}</strong>? This will remove the conversation history from your list.
                </p>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setThreadToDelete(null)}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={`${styles.submitBtn} ${styles.dangerBtn}`}
                  style={{ background: '#E0785C' }}
                  onClick={() => {
                    onDeleteThread(threadToDelete.id);
                    if (activeThreadId === threadToDelete.id) {
                      handleSetActiveThread(null, []);
                    }
                    setThreadToDelete(null);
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

export default AgentDetail;
