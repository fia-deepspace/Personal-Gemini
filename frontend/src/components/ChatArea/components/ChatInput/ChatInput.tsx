'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Paperclip,
  FileText,
  ChevronRight,
  Plus,
  Mic,
  ChevronDown,
  PenTool,
  BookOpen,
  Code2,
  Briefcase,
  Sparkles,
  Folder,
  Zap,
  Sliders,
  Search,
  Globe,
  Check,
  X,
  File
} from 'lucide-react';
import { useModels, ModelConfig } from '../../../../context/ModelContext';
import { chatApi } from '../../../../utils/api';
import styles from './ChatInput.module.css';

export interface Attachment {
  id: string;
  name: string;
  type: 'image' | 'document';
  url: string;
  size: string;
  content?: string;
}

interface ChatInputProps {
  value: string;
  onChange: (val: string) => void;
  onSend: (text: string, attachments: Attachment[], modelId?: string) => void;
  variant: 'landing' | 'timeline';
  isWebSearchActive?: boolean;
  onToggleWebSearch?: (enabled: boolean) => void;
  agentId?: string;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSend,
  variant,
  isWebSearchActive: propIsWebSearchActive,
  onToggleWebSearch,
  agentId
}) => {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [selectedPreview, setSelectedPreview] = useState<Attachment | null>(null);

  // Model Selection State
  const { models } = useModels();
  const [activeModel, setActiveModel] = useState<string>("gemini-2.5-flash");
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const [modelMenuDirection, setModelMenuDirection] = useState<'up' | 'down'>('down');
  const [hoveredModel, setHoveredModel] = useState<ModelConfig | null>(null);

  useEffect(() => {
    if (models.length > 0) {
      const defaultModel = models.find((m: any) => m.is_default);
      if (defaultModel) {
        setActiveModel(defaultModel.id);
      } else {
        setActiveModel(models[0].id);
      }
    }
  }, [models]);

  // Slash Commands State
  const [slashCommands, setSlashCommands] = useState<{ command: string; description: string }[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    chatApi.commands.list(agentId)
      .then((data) => setSlashCommands(data))
      .catch((err) => console.error("Failed to load slash commands", err));
  }, [agentId]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [value]);

  useEffect(() => {
    if (!value.startsWith('/')) {
      setIsDismissed(false);
    }
  }, [value]);

  const showCommands = value.startsWith('/') && !value.includes(' ') && !isDismissed;

  const filterText = value.slice(1).toLowerCase();
  const filteredCommands = slashCommands.filter(c =>
    c.command.toLowerCase().includes(filterText) ||
    c.description.toLowerCase().includes(filterText)
  );

  const handleSelectCommand = (cmd: string) => {
    onChange(cmd + ' ');
    setIsDismissed(false);
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 0);
  };

  // Check if a command is active at the start of the input
  const activeCommand = slashCommands.find(c => value.startsWith(c.command + ' '))?.command;

  const handleRemoveCommand = (cmd: string) => {
    const remainder = value.slice(cmd.length + 1);
    onChange(remainder);
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }, 0);
  };

  // Floating dropdown controls
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
  const [menuDirection, setMenuDirection] = useState<'up' | 'down'>('down');
  const [activeSubmenu, setActiveSubmenu] = useState<'project' | 'skills' | 'connectors' | 'style' | null>(null);

  const [localIsWebSearchActive, setLocalIsWebSearchActive] = useState(false);
  const isWebSearchActive = propIsWebSearchActive !== undefined ? propIsWebSearchActive : localIsWebSearchActive;

  const handleToggleWebSearch = () => {
    if (onToggleWebSearch) {
      onToggleWebSearch(!isWebSearchActive);
    } else {
      setLocalIsWebSearchActive(!isWebSearchActive);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const startValueRef = useRef('');

  const toggleListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Web Speech API is not supported in your browser. Please try using Google Chrome, Microsoft Edge, or Apple Safari.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
    } else {
      try {
        // Remember what text was in the textbox before recording started
        startValueRef.current = value;

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event: any) => {
          let currentSessionTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            currentSessionTranscript += event.results[i][0].transcript;
          }

          const prefix = startValueRef.current ? `${startValueRef.current.trim()} ` : '';
          const newVal = prefix + currentSessionTranscript.trim();
          onChange(newVal);

          if (textareaRef.current) {
            textareaRef.current.focus();
          }
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.error("Failed to start speech recognition", err);
        setIsListening(false);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Dynamic dropdown direction logic
  const handlePlusClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!isPlusMenuOpen) {
      const rect = e.currentTarget.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom;
      if (spaceBelow >= 380) {
        setMenuDirection('down');
      } else {
        setMenuDirection('up');
      }
    }
    setIsPlusMenuOpen(!isPlusMenuOpen);
  };

  // Close Plus dropdown on click outside
  useEffect(() => {
    if (!isPlusMenuOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(`.${styles.plusMenuContainer}`)) {
        setIsPlusMenuOpen(false);
      }
    };

    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [isPlusMenuOpen]);

  // Model Selector direction logic
  const handleModelMenuClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isModelMenuOpen) {
      const rect = e.currentTarget.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom;
      if (spaceBelow >= 250) {
        setModelMenuDirection('down');
      } else {
        setModelMenuDirection('up');
      }
    }
    setIsModelMenuOpen(!isModelMenuOpen);
  };

  // Close Model dropdown on click outside
  useEffect(() => {
    if (!isModelMenuOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(`.${styles.modelSelectorContainer}`)) {
        setIsModelMenuOpen(false);
      }
    };

    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [isModelMenuOpen]);

  // Auto-resize textarea height
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }, [value]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() && attachments.length === 0) return;

    onSend(value, attachments, activeModel);
    setAttachments([]);
    if (activeCommand) {
      onChange(activeCommand + ' ');
    } else {
      onChange('');
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  // Handle clipboard screenshots/files pasting inside the textarea
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData.items;
    let fileFound = false;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file') {
        fileFound = true;
        const fileObj = item.getAsFile();
        if (fileObj) {
          e.preventDefault();
          addAttachmentFile(fileObj);
        }
      }
    }
  };

  const addAttachmentFile = (fileObj: File) => {
    const id = `attachment-${Date.now()}-${Math.random()}`;
    const sizeStr = `${(fileObj.size / 1024).toFixed(1)} KB`;

    if (fileObj.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        setAttachments(prev => [...prev, {
          id,
          name: fileObj.name || 'Pasted Image.png',
          type: 'image',
          url,
          size: sizeStr
        }]);
      };
      reader.readAsDataURL(fileObj);
    } else {
      const reader = new FileReader();
      reader.onload = (event) => {
        const contentStr = event.target?.result as string;
        setAttachments(prev => [...prev, {
          id,
          name: fileObj.name || 'Pasted Document.txt',
          type: 'document',
          url: '',
          size: sizeStr,
          content: contentStr || 'Binary data or empty document preview.'
        }]);
      };
      if (fileObj.type.includes('text') || fileObj.name.endsWith('.json') || fileObj.name.endsWith('.js') || fileObj.name.endsWith('.css') || fileObj.name.endsWith('.prisma') || fileObj.name.endsWith('.md')) {
        reader.readAsText(fileObj);
      } else {
        setAttachments(prev => [...prev, {
          id,
          name: fileObj.name || 'Attached Document',
          type: 'document',
          url: '',
          size: sizeStr,
          content: `Document: ${fileObj.name}\nSize: ${sizeStr}\nType: ${fileObj.type || 'Unknown'}\n\nReady for analytical search.`
        }]);
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      Array.from(e.target.files).forEach(addAttachmentFile);
    }
  };

  const renderSubmenu = (items: string[], direction: 'up' | 'down', onSelect: (val: string) => void) => (
    <div className={`${styles.plusSubmenu} ${direction === 'up' ? styles.plusSubmenuUp : styles.plusSubmenuDown}`}>
      {items.map((sub, idx) => (
        <button
          key={idx}
          type="button"
          className={styles.plusSubmenuItem}
          onClick={() => onSelect(sub)}
        >
          <span className={styles.plusSubmenuLabel}>{sub}</span>
        </button>
      ))}
    </div>
  );

  const renderPlusMenuDropdown = (direction: 'up' | 'down') => (
    <div className={`${styles.plusMenuDropdown} ${direction === 'up' ? styles.plusMenuUp : styles.plusMenuDown}`}>
      <button
        type="button"
        className={styles.plusMenuItem}
        onClick={() => fileInputRef.current?.click()}
        onMouseEnter={() => setActiveSubmenu(null)}
      >
        <Paperclip size={14} className={styles.plusMenuIcon} />
        <span className={styles.plusMenuLabel}>Upload files</span>
      </button>

      <div className={styles.plusMenuDivider} onMouseEnter={() => setActiveSubmenu(null)} />

      {/* Projects Submenu */}
      <div
        className={styles.plusMenuItemWrapper}
        onMouseEnter={() => setActiveSubmenu('project')}
      >
        <button type="button" className={styles.plusMenuItem}>
          <Folder size={14} className={styles.plusMenuIcon} />
          <span className={styles.plusMenuLabel}>Use projects</span>
          <ChevronRight size={12} className={styles.plusMenuChevron} />
        </button>
        {activeSubmenu === 'project' && renderSubmenu(
          ['Enterprise Workspace', 'React Design System', 'Vibe-Coder Terminal', 'Database Schema v2'],
          direction,
          (sub) => {
            onChange(`${value} [Project: ${sub}] `.trim());
            setIsPlusMenuOpen(false);
          }
        )}
      </div>

      {/* Skills Submenu */}
      <div
        className={styles.plusMenuItemWrapper}
        onMouseEnter={() => setActiveSubmenu('skills')}
      >
        <button type="button" className={styles.plusMenuItem}>
          <Sliders size={14} className={styles.plusMenuIcon} />
          <span className={styles.plusMenuLabel}>Use skills</span>
          <ChevronRight size={12} className={styles.plusMenuChevron} />
        </button>
        {activeSubmenu === 'skills' && renderSubmenu(
          ['Fullstack Engineer Code', 'Design System Architecture', 'Micro-Animation Scripting', 'SEO Optimizations Master'],
          direction,
          (sub) => {
            onChange(`${value} [Skill: ${sub}] `.trim());
            setIsPlusMenuOpen(false);
          }
        )}
      </div>

      {/* Connectors Submenu */}
      <div
        className={styles.plusMenuItemWrapper}
        onMouseEnter={() => setActiveSubmenu('connectors')}
      >
        <button type="button" className={styles.plusMenuItem}>
          <Globe size={14} className={styles.plusMenuIcon} />
          <span className={styles.plusMenuLabel}>Use connectors</span>
          <ChevronRight size={12} className={styles.plusMenuChevron} />
        </button>
        {activeSubmenu === 'connectors' && renderSubmenu(
          ['Google Drive Sync', 'GitHub Repository Sync', 'Slack Messaging Webhook', 'Notion Workspace Sync'],
          direction,
          (sub) => {
            onChange(`${value} [Connector: ${sub}] `.trim());
            setIsPlusMenuOpen(false);
          }
        )}
      </div>

      <button
        type="button"
        className={`${styles.plusMenuItem} ${styles.plusMenuDisabled}`}
        onMouseEnter={() => setActiveSubmenu(null)}
      >
        <Zap size={14} className={styles.plusMenuIcon} />
        <span className={styles.plusMenuLabel}>Plugins</span>
      </button>

      <div className={styles.plusMenuDivider} onMouseEnter={() => setActiveSubmenu(null)} />

      <button
        type="button"
        className={styles.plusMenuItem}
        onMouseEnter={() => setActiveSubmenu(null)}
      >
        <Sliders size={14} className={styles.plusMenuIcon} />
        <span className={styles.plusMenuLabel}>Ask fia-deepspace</span>
      </button>

      <button
        type="button"
        className={styles.plusMenuItem}
        onMouseEnter={() => setActiveSubmenu(null)}
      >
        <Search size={14} className={styles.plusMenuIcon} />
        <span className={styles.plusMenuLabel}>Research</span>
      </button>

      <button
        type="button"
        className={styles.plusMenuItem}
        onClick={handleToggleWebSearch}
        onMouseEnter={() => setActiveSubmenu(null)}
      >
        <Globe size={14} className={styles.plusMenuIcon} />
        <span className={styles.plusMenuLabel}>Web search</span>
        {isWebSearchActive && <Check size={14} className={styles.plusMenuCheck} />}
      </button>

      {/* Style Submenu */}
      <div
        className={styles.plusMenuItemWrapper}
        onMouseEnter={() => setActiveSubmenu('style')}
      >
        <button type="button" className={styles.plusMenuItem}>
          <PenTool size={14} className={styles.plusMenuIcon} />
          <span className={styles.plusMenuLabel}>Use style</span>
          <ChevronRight size={12} className={styles.plusMenuChevron} />
        </button>
        {activeSubmenu === 'style' && renderSubmenu(
          ['Editorial Georgia Serif', 'Modern Montserrat Sans', 'Minimal Outfit Design', 'Frosted Glassmorphic HSL'],
          direction,
          (sub) => {
            onChange(`${value} [Style Preset: ${sub}] `.trim());
            setIsPlusMenuOpen(false);
          }
        )}
      </div>
    </div>
  );

  const renderSlashCommandsOverlay = () => {
    if (!showCommands || filteredCommands.length === 0) return null;

    return (
      <div className={styles.slashCommandOverlay}>
        {filteredCommands.map((cmd, idx) => (
          <div
            key={cmd.command}
            className={`${styles.slashCommandItem} ${idx === selectedIndex ? styles.slashCommandItemActive : ''}`}
            onClick={() => handleSelectCommand(cmd.command)}
            onMouseEnter={() => setSelectedIndex(idx)}
          >
            <span className={styles.slashCommandName}>{cmd.command}</span>
            <span className={styles.slashCommandDesc}>{cmd.description}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        multiple
        style={{ display: 'none' }}
      />

      {/* Wrapper form adjusts depending on landing page vs pinned timeline status */}
      <div className={variant === 'landing' ? styles.landingFormWrapper : styles.timelineFormWrapper}>
        <form onSubmit={handleSubmit} className={styles.inputForm}>
          {renderSlashCommandsOverlay()}
          {/* Display attached file items */}
          {attachments.length > 0 && (
            <div className={styles.attachmentsRow}>
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className={styles.attachmentCard}
                  onClick={() => setSelectedPreview(att)}
                  title="Click to preview file"
                >
                  {att.type === 'image' ? (
                    <div className={styles.attachmentThumbnail}>
                      <img src={att.url} alt={att.name} />
                    </div>
                  ) : (
                    <div className={styles.attachmentDocIcon}>
                      <FileText size={13} />
                    </div>
                  )}
                  <div className={styles.attachmentInfo}>
                    <span className={styles.attachmentName}>{att.name}</span>
                    <span className={styles.attachmentSize}>{att.size}</span>
                  </div>
                  <button
                    type="button"
                    className={styles.removeAttachmentBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      setAttachments(prev => prev.filter(a => a.id !== att.id));
                    }}
                    aria-label="Remove attachment"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className={styles.textareaWrapper}>
            {activeCommand && (
              <div className={styles.commandBadge}>
                <span>{activeCommand}</span>
                <button
                  type="button"
                  className={styles.removeCommandBtn}
                  onClick={() => handleRemoveCommand(activeCommand)}
                  aria-label="Remove command"
                >
                  <X size={10} />
                </button>
              </div>
            )}
            <textarea
              ref={textareaRef}
              className={styles.inputField}
              value={activeCommand ? value.slice(activeCommand.length + 1) : value}
              onChange={(e) => {
                const newVal = e.target.value;
                if (activeCommand) {
                  onChange(activeCommand + ' ' + newVal);
                } else {
                  onChange(newVal);
                }
              }}
              onPaste={handlePaste}
              placeholder="How can I help you today?"
              onKeyDown={(e) => {
                if (showCommands && filteredCommands.length > 0) {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setSelectedIndex((selectedIndex + 1) % filteredCommands.length);
                    return;
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setSelectedIndex((selectedIndex - 1 + filteredCommands.length) % filteredCommands.length);
                    return;
                  } else if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSelectCommand(filteredCommands[selectedIndex].command);
                    return;
                  } else if (e.key === 'Escape') {
                    e.preventDefault();
                    setIsDismissed(true);
                    return;
                  }
                }

                if (e.key === 'Backspace' && textareaRef.current && textareaRef.current.selectionStart === 0 && textareaRef.current.selectionEnd === 0 && activeCommand) {
                  e.preventDefault();
                  handleRemoveCommand(activeCommand);
                  return;
                }

                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              rows={1}
              aria-label="Message Input Box"
            />
          </div>

          {/* Bottom Action Controls */}
          <div className={styles.inputControlsRow}>
            {/* Plus Menu Trigger */}
            <div className={styles.plusMenuContainer}>
              <button
                type="button"
                className={`${styles.plusBtn} ${isPlusMenuOpen ? styles.plusBtnActive : ''}`}
                onClick={handlePlusClick}
                aria-label="Add options"
              >
                <Plus size={16} style={{ transform: isPlusMenuOpen ? 'rotate(45deg)' : 'none', transition: 'transform 180ms ease' }} />
              </button>
              {isPlusMenuOpen && renderPlusMenuDropdown(menuDirection)}
            </div>

            <div className={styles.controlsRight}>
              <div className={styles.modelSelectorContainer}>
                <div
                  className={styles.modelSelector}
                  title="Select cognitive model"
                  onClick={handleModelMenuClick}
                >
                  <span>{models.find(m => m.id === activeModel)?.name || "Gemini"}</span>
                  <ChevronDown size={12} style={{ transform: isModelMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 150ms ease' }} />
                </div>
                {isModelMenuOpen && (
                  <div className={`${styles.modelDropdown} ${modelMenuDirection === 'up' ? styles.modelDropdownUp : styles.modelDropdownDown}`}>
                    {(() => {
                      // Group models by family
                      const families: Record<string, ModelConfig[]> = {};
                      for (const m of models) {
                        if (!families[m.family]) families[m.family] = [];
                        families[m.family].push(m);
                      }
                      const familyLabels: Record<string, string> = {
                        'reasoning': 'Reasoning & Agentic',
                        'realtime': 'Realtime Audio',
                        'audio-generation': 'Audio Generation',
                        'image-generation': 'Image Generation',
                        'video-generation': 'Video Generation',
                        'embeddings': 'Semantic Embeddings',
                        'specialized': 'Specialized Reasoning',
                      };
                      return Object.entries(families).map(([family, fModels]) => (
                        <div key={family} className={styles.modelGroup}>
                          <div className={styles.modelGroupLabel}>{familyLabels[family] ?? family}</div>
                          {fModels.map(model => (
                            <div
                              key={model.id}
                              className={`${styles.modelOption} ${activeModel === model.id ? styles.modelOptionActive : ''}`}
                              onClick={() => { setActiveModel(model.id); setIsModelMenuOpen(false); setHoveredModel(null); }}
                              onMouseEnter={() => setHoveredModel(model)}
                              onMouseLeave={() => setHoveredModel(null)}
                            >
                              <span className={styles.modelOptionName}>
                                {model.name}
                                {model.alias && <span className={styles.modelAliasBadge}>{model.alias}</span>}
                              </span>
                              {activeModel === model.id && <Check size={13} className={styles.modelCheckIcon} />}
                            </div>
                          ))}
                        </div>
                      ));
                    })()}
                  </div>
                )}
                {isModelMenuOpen && hoveredModel && (
                  <div className={`${styles.modelTooltipSingle} ${modelMenuDirection === 'up' ? styles.tooltipUp : styles.tooltipDown}`}>
                    <div className={styles.tooltipName}>{hoveredModel.name}</div>
                    {hoveredModel.alias && <div className={styles.tooltipAlias}>{hoveredModel.alias}</div>}
                    <div className={styles.tooltipDesc}>{hoveredModel.description}</div>
                    <div className={styles.tooltipDivider} />
                    <div className={styles.tooltipRow}>
                      <span className={styles.tooltipLabel}>Context</span>
                      <span className={styles.tooltipValue}>
                        {hoveredModel.context_window >= 1000000
                          ? `${(hoveredModel.context_window / 1000000).toFixed(0)}M tokens`
                          : hoveredModel.context_window >= 1000
                            ? `${(hoveredModel.context_window / 1000).toFixed(0)}K tokens`
                            : `${hoveredModel.context_window} tokens`}
                      </span>
                    </div>
                    <div className={styles.tooltipRow}>
                      <span className={styles.tooltipLabel}>Input</span>
                      <span className={styles.tooltipValue}>{hoveredModel.modalities?.input?.join(', ') || 'N/A'}</span>
                    </div>
                    <div className={styles.tooltipRow}>
                      <span className={styles.tooltipLabel}>Output</span>
                      <span className={styles.tooltipValue}>{hoveredModel.modalities?.output?.join(', ') || 'N/A'}</span>
                    </div>
                    <div className={styles.tooltipDivider} />
                    <div className={styles.tooltipCaps}>
                      {Object.entries(hoveredModel.capabilities || {}).filter(([, v]) => v).map(([cap]) => (
                        <span key={cap} className={styles.tooltipCap}>
                          {cap.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                className={`${styles.micBtn} ${isListening ? styles.micBtnListening : ''}`}
                onClick={toggleListening}
                aria-label={isListening ? "Stop listening" : "Voice input"}
              >
                <Mic size={16} />
              </button>

              <button
                type="submit"
                className={styles.sendBtn}
                disabled={!value.trim() && attachments.length === 0}
                aria-label="Submit message"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* High fidelity full screen lightboxes for image preview overlays */}
      {selectedPreview && (
        <div className={styles.lightboxOverlay} onClick={() => setSelectedPreview(null)}>
          <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <button
              className={styles.lightboxCloseBtn}
              onClick={() => setSelectedPreview(null)}
              aria-label="Close Preview"
            >
              <X size={18} />
            </button>
            <div className={styles.lightboxBody}>
              {selectedPreview.type === 'image' ? (
                <img src={selectedPreview.url} alt={selectedPreview.name} className={styles.lightboxImage} />
              ) : (
                <div className={styles.lightboxDocPreview}>
                  <div className={styles.docPreviewHeader}>
                    <FileText size={24} className={styles.docHeaderIcon} />
                    <div className={styles.docHeaderMeta}>
                      <span className={styles.docPreviewName}>{selectedPreview.name}</span>
                      <span className={styles.docPreviewSize}>{selectedPreview.size}</span>
                    </div>
                  </div>
                  <pre className={styles.docPreviewCode}>
                    <code>{selectedPreview.content}</code>
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatInput;
