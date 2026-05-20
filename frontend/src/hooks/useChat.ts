'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Message, Document, ChatSession } from '../types/chat';
import { documentsDatabase } from '../utils/documents';
import { Attachment } from '../components/ChatArea/components/ChatInput/ChatInput';
import { useChatStream } from './useChatStream';
import { chatApi } from '../utils/api';
import { getStreamUrl } from '../utils/helpers';

export const useChat = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [sessionMessages, setSessionMessages] = useState<Record<string, Message[]>>({});
  
  const [activeDocument, setActiveDocument] = useState<Document | null>(null);
  const [isDocViewerOpen, setIsDocViewerOpen] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  const handleDocumentMatch = useCallback((docId: string) => {
    const doc = documentsDatabase[docId];
    if (doc) {
      setActiveDocument(doc);
      setIsDocViewerOpen(true);
    }
  }, []);

  const {
    isTyping,
    sendMessageStream,
    editMessageStream,
    retryMessageStream
  } = useChatStream({
    getStreamUrl: (activeId) => getStreamUrl(`/sessions/${activeId}/chat_stream`),
    onTruncate: async (activeId, keepCount) => {
      await chatApi.sessions.truncate(activeId, keepCount);
    },
    onStreamDone: () => {
      fetchSessions();
    },
    onDocumentMatch: handleDocumentMatch
  });

  const messages = sessionMessages[activeSessionId] || [];
  const activeSessionIdRef = useRef(activeSessionId);
  
  useEffect(() => {
    activeSessionIdRef.current = activeSessionId;
  }, [activeSessionId]);

  // 1. Fetch all previous sessions for the logged-in user
  const fetchSessions = useCallback(async () => {
    try {
      const data = await chatApi.sessions.list();
      setSessions(data);
      if (data.length > 0 && !activeSessionIdRef.current) {
        const firstSessionId = data[0].id;
        setActiveSessionId(firstSessionId);
        fetchMessages(firstSessionId);
      } else if (data.length === 0) {
        // Auto create a blank canvas if none exists
        createNewChat();
      }
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
    }
  }, []);

  // 2. Fetch full message history for a given session
  const fetchMessages = useCallback(async (sessionId: string) => {
    if (!sessionId) return;
    try {
      const data = await chatApi.sessions.getHistory(sessionId);
      // Parse ISO string timestamps back into Date objects
      const parsedMessages = data.map((msg: any) => ({
        ...msg,
        timestamp: new Date() // Fallback to current date or parse timestamp
      }));
      
      setSessionMessages(prev => ({
        ...prev,
        [sessionId]: parsedMessages
      }));


    } catch (err) {
      console.error('Failed to fetch session history:', err);
    }
  }, []);

  // Sync on startup
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Toggle left sidebar
  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed(prev => !prev);
  }, []);

  // Open Document in Right Panel
  const openDocument = useCallback((docId: string, docObj?: Document) => {
    if (docObj) {
      setActiveDocument(docObj);
      setIsDocViewerOpen(true);
      return;
    }
    const doc = documentsDatabase[docId];
    if (doc) {
      setActiveDocument(doc);
      setIsDocViewerOpen(true);
    }
  }, []);

  // Close Right Panel
  const closeDocument = useCallback(() => {
    setIsDocViewerOpen(false);
  }, []);

  // Select Chat Session
  const selectSession = useCallback((id: string) => {
    setActiveSessionId(id);
    setIsDocViewerOpen(false);
    fetchMessages(id);
  }, [fetchMessages]);

  // Create a brand new local chat session
  const createNewChat = useCallback(() => {
    const newSessionId = `session-${Date.now()}`;
    const newSession: ChatSession = {
      id: newSessionId,
      title: 'New Discussion',
      lastMessage: 'Chat started just now...',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      websearch: true
    };

    setSessions(prev => [newSession, ...prev]);
    setSessionMessages(prev => ({
      ...prev,
      [newSessionId]: [] // Welcome screen trigger
    }));
    setActiveSessionId(newSessionId);
    setIsDocViewerOpen(false);
  }, []);

  // Send message implementation with bidirectional WebSocket streaming and live thinking
  const sendMessage = useCallback((
    text: string, 
    attachmentsOrHistory?: Attachment[] | Message[], 
    historyOverride?: Message[],
    modelId?: string
  ) => {
    if (!text.trim()) return;

    let actualAttachments: Attachment[] = [];
    let actualHistory: Message[] | undefined = historyOverride;

    if (attachmentsOrHistory && attachmentsOrHistory.length > 0) {
      if ('sender' in attachmentsOrHistory[0]) {
        actualHistory = attachmentsOrHistory as Message[];
      } else {
        actualAttachments = attachmentsOrHistory as Attachment[];
      }
    }

    const currentSessionId = activeSessionIdRef.current;
    const userMessageId = `msg-${Date.now()}`;
    
    let userText = text;
    if (actualAttachments.length > 0) {
      const attachmentNames = actualAttachments.map(a => `📎 ${a.name} (${a.size})`).join(', ');
      userText = `${userText}\n\n*Sent with attachments: ${attachmentNames}*`;
    }

    const userMessage: Message = {
      id: userMessageId,
      sender: 'user',
      text: userText,
      timestamp: new Date(),
      attachments: actualAttachments
    };

    // Detect image-generation family at call site — supports gemini-*-image-* and imagen-*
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

    // 1. Instantly render user prompt and empty bot stream placeholder in UI
    setSessionMessages(prev => {
      const baseHistory = actualHistory !== undefined ? actualHistory : (prev[currentSessionId] || []);
      return {
        ...prev,
        [currentSessionId]: [...baseHistory, userMessage, botPlaceholder]
      };
    });

    // Update list preview immediately
    setSessions(prev =>
      prev.map(s =>
        s.id === currentSessionId
          ? {
              ...s,
              title: s.title === 'New Discussion'
                ? (text.length > 24 ? text.substring(0, 24) + '...' : text)
                : s.title,
              lastMessage: text.length > 30 ? text.substring(0, 30) + '...' : text
            }
          : s
      )
    );

    const setMessagesWrapper: React.Dispatch<React.SetStateAction<any[]>> = (update) => {
      setSessionMessages(prev => {
        const currentList = prev[currentSessionId] || [];
        const nextList = typeof update === 'function' ? update(currentList) : update;
        return {
          ...prev,
          [currentSessionId]: nextList
        };
      });
    };

    // Delegate execution to the custom hook
    sendMessageStream(
      text,
      actualAttachments,
      currentSessionId,
      modelId,
      true, // Standard chat websearch is true by default
      setMessagesWrapper,
      botMessageId,
      true
    );
  }, [fetchSessions, sendMessageStream]);


  // Delete Chat Session
  const deleteSession = useCallback(async (idToDelete: string) => {
    try {
      await chatApi.sessions.delete(idToDelete);
      setSessions(prev => {
        const filtered = prev.filter(s => s.id !== idToDelete);
        if (idToDelete === activeSessionIdRef.current) {
          if (filtered.length > 0) {
            const firstId = filtered[0].id;
            setActiveSessionId(firstId);
            fetchMessages(firstId);
          } else {
            createNewChat();
          }
        }
        return filtered;
      });

      setSessionMessages(prev => {
        const updated = { ...prev };
        delete updated[idToDelete];
        return updated;
      });
    } catch (err) {
      console.error('Failed to delete session:', err);
    }
  }, [createNewChat, fetchMessages]);

  // Edit Chat Message and branch
  const editMessage = useCallback(async (messageId: string, newText: string) => {
    const currentSessionId = activeSessionIdRef.current;
    const currentList = sessionMessages[currentSessionId] || [];

    const setMessagesWrapper: React.Dispatch<React.SetStateAction<any[]>> = (update) => {
      setSessionMessages(prev => {
        const currentList = prev[currentSessionId] || [];
        const nextList = typeof update === 'function' ? update(currentList) : update;
        return {
          ...prev,
          [currentSessionId]: nextList
        };
      });
    };

    await editMessageStream(
      messageId,
      newText,
      currentSessionId,
      true,
      currentList,
      setMessagesWrapper,
      true
    );
  }, [sessionMessages, editMessageStream]);

  // Retry last turn (handles user message retry or bot response regenerate)
  const retryMessage = useCallback(async (messageId: string) => {
    const currentSessionId = activeSessionIdRef.current;
    const currentList = sessionMessages[currentSessionId] || [];

    const setMessagesWrapper: React.Dispatch<React.SetStateAction<any[]>> = (update) => {
      setSessionMessages(prev => {
        const currentList = prev[currentSessionId] || [];
        const nextList = typeof update === 'function' ? update(currentList) : update;
        return {
          ...prev,
          [currentSessionId]: nextList
        };
      });
    };

    await retryMessageStream(
      messageId,
      currentSessionId,
      true,
      currentList,
      setMessagesWrapper,
      true
    );
  }, [sessionMessages, retryMessageStream]);

  // Toggle persistent Web Search status for a session
  const setWebSearch = useCallback(async (sessionId: string, enabled: boolean) => {
    // Optimistically update the session state in local UI sessions list
    setSessions(prev =>
      prev.map(s => (s.id === sessionId ? { ...s, websearch: enabled } : s))
    );

    try {
      await chatApi.sessions.updateState(sessionId, { websearch: enabled });
    } catch (err) {
      console.error('Network error updating websearch status:', err);
    }
  }, []);

  return {
    sessions,
    activeSessionId,
    messages,
    activeDocument,
    isDocViewerOpen,
    isSidebarCollapsed,
    isTyping,
    sendMessage,
    selectSession,
    createNewChat,
    deleteSession,
    editMessage,
    retryMessage,
    openDocument,
    closeDocument,
    toggleSidebar,
    setWebSearch
  };
};
