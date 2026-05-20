'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Copy,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  FileText,
  ChevronRight,
  Pencil,
  RotateCw,
  Check,
  Info,
  Download
} from 'lucide-react';
import styles from './MessageTimeline.module.css';
import { Message } from '../../../../types/chat';

const parseAttachmentsFromText = (text: string) => {
  if (!text) return { cleanText: '', attachments: [] };
  const marker = "\n\n*Sent with attachments: ";
  const idx = text.indexOf(marker);
  if (idx === -1) return { cleanText: text, attachments: [] };

  const cleanText = text.substring(0, idx);
  const suffix = text.substring(idx + marker.length);
  const cleanSuffix = suffix.endsWith("*") ? suffix.slice(0, -1) : suffix;

  const parts = cleanSuffix.split(", ");
  const attachments = parts.map((p, i) => {
    const isDoc = p.includes(".txt") || p.includes(".pdf") || p.includes(".docx") || p.includes(".xlsx") || p.includes(".json") || p.includes(".py") || p.includes(".js") || p.includes(".css") || p.includes(".md");
    const cleanNameSize = p.replace("📎 ", "").trim();
    const sizeMatch = cleanNameSize.match(/\((.*?)\)$/);
    const name = sizeMatch ? cleanNameSize.replace(sizeMatch[0], "").trim() : cleanNameSize;
    const size = sizeMatch ? sizeMatch[1] : "Unknown size";

    return {
      id: `parsed-att-${i}-${Date.now()}`,
      name,
      type: isDoc ? 'document' : 'image',
      size
    };
  });

  return { cleanText, attachments };
};

interface MessageTimelineProps {
  messages: Message[];
  isTyping: boolean;
  onEditMessage?: (id: string, text: string) => void;
  onRetryMessage?: (id: string) => void;
  onOpenDocument: (docId: string, docObj?: any) => void;
}

export const MessageTimeline: React.FC<MessageTimelineProps> = ({
  messages,
  isTyping,
  onEditMessage,
  onRetryMessage,
  onOpenDocument
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string>('');
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Safe inline markdown & text renderer
  const renderInlineElements = (text: string) => {
    const regex = /(\*\*.*?\*\*|`.*?`)/g;
    const parts = text.split(regex);

    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={index} className={styles.inlineCode}>{part.slice(1, -1)}</code>;
      }
      return part;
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
          <pre key={index} className={styles.formattedCode}>
            <code>{code}</code>
          </pre>
        );
      }

      const lines = part.split('\n');
      return lines.map((line, lineIndex) => {
        if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
          const content = line.trim().substring(2);
          return (
            <ul key={lineIndex} className={styles.formattedUl}>
              <li className={styles.formattedLi}>{renderInlineElements(content)}</li>
            </ul>
          );
        }

        return (
          <p key={lineIndex} className={styles.paragraph}>
            {renderInlineElements(line)}
          </p>
        );
      });
    });
  };

  const getDocName = (docId: string) => {
    if (docId === 'nextjs-app-router') return 'Next.js App Router Architecture';
    if (docId === 'css-architecture') return 'Advanced CSS Design Tokens';
    if (docId === 'agentic-coding') return 'fia-deepspace  Agentic Coding Protocol';
    if (docId === 'ux-principles') return 'Premium UX Design Guidelines';
    return 'Dynamic Documentation';
  };

  const getDocCategory = (docId: string) => {
    if (docId === 'nextjs-app-router') return 'Framework Guide';
    if (docId === 'css-architecture') return 'Design Tokens';
    if (docId === 'agentic-coding') return 'AI System Protocol';
    if (docId === 'ux-principles') return 'UX & Micro-animations';
    return 'Documentation';
  };

  return (
    <div className={styles.messagesWrapperContainer}>
      <div className={styles.centeredColumn}>
        {messages.map((msg, index) => {
          const isUser = msg.sender === 'user';
          const isLastMessage = index === messages.length - 1;
          return (
            <div
              key={msg.id}
              className={`${styles.messageBlock} ${isUser ? styles.userBlock : styles.botBlock}`}
            >
              {/* User Bubble Card */}
              {isUser ? (
                (() => {
                  const parsed = parseAttachmentsFromText(msg.text);
                  const attachmentsList = msg.attachments && msg.attachments.length > 0 ? msg.attachments : parsed.attachments;

                  return editingMessageId === msg.id ? (
                    <div className={styles.userEditContainer} onClick={(e) => e.stopPropagation()}>
                      <textarea
                        className={styles.userEditTextArea}
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        rows={3}
                      />
                      <div className={styles.userEditFooter}>
                        <div className={styles.userEditDisclaimer}>
                          <Info size={13} className={styles.editInfoIcon} />
                          <span>Editing this message will create a new conversation branch. You can switch between branches using the arrow navigation buttons.</span>
                        </div>
                        <div className={styles.userEditActions}>
                          <button
                            className={styles.editCancelBtn}
                            onClick={() => {
                              setEditingMessageId(null);
                              setEditingText('');
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            className={styles.editSaveBtn}
                            onClick={() => {
                              onEditMessage?.(msg.id, editingText);
                              setEditingMessageId(null);
                              setEditingText('');
                            }}
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.userBubbleContainer}>
                      <div className={styles.userBubble}>
                        {attachmentsList && attachmentsList.length > 0 && (
                          <div className={styles.messageAttachmentsRow}>
                            {attachmentsList.map((att: any) => (
                              <div key={att.id} className={styles.messageAttachmentCard}>
                                {att.type === 'image' && att.url ? (
                                  <div className={styles.messageAttachmentThumbnail}>
                                    <img src={att.url} alt={att.name} />
                                  </div>
                                ) : (
                                  <div className={styles.messageAttachmentDocIcon}>
                                    <FileText size={14} className={styles.messageDocIcon} />
                                  </div>
                                )}
                                <div className={styles.messageAttachmentInfo}>
                                  <span className={styles.messageAttachmentName}>{att.name}</span>
                                  <span className={styles.messageAttachmentSize}>{att.size}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        {renderFormattedText(parsed.cleanText)}
                      </div>

                      {/* User Message Action Hover Row */}
                      <div className={styles.userActionRow}>
                        <span className={styles.userTimestamp}>
                          {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '3:57 PM'}
                        </span>
                        <div className={styles.userActionButtons}>
                          <button
                            className={styles.userActionBtn}
                            title="Regenerate from here"
                            onClick={() => onRetryMessage?.(msg.id)}
                          >
                            <RotateCw size={13} />
                          </button>
                          <button
                            className={styles.userActionBtn}
                            title="Edit message"
                            onClick={() => {
                              setEditingMessageId(msg.id);
                              setEditingText(parsed.cleanText);
                            }}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            className={styles.userActionBtn}
                            title="Copy message"
                            onClick={() => {
                              navigator.clipboard.writeText(parsed.cleanText);
                              setCopiedMessageId(msg.id);
                              setTimeout(() => setCopiedMessageId(null), 2000);
                            }}
                          >
                            {copiedMessageId === msg.id ? <Check size={13} style={{ color: '#E0785C' }} /> : <Copy size={13} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                /* Flat Borderless Bot Message with interactive actions below */
                <div className={styles.botBlockInner}>

                  {/* ── Image Generation Bubble ─────────────────────────── */}
                  {(msg.imageLoading || msg.generatedImage) && (
                    <div className={styles.imageGenBubble}>
                      {msg.imageLoading ? (
                        /* Shimmer placeholder while generating */
                        <div className={styles.imageGenPlaceholder}>
                          <div className={styles.imageGenShimmer} />
                          <div className={styles.imageGenPlaceholderLabel}>
                            <div className={styles.imageGenPulse} />
                            <span>Generating image…</span>
                          </div>
                        </div>
                      ) : (
                        /* Actual generated image */
                        <div className={styles.imageGenResult}>
                          <img
                            src={msg.generatedImage}
                            alt={msg.text || 'Generated image'}
                            className={styles.imageGenImg}
                          />
                          <div className={styles.imageGenFooter}>
                            <span className={styles.imageGenPromptLabel}>{msg.text}</span>
                            <a
                              href={msg.generatedImage}
                              download={`generated-${Date.now()}.png`}
                              className={styles.imageDownloadBtn}
                              title="Download image"
                            >
                              <Download size={14} />
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {/* ── End Image Generation Bubble ──────────────────────── */}

                  {/* Collapsible Silent Thinking Process Block */}
                  {msg.thinking && (
                    <div className={styles.thinkingContainer}>
                      <details className={styles.thinkingDetails} open={isLastMessage && isTyping}>
                        <summary className={styles.thinkingSummary}>
                          <div className={styles.thinkingHeader}>
                            {isLastMessage && isTyping && (!msg.text || msg.text.trim() === '') ? (
                              <div className={styles.thinkingSpinner} />
                            ) : (
                              <Check size={12} style={{ color: '#10b981', marginRight: '6px', flexShrink: 0 }} />
                            )}
                            <span>Thinking Process</span>
                          </div>
                        </summary>
                        <div className={styles.thinkingContent}>
                          {msg.thinking}
                        </div>
                      </details>
                    </div>
                  )}

                  {msg.text && (
                    <div className={styles.botBorderless}>
                      {renderFormattedText(msg.text)}
                    </div>
                  )}

                  {/* Bot Action Buttons row (Copy, Like, Dislike, Retry) */}
                  {msg.text && msg.text.trim() !== '' && !(isLastMessage && isTyping) && (
                    <div className={styles.botActionRow}>
                      <button
                        className={styles.botActionBtn}
                        title="Copy response"
                        onClick={() => {
                          navigator.clipboard.writeText(msg.text);
                          setCopiedMessageId(msg.id);
                          setTimeout(() => setCopiedMessageId(null), 2000);
                        }}
                      >
                        {copiedMessageId === msg.id ? <Check size={13} style={{ color: '#E0785C' }} /> : <Copy size={13} />}
                      </button>
                      <button className={styles.botActionBtn} title="Good response">
                        <ThumbsUp size={13} />
                      </button>
                      <button className={styles.botActionBtn} title="Bad response">
                        <ThumbsDown size={13} />
                      </button>
                      <button
                        className={styles.botActionBtn}
                        title="Regenerate response"
                        onClick={() => onRetryMessage?.(msg.id)}
                      >
                        <RefreshCw size={13} />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Dynamic Document Outline Card */}
              {!isUser && msg.documentId && (
                <div
                  className={styles.docCard}
                  onClick={() => onOpenDocument(msg.documentId!)}
                  title="Open document in right panel"
                >
                  <div className={styles.docCardLeft}>
                    <div className={styles.docCardIcon}>
                      <FileText size={18} />
                    </div>
                    <div className={styles.docCardMeta}>
                      <span className={styles.docCardTitle}>{getDocName(msg.documentId)}</span>
                      <span className={styles.docCardCat}>{getDocCategory(msg.documentId)}</span>
                    </div>
                  </div>
                  <ChevronRight size={16} className={styles.docCardChevron} />
                </div>
              )}

              {/* Custom Generated Document Cards */}
              {!isUser && msg.custom_metadata?.documents && msg.custom_metadata.documents.length > 0 && (
                <div className={styles.customDocsContainer}>
                  {msg.custom_metadata.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className={styles.glassDocCard}
                    >
                      <div className={styles.glassDocCardLeft}>
                        <div className={styles.glassDocCardIcon}>
                          <FileText size={18} />
                        </div>
                        <div className={styles.glassDocCardMeta}>
                          <span className={styles.glassDocCardTitle}>{doc.title}</span>
                          <span className={styles.glassDocCardCat}>{doc.category} ({doc.readTime})</span>
                        </div>
                      </div>
                      <button
                        className={styles.glassDocCardPreviewBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDocument('', doc);
                        }}
                        title="Open document preview"
                      >
                        <span>Open Preview</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className={styles.messageBlock}>
            <div className={styles.typingIndicator}>
              <span className={styles.typingDot}></span>
              <span className={styles.typingDot}></span>
              <span className={styles.typingDot}></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default MessageTimeline;
