'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Settings, Globe, HelpCircle, Shield, FileText, Cpu, Workflow } from 'lucide-react';
import styles from './SettingsPage.module.css';
import { PromptsPanel } from './PromptsPanel';

interface SettingsPageProps {
  onClose: () => void;
}

export type SettingsTab = 'identity' | 'tooling' | 'workflow' | 'formatting' | 'safety' | 'language' | 'help';

export const SettingsPage: React.FC<SettingsPageProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app_settingsTab');
      const validTabs = ['identity', 'tooling', 'workflow', 'formatting', 'safety', 'language', 'help'];
      if (saved && validTabs.includes(saved)) {
        return saved as SettingsTab;
      }
    }
    return 'identity';
  });

  useEffect(() => {
    localStorage.setItem('app_settingsTab', activeTab);
  }, [activeTab]);

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ReactNode }> = [
    { id: 'identity', label: 'Identity', icon: <Settings size={16} /> },
    { id: 'tooling', label: 'Tooling', icon: <Cpu size={16} /> },
    { id: 'workflow', label: 'Workflow', icon: <Workflow size={16} /> },
    { id: 'formatting', label: 'Formatting', icon: <FileText size={16} /> },
    { id: 'safety', label: 'Safety', icon: <Shield size={16} /> },
    { id: 'language', label: 'Language', icon: <Globe size={16} /> },
    { id: 'help', label: 'Help & Support', icon: <HelpCircle size={16} /> },
  ];

  const getTabTitle = (tabId: SettingsTab): string => {
    const matched = tabs.find(t => t.id === tabId);
    return matched ? matched.label : 'Settings';
  };

  return (
    <div className={styles.container}>
      {/* Sidebar Navigation */}
      <div className={styles.sidebar}>
        <button className={styles.backBtn} onClick={onClose} title="Go Back">
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
        <nav className={styles.menuList}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`${styles.menuItem} ${activeTab === tab.id ? styles.menuItemActive : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content Pane */}
      <div className={styles.mainContent}>
        <div className={styles.headerRow}>
          <h1 className={styles.title}>{getTabTitle(activeTab)}</h1>
        </div>

        {['identity', 'tooling', 'workflow', 'formatting', 'safety'].includes(activeTab) ? (
          <PromptsPanel category={activeTab} />
        ) : activeTab === 'language' ? (
          <div className={styles.section}>
            <p className={styles.sectionText} style={{ marginBottom: '16px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Configure your language preference for system interactions.
            </p>
            <div className={styles.emptyBox}>
              <span className={styles.emptyText}>Language options are managed automatically based on system locale.</span>
            </div>
          </div>
        ) : (
          <div className={styles.section}>
            <p className={styles.sectionText} style={{ marginBottom: '16px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Access platform documentation, user guidelines, and system support.
            </p>
            <div className={styles.emptyBox}>
              <span className={styles.emptyText}>Documentation and platform guidelines coming soon.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
