'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, Save, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { chatApi } from '../../utils/api';
import styles from './SettingsPage.module.css';

interface PromptSection {
  id: string;
  key: string;
  version: string;
  title: string;
  content: string;
  category: string;
  is_active: boolean;
  created_by?: string;
  created_at: string;
}

interface VersionInfo {
  version: string;
  title: string;
  is_active: boolean;
  created_at: string;
  created_by?: string;
}

interface PromptsPanelProps {
  category: string;
}

export const PromptsPanel: React.FC<PromptsPanelProps> = ({ category }) => {
  const [prompts, setPrompts] = useState<PromptSection[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<PromptSection | null>(null);
  const [editedContent, setEditedContent] = useState('');
  const [versions, setVersions] = useState<VersionInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setSaving] = useState(false);
  const [isLoadingVersions, setIsLoadingVersions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load prompts whenever category changes
  useEffect(() => {
    loadPrompts();
    setSelectedPrompt(null);
  }, [category]);

  // Load versions whenever a prompt is selected for editing
  useEffect(() => {
    if (selectedPrompt) {
      loadVersions(selectedPrompt.key);
      setEditedContent(selectedPrompt.content);
      setError(null);
      setSuccess(null);
    }
  }, [selectedPrompt]);

  const loadPrompts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await chatApi.prompts.list({ category });
      const activeOnly = (data || []).filter((p) => p.is_active);
      setPrompts(activeOnly);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load prompts');
    } finally {
      setIsLoading(false);
    }
  };

  const loadVersions = async (key: string) => {
    try {
      setIsLoadingVersions(true);
      const data = await chatApi.prompts.getVersions(key);
      setVersions(data || []);
    } catch (err) {
      console.error('Failed to load prompt versions:', err);
    } finally {
      setIsLoadingVersions(false);
    }
  };

  const handleSaveNewVersion = async () => {
    if (!selectedPrompt) return;

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const updatedPrompt = await chatApi.prompts.update(selectedPrompt.id, {
        content: editedContent,
      });

      setSuccess('Prompt saved successfully as a new version.');
      setSelectedPrompt(updatedPrompt);
      await loadPrompts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save prompt');
    } finally {
      setSaving(false);
    }
  };

  const handleActivateVersion = async (version: string) => {
    if (!selectedPrompt) return;

    try {
      setError(null);
      setSuccess(null);
      await chatApi.prompts.activateVersion(selectedPrompt.key, version);
      
      await loadVersions(selectedPrompt.key);
      await loadPrompts();
      
      const currentPromptList = await chatApi.prompts.list({ category });
      const newActive = currentPromptList.find(p => p.key === selectedPrompt.key && p.is_active);
      if (newActive) {
        setSelectedPrompt(newActive);
      }
      setSuccess(`Version ${version} activated successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to activate version');
    }
  };

  if (isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <Loader2 size={20} className={styles.spin} />
        <span>Loading prompts...</span>
      </div>
    );
  }

  return (
    <div className={styles.promptsPanelWrapper}>
      {/* List Content */}
      <div className={styles.promptsContent}>
        {prompts.length === 0 ? (
          <div className={styles.emptyBox}>
            <span className={styles.emptyText}>No prompts configured in this category.</span>
          </div>
        ) : (
          <div className={styles.toolsList}>
            {prompts.map((prompt) => (
              <div key={prompt.id} className={styles.toolCard}>
                <div className={styles.toolInfo}>
                  <span className={styles.toolName}>{prompt.title}</span>
                  <span className={styles.toolDesc}>
                    Key: <code>{prompt.key}</code> — Version: {prompt.version}
                  </span>
                </div>
                <button
                  className={styles.editBtn}
                  onClick={() => setSelectedPrompt(prompt)}
                >
                  Edit
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Slide-out Sidebar Drawer for Prompt Editor */}
      {selectedPrompt && (
        <div className={styles.drawer}>
          <div className={styles.drawerHeader}>
            <div className={styles.headerTitleArea}>
              <span className={styles.drawerPromptTitle}>{selectedPrompt.title}</span>
              <span className={styles.drawerPromptMeta}>Key: {selectedPrompt.key}</span>
            </div>
            <div className={styles.headerActions}>
              <button
                className={styles.saveIconBtn}
                onClick={handleSaveNewVersion}
                disabled={isSaving || editedContent === selectedPrompt.content}
                title="Save as New Version"
              >
                {isSaving ? <Loader2 size={16} className={styles.spin} /> : <Save size={16} />}
              </button>
              <button
                className={styles.closeBtn}
                onClick={() => setSelectedPrompt(null)}
                title="Close Panel"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className={styles.drawerContent}>
            {error && (
              <div className={styles.errorBanner}>
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className={styles.successBanner}>
                <CheckCircle2 size={14} />
                <span>{success}</span>
              </div>
            )}

            <div className={styles.textareaWrapper}>
              <textarea
                className={styles.contentTextarea}
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                placeholder="Write prompt instructions here..."
              />
            </div>

            {/* Version History Rollback */}
            {!isLoadingVersions && versions.length > 0 && (
              <div className={styles.versionHistory}>
                <h4 className={styles.versionTitle}>Version History</h4>
                <div className={styles.versionList}>
                  {versions.map((v) => (
                    <div
                      key={v.version}
                      className={`${styles.versionRow} ${v.is_active ? styles.activeVersion : ''}`}
                    >
                      <div className={styles.versionInfo}>
                        <span className={styles.versionTag}>{v.version}</span>
                        <span className={styles.versionDate}>
                          {new Date(v.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {v.is_active ? (
                        <span className={styles.activeBadge}>Active</span>
                      ) : (
                        <button
                          className={styles.activateButton}
                          onClick={() => handleActivateVersion(v.version)}
                        >
                          Activate
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
