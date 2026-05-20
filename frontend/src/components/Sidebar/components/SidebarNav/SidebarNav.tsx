'use client';

import React from 'react';
import { Plus, Folder, Cpu, Database } from 'lucide-react';
import styles from './SidebarNav.module.css';
import { ChatSession } from '../../../../types/chat';

interface SidebarNavProps {
  sessions: ChatSession[];
  currentView: 'chat' | 'projects' | 'agents' | 'knowledge';
  onNewChat: () => void;
  onViewChange?: (view: 'chat' | 'projects' | 'agents' | 'knowledge') => void;
  isCollapsed: boolean;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  sessions,
  currentView,
  onNewChat,
  onViewChange,
  isCollapsed
}) => {
  return (
    <div className={styles.topActions}>
      <button 
        className={`${styles.navItem} ${currentView === 'chat' && sessions.length === 0 ? styles.activeNavItem : ''}`} 
        onClick={() => {
          onNewChat();
          onViewChange?.('chat');
        }}
        title="Start a new chat"
        aria-label="New Chat"
      >
        <Plus size={15} className={styles.navIcon} />
        {!isCollapsed && <span className={styles.navText}>New chat</span>}
      </button>

      <button 
        className={`${styles.navItem} ${currentView === 'projects' ? styles.activeNavItem : ''}`}
        onClick={() => onViewChange?.('projects')}
        aria-label="Projects"
      >
        <Folder size={15} className={styles.navIcon} />
        {!isCollapsed && <span className={styles.navText}>Projects</span>}
      </button>

      <button 
        className={`${styles.navItem} ${currentView === 'agents' ? styles.activeNavItem : ''}`}
        onClick={() => onViewChange?.('agents')}
        aria-label="Agents"
      >
        <Cpu size={15} className={styles.navIcon} />
        {!isCollapsed && <span className={styles.navText}>Agents</span>}
      </button>

      <button 
        className={`${styles.navItem} ${currentView === 'knowledge' ? styles.activeNavItem : ''}`}
        onClick={() => onViewChange?.('knowledge')}
        aria-label="KnowledgeBase"
      >
        <Database size={15} className={styles.navIcon} />
        {!isCollapsed && <span className={styles.navText}>KnowledgeBase</span>}
      </button>
    </div>
  );
};

export default SidebarNav;
