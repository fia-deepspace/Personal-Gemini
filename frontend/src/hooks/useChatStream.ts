'use client';

import { useState, useCallback } from 'react';
import { Attachment } from '../components/ChatArea/components/ChatInput/ChatInput';
import { chatApi } from '../utils/api';

export interface UseChatStreamProps {
  getStreamUrl: (activeId: string) => string;
  onTruncate: (activeId: string, keepCount: number) => Promise<void>;
  onStreamDone?: (activeId: string, fullText: string) => void;
  onDocumentMatch?: (docId: string, docObj?: any) => void;
}

export const useChatStream = ({
  getStreamUrl,
  onTruncate,
  onStreamDone,
  onDocumentMatch
}: UseChatStreamProps) => {
  const [isTyping, setIsTyping] = useState<boolean>(false);

  const sendMessageStream = useCallback(async (
    text: string,
    attachments: Attachment[],
    activeId: string,
    modelId: string | undefined,
    websearch: boolean | undefined,
    setMessages: React.Dispatch<React.SetStateAction<any[]>>,
    botMessageId: string,
    isStandardChat: boolean
  ) => {
    setIsTyping(true);

    const isImageModel = !!modelId && (
      modelId.endsWith('-image') ||
      modelId.includes('-image-') ||
      modelId.startsWith('imagen-') ||
      modelId === 'imagen-4'
    );

    try {
      if (isImageModel) {
        // Image generation path
        const imageData = await chatApi.sessions.generateImage({
          prompt: text,
          model: modelId,
          session_id: activeId
        });
        setMessages(prev => prev.map(msg =>
          msg.id === botMessageId
            ? {
                ...msg,
                imageLoading: false,
                generatedImage: imageData.image_data_url,
                imageMimeType: imageData.mime_type,
                text: imageData.enhanced_prompt || text,
              }
            : msg
        ));
      } else {
        // ── Mock streaming path (no backend) ──────────────────────────
        const { getBotResponse } = await import('../utils/mockBot');
        const botResponse = getBotResponse(text);
        const fullBotText = botResponse.text;

        // Simulate streaming character-by-character
        let cursor = 0;
        const chunkSize = 3;
        while (cursor < fullBotText.length) {
          const chunk = fullBotText.slice(cursor, cursor + chunkSize);
          cursor += chunkSize;
          setMessages(prev => prev.map(msg =>
            msg.id === botMessageId
              ? { ...msg, text: msg.text + chunk }
              : msg
          ));
          await new Promise(r => setTimeout(r, 15));
        }

        // Handle document matching
        if (botResponse.documentId && onDocumentMatch) {
          setMessages(prev => prev.map(msg =>
            msg.id === botMessageId ? { ...msg, documentId: botResponse.documentId } : msg
          ));
          onDocumentMatch(botResponse.documentId);
        }

        if (onStreamDone) {
          onStreamDone(activeId, fullBotText);
        }
      }
    } catch (err: any) {
      console.error("Streaming transaction error:", err);
      const errorMsg = `⚠️ Streaming transaction error: ${err.message}`;
      setMessages(prev => prev.map(msg =>
        msg.id === botMessageId
          ? { ...msg, imageLoading: false, text: errorMsg }
          : msg
      ));
    } finally {
      setIsTyping(false);
    }
  }, [getStreamUrl, onStreamDone, onDocumentMatch]);

  const editMessageStream = useCallback(async (
    messageId: string,
    newText: string,
    activeId: string,
    websearch: boolean | undefined,
    currentMessages: any[],
    setMessages: React.Dispatch<React.SetStateAction<any[]>>,
    isStandardChat: boolean
  ) => {
    if (!newText.trim() || !activeId) return;

    const idx = currentMessages.findIndex(m => m.id === messageId);
    if (idx === -1) return;

    const choppedHistory = currentMessages.slice(0, idx);
    const keepCount = choppedHistory.length;

    // Truncate downstream history in PostgreSQL database first
    try {
      await onTruncate(activeId, keepCount);
    } catch (err) {
      console.error('Failed to truncate session database history:', err);
    }

    // Set user message & placeholder bot response
    const botMessageId = `bot-${Date.now()}`;
    const userMessageId = `msg-${Math.random().toString(36).substr(2, 9)}`;

    const userMessage: any = {
      id: userMessageId,
      sender: 'user',
      text: newText,
      ...(isStandardChat ? { timestamp: new Date() } : { time: 'Just now' })
    };

    const botPlaceholder: any = {
      id: botMessageId,
      sender: 'bot',
      text: '',
      thinking: '',
      ...(isStandardChat ? { timestamp: new Date() } : { time: 'Just now' })
    };

    setMessages([...choppedHistory, userMessage, botPlaceholder]);

    await sendMessageStream(
      newText,
      [],
      activeId,
      undefined,
      websearch,
      setMessages,
      botMessageId,
      isStandardChat
    );
  }, [onTruncate, sendMessageStream]);

  const retryMessageStream = useCallback(async (
    messageId: string,
    activeId: string,
    websearch: boolean | undefined,
    currentMessages: any[],
    setMessages: React.Dispatch<React.SetStateAction<any[]>>,
    isStandardChat: boolean
  ) => {
    if (!activeId) return;

    const idx = currentMessages.findIndex(m => m.id === messageId);
    if (idx === -1) return;

    let targetUserMsgIdx = -1;
    if (currentMessages[idx].sender === 'user') {
      targetUserMsgIdx = idx;
    } else if (idx > 0 && currentMessages[idx - 1].sender === 'user') {
      targetUserMsgIdx = idx - 1;
    }

    if (targetUserMsgIdx === -1) return;

    const userPrompt = currentMessages[targetUserMsgIdx].text;
    const baseHistory = currentMessages.slice(0, targetUserMsgIdx);
    const keepCount = baseHistory.length;

    // Truncate downstream history in database first
    try {
      await onTruncate(activeId, keepCount);
    } catch (err) {
      console.error('Failed to truncate session database history:', err);
    }

    // Set user message & placeholder bot response
    const botMessageId = `bot-${Date.now()}`;
    const userMessageId = currentMessages[targetUserMsgIdx].id || `msg-${Math.random().toString(36).substr(2, 9)}`;

    const userMessage: any = {
      id: userMessageId,
      sender: 'user',
      text: userPrompt,
      ...(isStandardChat ? { timestamp: new Date() } : { time: 'Just now' })
    };

    const botPlaceholder: any = {
      id: botMessageId,
      sender: 'bot',
      text: '',
      thinking: '',
      ...(isStandardChat ? { timestamp: new Date() } : { time: 'Just now' })
    };

    setMessages([...baseHistory, userMessage, botPlaceholder]);

    await sendMessageStream(
      userPrompt,
      [],
      activeId,
      undefined,
      websearch,
      setMessages,
      botMessageId,
      isStandardChat
    );
  }, [onTruncate, sendMessageStream]);

  return {
    isTyping,
    setIsTyping,
    sendMessageStream,
    editMessageStream,
    retryMessageStream
  };
};
