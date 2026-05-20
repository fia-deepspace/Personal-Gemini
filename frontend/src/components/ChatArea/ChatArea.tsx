'use client';

import React, { useState } from 'react';
import styles from './ChatArea.module.css';
import { Message } from '../../types/chat';
import { WelcomeScreen } from './components/WelcomeScreen/WelcomeScreen';
import { MessageTimeline } from './components/MessageTimeline/MessageTimeline';
import { ChatInput, Attachment } from './components/ChatInput/ChatInput';

interface ChatAreaProps {
  messages: Message[];
  isTyping: boolean;
  onSendMessage: (text: string, attachments?: Attachment[], historyOverride?: Message[], modelId?: string) => void;
  onEditMessage?: (messageId: string, newText: string) => void;
  onRetryMessage?: (messageId: string) => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenDocument: (docId: string) => void;
  currentSessionTitle: string;
  isWebSearchActive: boolean;
  onToggleWebSearch: (enabled: boolean) => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  messages,
  isTyping,
  onSendMessage,
  onEditMessage,
  onRetryMessage,
  isSidebarCollapsed,
  onToggleSidebar,
  onOpenDocument,
  currentSessionTitle,
  isWebSearchActive,
  onToggleWebSearch
}) => {
  const [input, setInput] = useState('');
  const hasMessages = messages.length > 0;

  const handleSendMessage = (text: string, attachments: Attachment[], modelId?: string) => {
    onSendMessage(text, attachments, undefined, modelId);
  };

  return (
    <main className={styles.chatArea}>

      {/* DUAL-STATE CANVAS LAYER */}
      {!hasMessages ? (
        /* 1. NEW CHAT LANDING WINDOW (CENTERED STATE) */
        <WelcomeScreen onTagSelect={setInput}>
          <ChatInput
            value={input}
            onChange={setInput}
            onSend={handleSendMessage}
            variant="landing"
            isWebSearchActive={isWebSearchActive}
            onToggleWebSearch={onToggleWebSearch}
          />
        </WelcomeScreen>
      ) : (
        /* 2. ACTIVE DISCUSSION TIMELINE WINDOW */
        <>
          <MessageTimeline
            messages={messages}
            isTyping={isTyping}
            onEditMessage={onEditMessage}
            onRetryMessage={onRetryMessage}
            onOpenDocument={onOpenDocument}
          />

          {/* Sticky Pinned Timeline Input controls at bottom */}
          <div className={styles.timelineInputArea}>
            <ChatInput
              value={input}
              onChange={setInput}
              onSend={handleSendMessage}
              variant="timeline"
              isWebSearchActive={isWebSearchActive}
              onToggleWebSearch={onToggleWebSearch}
            />
          </div>
        </>
      )}
    </main>
  );
};

export default ChatArea;
