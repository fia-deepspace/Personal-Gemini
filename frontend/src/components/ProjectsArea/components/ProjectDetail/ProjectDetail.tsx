'use client';

import React, { useState, useEffect } from 'react';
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
  Trash2
} from 'lucide-react';
import styles from './ProjectDetail.module.css';

interface Project {
  id: string;
  title: string;
  description: string;
  timestamp: string;
}

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

interface ProjectThread {
  id: string;
  title: string;
  time: string;
  messages: ChatMessage[];
}

interface ReferenceFile {
  id: string;
  name: string;
  size: string;
}

interface ProjectDetailProps {
  project: Project;
  threads: ProjectThread[];
  attachedFiles: ReferenceFile[];
  instructions: string[];
  onBack: () => void;
  onAddInstruction: (text: string) => void;
  onDeleteInstruction: (index: number) => void;
  onAddFile: (name: string, size: string) => void;
  onRenameFile: (id: string, name: string) => void;
  onDeleteFile: (id: string) => void;
  onRenameThread: (id: string, title: string) => void;
  onDeleteThread: (id: string) => void;
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({
  project,
  threads,
  attachedFiles,
  instructions,
  onBack,
  onAddInstruction,
  onDeleteInstruction,
  onAddFile,
  onRenameFile,
  onDeleteFile,
  onRenameThread,
  onDeleteThread
}) => {
  const [promptText, setPromptText] = useState('');
  const [activeDetailTab, setActiveDetailTab] = useState<'chats' | 'activity'>('chats');
  const [projectChats, setProjectChats] = useState<ChatMessage[]>([]);
  
  // Dropdown controls for specific items
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

  // Overlays for adding files and instructions
  const [isInsModalOpen, setIsInsModalOpen] = useState(false);
  const [newInstructionText, setNewInstructionText] = useState('');
  const [isFileModalOpen, setIsFileModalOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileSize, setNewFileSize] = useState('1.5 KB');

  // Thread Deletion Confirmation state
  const [threadToDelete, setThreadToDelete] = useState<ProjectThread | null>(null);

  // File Deletion Confirmation state
  const [fileToDelete, setFileToDelete] = useState<ReferenceFile | null>(null);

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

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptText.trim()) return;

    const userMsg: ChatMessage = {
      sender: 'user',
      text: promptText,
      time: 'Just now'
    };

    const botMsg: ChatMessage = {
      sender: 'bot',
      text: `Analyzing dynamic prompt in project workspace "${project.title}" utilizing uploaded knowledge and contextual guidelines...`,
      time: 'Just now'
    };

    setProjectChats(prev => [...prev, userMsg]);
    setPromptText('');

    setTimeout(() => {
      setProjectChats(prev => [...prev, botMsg]);
    }, 800);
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
    if (newFileName.trim()) {
      onAddFile(newFileName.trim(), newFileSize.trim() || '1.5 KB');
      setNewFileName('');
      setNewFileSize('1.5 KB');
      setIsFileModalOpen(false);
    }
  };

  const hasChats = projectChats.length > 0;

  return (
    <div className={styles.workspaceDetail}>
      {/* BACK NAVIGATION BAR & MINIMAL TOP CONTEXT TITLE */}
      <div className={styles.backRow}>
        <button 
          className={styles.backLink}
          onClick={() => {
            if (hasChats) {
              setProjectChats([]);
            } else {
              onBack();
            }
          }}
        >
          <ArrowLeft size={14} />
          <span>All projects</span>
        </button>

        {hasChats && (
          <div className={styles.minimalTopHeader}>
            <span className={styles.minimalTopTitle}>{project.title}</span>
            <span className={styles.minimalTopBadge}>Private</span>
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
              {/* 1. Header info */}
              <div className={styles.detailHeader}>
                <div className={styles.metaLeft}>
                  <h1 className={styles.detailTitle}>{project.title}</h1>
                  <p className={styles.detailDescription}>{project.description}</p>
                  <div className={styles.detailBadgeRow}>
                    <span>Created by you</span>
                    <span className={styles.badgeDivider}>·</span>
                    <div className={styles.privacyBadge}>
                      <Lock size={10} />
                      <span>Private</span>
                    </div>
                  </div>
                </div>

                {/* Actions row */}
                <div className={styles.headerControls}>
                  <button className={styles.iconActionBtn} title="More options" aria-label="More options">
                    <MoreVertical size={16} />
                  </button>
                  <button className={styles.iconActionBtn} title="Pin workspace" aria-label="Pin workspace">
                    <Bookmark size={16} />
                  </button>
                  <button className={styles.shareBtn} title="Share workspace">
                    <span>Share</span>
                  </button>
                </div>
              </div>

              {/* 2. Prompt input field (Centered at Top under empty state) */}
              <form onSubmit={handlePromptSubmit} className={styles.promptForm}>
                <div className={styles.promptInputBox}>
                  <textarea 
                    className={styles.promptTextarea}
                    placeholder="Type / for skills"
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handlePromptSubmit(e);
                      }
                    }}
                    rows={2}
                  />
                  
                  {/* Prompt actions nested inside */}
                  <div className={styles.promptActions}>
                    <button type="button" className={styles.plusCircleBtn} onClick={() => setIsFileModalOpen(true)} title="Add source">
                      <Plus size={16} />
                    </button>

                    <div className={styles.promptRightActions}>
                      <div className={styles.modelDropdown}>
                        <span>Haiku 4.5</span>
                        <ArrowUpDown size={10} className={styles.dropdownChevron} />
                      </div>
                      <button type="button" className={styles.micBtn} title="Voice prompt" aria-label="Voice prompt">
                        <Mic size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </form>

              {/* 3. Centered Cowork Task Trigger */}
              <button className={styles.coworkBtn} type="button">
                <ExternalLink size={13} />
                <span>Start a task in Cowork</span>
              </button>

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

              {/* 5. Tab viewport panel */}
              <div className={styles.viewportPanel}>
                {activeDetailTab === 'chats' ? (
                  <div className={styles.threadsSection}>
                    <span className={styles.sectionHeading}>Recent discussions in this workspace</span>
                    
                    <div className={styles.threadsList}>
                      {threads.map((thread) => (
                        <div 
                          key={thread.id} 
                          className={styles.threadItem}
                          onClick={() => setProjectChats(thread.messages)}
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
                                <button className={styles.dropdownBtn} onClick={() => onRenameThread(thread.id, thread.title)}>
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
                  </div>
                ) : (
                  <div className={styles.activityFeed}>
                    <div className={styles.activityItem}>
                      <Clock size={12} className={styles.activityIcon} />
                      <span>Workspace instantiated by <strong>Faizan</strong> - Just now</span>
                    </div>
                    {attachedFiles.map((file, i) => (
                      <div key={i} className={styles.activityItem}>
                        <Clock size={12} className={styles.activityIcon} />
                        <span>Reference source <strong>{file.name}</strong> attached - Just now</span>
                      </div>
                    ))}
                    {instructions.map((ins, i) => (
                      <div key={i} className={styles.activityItem}>
                        <Clock size={12} className={styles.activityIcon} />
                        <span>Dynamic instruction model configured - Just now</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* FOCUSSED SUB-CHAT MODE */
            <div className={styles.subChatContainer}>
              <div className={styles.chatsFlow}>
                {projectChats.map((msg, index) => (
                  <div key={index} className={`${styles.bubbleRow} ${msg.sender === 'user' ? styles.userRow : styles.botRow}`}>
                    <div className={styles.bubble}>
                      <p>{msg.text}</p>
                      <span className={styles.bubbleTime}>{msg.time}</span>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handlePromptSubmit} className={styles.bottomPromptForm}>
                <div className={styles.promptInputBox}>
                  <textarea 
                    className={styles.promptTextarea}
                    placeholder="Type / for skills"
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handlePromptSubmit(e);
                      }
                    }}
                    rows={2}
                  />
                  
                  <div className={styles.promptActions}>
                    <button type="button" className={styles.plusCircleBtn} onClick={() => setIsFileModalOpen(true)} title="Add source">
                      <Plus size={16} />
                    </button>

                    <div className={styles.promptRightActions}>
                      <div className={styles.modelDropdown}>
                        <span>Haiku 4.5</span>
                        <ArrowUpDown size={10} className={styles.dropdownChevron} />
                      </div>
                      <button type="button" className={styles.micBtn} title="Voice prompt" aria-label="Voice prompt">
                        <Mic size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </form>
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
                            setFileToDelete(file);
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
                <h2 className={styles.modalHeading}>Configure Directive</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setIsInsModalOpen(false)}>
                <X size={16} />
              </button>
            </header>

            <form onSubmit={handleAddInstructionSubmit} className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <label htmlFor="insText" className={styles.label}>Instruction Directive</label>
                <textarea 
                  id="insText"
                  className={styles.modalTextarea}
                  placeholder="e.g. Always format database outputs as tables and explain with inline comments..."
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
                <h2 className={styles.modalHeading}>Attach Workspace Document</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setIsFileModalOpen(false)}>
                <X size={16} />
              </button>
            </header>

            <form onSubmit={handleAddFileSubmit} className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <label htmlFor="fileName" className={styles.label}>Document Filename</label>
                <input 
                  id="fileName"
                  type="text"
                  className={styles.modalInput}
                  placeholder="e.g. schema.prisma, api_spec.md"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  required
                />
              </div>

              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup} style={{ flex: 1 }}>
                  <label htmlFor="fileSize" className={styles.label}>File Size</label>
                  <input 
                    id="fileSize"
                    type="text"
                    className={styles.modalInput}
                    placeholder="e.g. 1.2 KB, 850 B"
                    value={newFileSize}
                    onChange={(e) => setNewFileSize(e.target.value)}
                  />
                </div>
              </div>

              <div className={styles.modalUploadBox}>
                <PlusCircle size={24} className={styles.uploadBoxIcon} />
                <span className={styles.uploadBoxText}>Reference file is registered and sandboxed in workspace memory</span>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setIsFileModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  Attach Reference
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* DELETE FILE CONFIRMATION MODAL */}
      {fileToDelete && (
        <div className={styles.modalOverlay} onClick={() => setFileToDelete(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <Trash2 size={16} className={styles.modalTitleIcon} style={{ color: '#E0785C' }} />
                <h2 className={styles.modalHeading}>Remove Reference Source</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setFileToDelete(null)}>
                <X size={16} />
              </button>
            </header>

            <div className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <p className={styles.widgetSub} style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Are you sure you want to remove the source file <strong>{fileToDelete.name}</strong>? This resource will no longer be used as dynamic context.
                </p>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setFileToDelete(null)}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={styles.submitBtn}
                  style={{ background: '#E0785C' }}
                  onClick={() => {
                    onDeleteFile(fileToDelete.id);
                    setFileToDelete(null);
                  }}
                >
                  Remove Source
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

export default ProjectDetail;
