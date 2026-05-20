'use client';

import React, { useState, useEffect } from 'react';
import { Folder, FileText, Compass, MoreVertical, Lock } from 'lucide-react';
import styles from './FileExplorer.module.css';

export interface FileNode {
  id?: string;
  name: string;
  size: string;
  type: string;
  modified: string;
  content: string;
  status?: string;
  logicalPath?: string;
}

export interface FolderNode {
  name: string;
  id?: string;
  scopeType?: 'CHAT' | 'AGENT' | 'COMMON';
  subfolders?: FolderNode[];
  files?: FileNode[];
}

interface FileExplorerProps {
  viewMode: 'grid' | 'list';
  filteredSubfolders: FolderNode[];
  filteredFiles: FileNode[];
  selectedFile: FileNode | null;
  handleFolderClick: (folder: FolderNode) => void;
  handleFileClick: (file: FileNode) => void;
  handleRenameFile: (name: string) => void;
  handleDeleteFile: (name: string) => void;
  
  // Folder CRUD props
  onCreateFolder: (name: string) => Promise<void>;
  onRenameFolder: (folderId: string, newName: string) => Promise<void>;
  onDeleteFolder: (folderId: string) => void;
  
  isCreatingFolder: boolean;
  setIsCreatingFolder: (val: boolean) => void;
}

const isPathLocked = (path: string | undefined): boolean => {
  if (!path) return false;
  const clean = path.toLowerCase();
  if (clean.startsWith('/chats/')) return true;
  const parts = clean.split('/').filter(Boolean);
  if (parts[0] === 'agents' && parts[2] === 'agent_chats') return true;
  return false;
};

const isFolderLocked = (folder: FolderNode): boolean => {
  if (folder.name === 'Chats' || folder.name === 'Agents' || folder.name === 'Common' || folder.name === 'agent_chats') {
    return true;
  }
  if (folder.scopeType === 'CHAT') return true;
  return false;
};

export const FileExplorer: React.FC<FileExplorerProps> = ({
  viewMode,
  filteredSubfolders,
  filteredFiles,
  selectedFile,
  handleFolderClick,
  handleFileClick,
  handleRenameFile,
  handleDeleteFile,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  isCreatingFolder,
  setIsCreatingFolder
}) => {
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  
  // Inline editing states
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editFolderName, setEditFolderName] = useState('');
  const [newFolderName, setNewFolderName] = useState('');

  // Auto-cancel folder creation if viewMode or folder changes
  useEffect(() => {
    setIsCreatingFolder(false);
    setEditingFolderId(null);
  }, [viewMode]);

  // Click outside listener to collapse open popovers
  useEffect(() => {
    if (!activeDropdownId) return;

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(`.${styles.itemActions}`) && !target.closest(`.${styles.listActionsCell}`)) {
        setActiveDropdownId(null);
      }
    };

    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [activeDropdownId]);

  // Handle New Folder input keydown
  const handleNewFolderKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const trimmed = newFolderName.trim();
      if (trimmed) {
        await onCreateFolder(trimmed);
      }
      setNewFolderName('');
      setIsCreatingFolder(false);
    } else if (e.key === 'Escape') {
      setNewFolderName('');
      setIsCreatingFolder(false);
    }
  };

  const handleNewFolderBlur = async () => {
    const trimmed = newFolderName.trim();
    if (trimmed) {
      await onCreateFolder(trimmed);
    }
    setNewFolderName('');
    setIsCreatingFolder(false);
  };

  // Handle Rename input keydown
  const handleRenameKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>, folderId: string) => {
    if (e.key === 'Enter') {
      const trimmed = editFolderName.trim();
      if (trimmed) {
        await onRenameFolder(folderId, trimmed);
      }
      setEditingFolderId(null);
    } else if (e.key === 'Escape') {
      setEditingFolderId(null);
    }
  };

  const handleRenameBlur = async (folderId: string) => {
    const trimmed = editFolderName.trim();
    if (trimmed) {
      await onRenameFolder(folderId, trimmed);
    }
    setEditingFolderId(null);
  };

  const triggerRenameMode = (folder: FolderNode) => {
    if (folder.id) {
      setEditingFolderId(folder.id);
      setEditFolderName(folder.name);
      setActiveDropdownId(null);
    }
  };

  return (
    <div className={styles.explorerLeft}>
      {/* A. GRID VIEW MODE */}
      {viewMode === 'grid' && (
        <>
          {/* Subfolders Stack */}
          {(filteredSubfolders.length > 0 || isCreatingFolder) && (
            <div className={styles.sectionBlock}>
              <span className={styles.sectionLabel}>Folders</span>
              <div className={styles.foldersGrid}>
                {/* Virtual Inline Creating Folder card */}
                {isCreatingFolder && (
                  <div className={styles.folderCard} onClick={(e) => e.stopPropagation()}>
                    <div className={styles.folderIconWrapper}>
                      <Folder size={20} className={styles.folderIcon} style={{ color: '#E0785C' }} />
                    </div>
                    <div className={styles.folderDetails}>
                      <input
                        type="text"
                        className={styles.folderInputInline}
                        placeholder="Folder name..."
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        onKeyDown={handleNewFolderKeyDown}
                        onBlur={handleNewFolderBlur}
                        autoFocus
                      />
                    </div>
                  </div>
                )}

                {/* Subfolders List */}
                {filteredSubfolders.map((folder, index) => {
                  const locked = isFolderLocked(folder);
                  const isEditing = editingFolderId === folder.id;

                  return (
                    <div 
                      key={index} 
                      className={`${styles.folderCard} ${locked ? styles.lockedItem : ''}`}
                      onClick={() => !isEditing && handleFolderClick(folder)}
                    >
                      <div className={styles.folderIconWrapper}>
                        <Folder size={20} className={styles.folderIcon} />
                      </div>
                      
                      <div className={styles.folderDetails}>
                        {isEditing ? (
                          <input
                            type="text"
                            className={styles.folderInputInline}
                            value={editFolderName}
                            onChange={(e) => setEditFolderName(e.target.value)}
                            onKeyDown={(e) => handleRenameKeyDown(e, folder.id!)}
                            onBlur={() => handleRenameBlur(folder.id!)}
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                          />
                        ) : (
                          <>
                            <span className={styles.folderName}>{folder.name}</span>
                            <span className={styles.folderItemsCount}>
                              {locked ? 'Locked Folder' : `${((folder.subfolders?.length || 0) + (folder.files?.length || 0))} items`}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Lock indicator or action menu */}
                      {locked ? (
                        <div className={styles.lockedBadge} title="Read-only directory">
                          <Lock size={12} />
                        </div>
                      ) : (
                        !isEditing && (
                          <div className={styles.itemActions} onClick={(e) => e.stopPropagation()}>
                            <button 
                              className={styles.miniMoreBtn}
                              onClick={() => setActiveDropdownId(activeDropdownId === `folder-${folder.name}` ? null : `folder-${folder.name}`)}
                              title="More options"
                              aria-label="More options"
                            >
                              <MoreVertical size={13} />
                            </button>

                            {activeDropdownId === `folder-${folder.name}` && (
                              <div className={styles.dropdownMenu}>
                                <button className={styles.dropdownBtn} onClick={() => triggerRenameMode(folder)}>
                                  <span>Rename</span>
                                </button>
                                <button className={`${styles.dropdownBtn} ${styles.dangerBtn}`} onClick={() => onDeleteFolder(folder.id!)}>
                                  <span>Delete</span>
                                </button>
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Files List Stack */}
          {filteredFiles.length > 0 && (
            <div className={styles.sectionBlock} style={{ marginTop: '24px' }}>
              <span className={styles.sectionLabel}>Files</span>
              <div className={styles.filesList}>
                {filteredFiles.map((file, index) => {
                  const locked = isPathLocked(file.logicalPath);

                  return (
                    <div 
                      key={index} 
                      className={`${styles.fileRow} ${selectedFile?.name === file.name ? styles.selectedFileRow : ''} ${locked ? styles.lockedItem : ''}`}
                      onClick={() => handleFileClick(file)}
                    >
                      <div className={styles.fileRowLeft}>
                        <FileText size={16} className={styles.fileIcon} />
                        <div className={styles.fileMeta}>
                          <span className={styles.fileName}>{file.name}</span>
                          <span className={styles.fileTimestamp}>Modified {file.modified}</span>
                        </div>
                      </div>
                      
                      <div className={styles.fileRowRight}>
                        <span className={styles.fileSizeLabel}>{file.size}</span>
                        <span className={styles.fileTypeBadge}>{file.type}</span>

                        {locked && (
                          <div className={styles.lockedBadge} title="Read-only file" style={{ marginLeft: '6px' }}>
                            <Lock size={12} />
                          </div>
                        )}

                        {/* Dropdown Options trigger */}
                        <div className={styles.itemActions} onClick={(e) => e.stopPropagation()}>
                          <button 
                            className={styles.miniMoreBtn} 
                            onClick={() => setActiveDropdownId(activeDropdownId === `file-${file.name}` ? null : `file-${file.name}`)}
                            title="More options"
                            aria-label="More options"
                          >
                            <MoreVertical size={13} />
                          </button>

                          {activeDropdownId === `file-${file.name}` && (
                            <div className={styles.dropdownMenu}>
                              <button className={styles.dropdownBtn} onClick={() => {
                                handleFileClick(file);
                                setActiveDropdownId(null);
                              }}>
                                <span>Preview</span>
                              </button>
                              {!locked && (
                                <>
                                  <button className={styles.dropdownBtn} onClick={() => handleRenameFile(file.name)}>
                                    <span>Rename</span>
                                  </button>
                                  <button className={`${styles.dropdownBtn} ${styles.dangerBtn}`} onClick={() => handleDeleteFile(file.name)}>
                                    <span>Delete</span>
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* B. LIST VIEW MODE */}
      {viewMode === 'list' && (filteredSubfolders.length > 0 || filteredFiles.length > 0 || isCreatingFolder) && (
        <div className={styles.unifiedListContainer}>
          <div className={styles.listHeaderRow}>
            <span className={styles.listHeaderCell} style={{ flex: 2 }}>Name</span>
            <span className={styles.listHeaderCell} style={{ flex: 1 }}>Size</span>
            <span className={styles.listHeaderCell} style={{ flex: 1 }}>Type</span>
            <span className={styles.listHeaderCell} style={{ flex: 1 }}>Modified</span>
            <span className={styles.listHeaderCell} style={{ width: '40px', flex: 'none' }}></span>
          </div>
          
          <div className={styles.listRowsContainer}>
            {/* Virtual Creation row in list view */}
            {isCreatingFolder && (
              <div className={styles.unifiedListRow} onClick={(e) => e.stopPropagation()}>
                <div className={styles.unifiedRowNameCell} style={{ flex: 2 }}>
                  <Folder size={16} className={styles.listFolderIcon} style={{ color: '#E0785C' }} />
                  <input
                    type="text"
                    className={styles.folderInputInline}
                    placeholder="Folder name..."
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    onKeyDown={handleNewFolderKeyDown}
                    onBlur={handleNewFolderBlur}
                    autoFocus
                  />
                </div>
                <span className={styles.listValueCell} style={{ flex: 1 }}>—</span>
                <span className={styles.listValueCell} style={{ flex: 1 }}>Directory Folder</span>
                <span className={styles.listValueCell} style={{ flex: 1 }}>—</span>
                <span className={styles.listValueCell} style={{ width: '40px', flex: 'none' }}></span>
              </div>
            )}

            {/* 1. Folders in List View */}
            {filteredSubfolders.map((folder, index) => {
              const locked = isFolderLocked(folder);
              const isEditing = editingFolderId === folder.id;

              return (
                <div 
                  key={`folder-${index}`} 
                  className={`${styles.unifiedListRow} ${locked ? styles.lockedItem : ''}`}
                  onClick={() => !isEditing && handleFolderClick(folder)}
                >
                  <div className={styles.unifiedRowNameCell} style={{ flex: 2 }}>
                    <Folder size={16} className={styles.listFolderIcon} />
                    
                    {isEditing ? (
                      <input
                        type="text"
                        className={styles.folderInputInline}
                        value={editFolderName}
                        onChange={(e) => setEditFolderName(e.target.value)}
                        onKeyDown={(e) => handleRenameKeyDown(e, folder.id!)}
                        onBlur={() => handleRenameBlur(folder.id!)}
                        onClick={(e) => e.stopPropagation()}
                        autoFocus
                      />
                    ) : (
                      <span className={styles.listNameText}>{folder.name}</span>
                    )}
                  </div>
                  <span className={styles.listValueCell} style={{ flex: 1 }}>—</span>
                  <span className={styles.listValueCell} style={{ flex: 1 }}>Directory Folder</span>
                  <span className={styles.listValueCell} style={{ flex: 1 }}>—</span>
                  
                  <div className={styles.listActionsCell} onClick={(e) => e.stopPropagation()}>
                    {locked ? (
                      <div className={styles.lockedBadge} title="Read-only directory" style={{ marginRight: '6px' }}>
                        <Lock size={12} />
                      </div>
                    ) : (
                      !isEditing && (
                        <>
                          <button 
                            className={styles.miniMoreBtn}
                            onClick={() => setActiveDropdownId(activeDropdownId === `folder-${folder.name}` ? null : `folder-${folder.name}`)}
                            title="More options"
                          >
                            <MoreVertical size={13} />
                          </button>
                          {activeDropdownId === `folder-${folder.name}` && (
                            <div className={styles.dropdownMenu}>
                              <button className={styles.dropdownBtn} onClick={() => triggerRenameMode(folder)}>
                                <span>Rename</span>
                              </button>
                              <button className={`${styles.dropdownBtn} ${styles.dangerBtn}`} onClick={() => onDeleteFolder(folder.id!)}>
                                <span>Delete</span>
                              </button>
                            </div>
                          )}
                        </>
                      )
                    )}
                  </div>
                </div>
              );
            })}

            {/* 2. Files in List View */}
            {filteredFiles.map((file, index) => {
              const locked = isPathLocked(file.logicalPath);

              return (
                <div 
                  key={`file-${index}`} 
                  className={`${styles.unifiedListRow} ${selectedFile?.name === file.name ? styles.selectedUnifiedRow : ''} ${locked ? styles.lockedItem : ''}`}
                  onClick={() => handleFileClick(file)}
                >
                  <div className={styles.unifiedRowNameCell} style={{ flex: 2 }}>
                    <FileText size={16} className={styles.listFileIcon} />
                    <span className={styles.listNameText}>{file.name}</span>
                  </div>
                  <span className={styles.listValueCell} style={{ flex: 1 }}>{file.size}</span>
                  <span className={styles.listValueCell} style={{ flex: 1 }}>{file.type}</span>
                  <span className={styles.listValueCell} style={{ flex: 1 }}>{file.modified}</span>
                  
                  <div className={styles.listActionsCell} onClick={(e) => e.stopPropagation()}>
                    {locked && (
                      <div className={styles.lockedBadge} title="Read-only file" style={{ marginRight: '6px' }}>
                        <Lock size={12} />
                      </div>
                    )}

                    <button 
                      className={styles.miniMoreBtn}
                      onClick={() => setActiveDropdownId(activeDropdownId === `file-${file.name}` ? null : `file-${file.name}`)}
                      title="More options"
                    >
                      <MoreVertical size={13} />
                    </button>
                    {activeDropdownId === `file-${file.name}` && (
                      <div className={styles.dropdownMenu}>
                        <button className={styles.dropdownBtn} onClick={() => {
                          handleFileClick(file);
                          setActiveDropdownId(null);
                        }}>
                          <span>Preview</span>
                        </button>
                        {!locked && (
                          <>
                            <button className={styles.dropdownBtn} onClick={() => handleRenameFile(file.name)}>
                              <span>Rename</span>
                            </button>
                            <button className={`${styles.dropdownBtn} ${styles.dangerBtn}`} onClick={() => handleDeleteFile(file.name)}>
                              <span>Delete</span>
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty Explorer state */}
      {filteredSubfolders.length === 0 && filteredFiles.length === 0 && !isCreatingFolder && (
        <div className={styles.emptyExplorerState}>
          <Compass size={40} className={styles.emptyCompass} />
          <h3 className={styles.emptyHeading}>Directory Empty</h3>
          <p className={styles.emptySubText}>There are no folders or files matching your active search query.</p>
        </div>
      )}
    </div>
  );
};

export default FileExplorer;
