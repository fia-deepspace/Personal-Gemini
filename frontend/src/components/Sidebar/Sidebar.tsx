'use client';

import React from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import styles from './Sidebar.module.css';
import { ChatSession } from '../../types/chat';
import { SidebarNav } from './components/SidebarNav/SidebarNav';
import { RecentsList } from './components/RecentsList/RecentsList';
import { ProfileSection } from './components/ProfileSection/ProfileSection';

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession?: (id: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  currentView?: 'chat' | 'projects' | 'agents' | 'knowledge';
  onViewChange?: (view: 'chat' | 'projects' | 'agents' | 'knowledge') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  isCollapsed,
  onToggleCollapse,
  currentView = 'chat',
  onViewChange
}) => {
  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
      {/* Top Header Row with only Collapse Button aligned to the right */}
      <div className={styles.topHeader}>
        {!isCollapsed ? (
          <button 
            className={styles.topCollapseBtn} 
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose size={18} />
          </button>
        ) : (
          <button 
            className={styles.collapsedToggleBtn} 
            onClick={onToggleCollapse}
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen size={18} />
          </button>
        )}
      </div>

      {/* Navigation Items (New Chat stacked inline with Projects, Agents, etc.) */}
      <SidebarNav
        sessions={sessions}
        currentView={currentView}
        onNewChat={onNewChat}
        onViewChange={onViewChange}
        isCollapsed={isCollapsed}
      />

      {/* Recents Section */}
      <RecentsList
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={onSelectSession}
        onDeleteSession={onDeleteSession}
        isCollapsed={isCollapsed}
        currentView={currentView}
        onViewChange={onViewChange}
      />

      {/* Footer Profile Section with Floating Popover */}
      <ProfileSection
        isCollapsed={isCollapsed}
        onToggleCollapse={onToggleCollapse}
      />
    </aside>
  );
};

export default Sidebar;
