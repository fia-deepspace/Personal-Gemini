'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useChat } from '../hooks/useChat';
import { useAuth } from '../context/AuthContext';
import { Sidebar } from '../components/Sidebar/Sidebar';
import { ChatArea } from '../components/ChatArea/ChatArea';
import { ProjectsArea } from '../components/ProjectsArea/ProjectsArea';
import { AgentsArea } from '../components/AgentsArea/AgentsArea';
import { KnowledgeArea } from '../components/KnowledgeArea/KnowledgeArea';
import { DocViewer } from '../components/DocViewer/DocViewer';

export default function Home() {
  const [currentView, setCurrentView] = useState<'chat' | 'projects' | 'agents' | 'knowledge'>('chat');
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const savedView = localStorage.getItem('app_currentView');
    if (savedView) {
      setCurrentView(savedView as any);
    }
  }, []);

  const handleViewChange = (view: 'chat' | 'projects' | 'agents' | 'knowledge') => {
    setCurrentView(view);
    localStorage.setItem('app_currentView', view);
    if (typeof window !== 'undefined') {
      if (view === 'agents') {
        localStorage.removeItem('app_selectedAgentId');
      }
      window.dispatchEvent(new CustomEvent('view-reset', { detail: { view } }));
    }
  };

  const {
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
  } = useChat();



  // Retrieve current conversation title & websearch settings
  const currentSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const currentSessionTitle = currentSession ? currentSession.title : 'Discussion';
  const isWebSearchActive = currentSession?.websearch ?? false;

  if (loading || !user) return null;

  return (
    <div className="appContainer">
      {/* Left Collapsible Panel */}
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={selectSession}
        onNewChat={createNewChat}
        onDeleteSession={deleteSession}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        currentView={currentView}
        onViewChange={handleViewChange}
      />
      
      {/* Center Panel (Dynamically toggles between Chat, Projects, Agents, or KnowledgeBase) */}
      {currentView === 'chat' && (
        <ChatArea
          messages={messages}
          isTyping={isTyping}
          onSendMessage={sendMessage}
          onEditMessage={editMessage}
          onRetryMessage={retryMessage}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={toggleSidebar}
          onOpenDocument={openDocument}
          currentSessionTitle={currentSessionTitle}
          isWebSearchActive={isWebSearchActive}
          onToggleWebSearch={(enabled) => {
            if (activeSessionId) {
              setWebSearch(activeSessionId, enabled);
            } else if (currentSession?.id) {
              setWebSearch(currentSession.id, enabled);
            }
          }}
        />
      )}
      {currentView === 'projects' && <ProjectsArea />}
      {currentView === 'agents' && (
        <AgentsArea 
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={toggleSidebar}
          onOpenDocument={openDocument}
        />
      )}
      {currentView === 'knowledge' && <KnowledgeArea />}
      
      {/* Right Slide-In Document Canvas Panel */}
      <DocViewer
        document={activeDocument}
        isOpen={isDocViewerOpen}
        onClose={closeDocument}
      />
    </div>
  );
}
