'use client';

import React, { useState, useEffect } from 'react';
import { MoreVertical } from 'lucide-react';
import styles from './RecentsList.module.css';
import { ChatSession } from '../../../../types/chat';

interface RecentsListProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onDeleteSession?: (id: string) => void;
  isCollapsed: boolean;
  currentView: 'chat' | 'projects' | 'agents' | 'knowledge';
  onViewChange?: (view: 'chat' | 'projects' | 'agents' | 'knowledge') => void;
}

export const RecentsList: React.FC<RecentsListProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  isCollapsed,
  currentView,
  onViewChange
}) => {
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleGlobalClick = () => setActiveDropdownId(null);
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  if (isCollapsed) return null;

  return (
    <div className={styles.recentsSection}>
      <span className={styles.recentsHeader}>Recents</span>
      <div className={styles.sessionsList}>
        {sessions.map((session) => {
          const isActive = currentView === 'chat' && session.id === activeSessionId;
          return (
            <div
              key={session.id}
              className={`${styles.sessionItem} ${isActive ? styles.activeSession : ''}`}
              onClick={() => {
                onSelectSession(session.id);
                onViewChange?.('chat');
              }}
              title={session.title}
            >
              <div className={styles.sessionDetails}>
                <span className={styles.sessionTitle}>{session.title}</span>
              </div>

              {!isCollapsed && (
                <div 
                  className={`${styles.threadActions} ${activeDropdownId === `thread-${session.id}` ? styles.threadActionsActive : ''}`} 
                  onClick={(e) => e.stopPropagation()}
                >
                  <button 
                    className={styles.threadMoreBtn}
                    onClick={() => setActiveDropdownId(activeDropdownId === `thread-${session.id}` ? null : `thread-${session.id}`)}
                    title="Thread options"
                    aria-label="Thread options"
                  >
                    <MoreVertical size={13} />
                  </button>

                  {activeDropdownId === `thread-${session.id}` && (
                    <div className={styles.threadDropdownMenu}>
                      <button 
                        className={styles.threadDropdownBtn} 
                        onClick={() => {
                          onDeleteSession?.(session.id);
                          setActiveDropdownId(null);
                        }}
                      >
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentsList;
