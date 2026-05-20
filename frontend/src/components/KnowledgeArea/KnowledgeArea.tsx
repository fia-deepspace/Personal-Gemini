'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Database, 
  ArrowUpDown, 
  Upload,
  ChevronLeft,
  Grid,
  List,
  Trash2,
  X,
  Sparkles,
  RefreshCw,
  FolderPlus,
  Folder
} from 'lucide-react';
import styles from './KnowledgeArea.module.css';
import { FileExplorer, FolderNode, FileNode } from './components/FileExplorer/FileExplorer';
import { FileInspector } from './components/FileInspector/FileInspector';
import { UploadModal } from './components/UploadModal/UploadModal';
import { chatApi } from '../../utils/api';

export const KnowledgeArea: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [navPath, setNavPath] = useState<string[]>(['KnowledgeBase']);
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Dynamic Data States
  const [sessions, setSessions] = useState<any[]>([]);
  const [agents, setAgents] = useState<any[]>([]);
  const [files, setFiles] = useState<FileNode[]>([]);
  const [folders, setFolders] = useState<any[]>([]);
  const [fileCounts, setFileCounts] = useState<Record<string, number>>({});
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Loading & Action States
  const [loading, setLoading] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [activeScopeType, setActiveScopeType] = useState<'CHAT' | 'AGENT' | 'COMMON' | null>(null);
  const [activeScopeId, setActiveScopeId] = useState<string | null>(null);

  // AI Semantic Search States
  const [isAiSearch, setIsAiSearch] = useState(false);
  const [aiSearchResults, setAiSearchResults] = useState<any[]>([]);
  const [isSearchingAi, setIsSearchingAi] = useState(false);

  // Deletion Confirmation states
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);
  const [folderToDelete, setFolderToDelete] = useState<string | null>(null);

  // Folder Creation state
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  const fetchFileCounts = async () => {
    try {
      const res = await chatApi.kb.getFileCounts();
      setFileCounts(res.counts || {});
    } catch (err) {
      console.error('Failed to fetch file counts:', err);
    }
  };

  // Format bytes utility
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 1. Initial Load of User, Sessions & Agents
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [user, sessionsList, agentsList] = await Promise.all([
          chatApi.auth.me().catch(() => null),
          chatApi.sessions.list().catch(() => []),
          chatApi.agents.list().catch(() => [])
        ]);
        setCurrentUser(user);
        setSessions(sessionsList);
        setAgents(agentsList);
        await fetchFileCounts().catch(() => {});
      } catch (err) {
        console.error('Failed to load initial data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 2. Fetch Files for the active scope
  const fetchActiveFiles = async () => {
    if (!activeScopeType || !activeScopeId) {
      setFiles([]);
      setFolders([]);
      return;
    }
    setLoadingFiles(true);
    try {
      const res = await chatApi.kb.listFiles(activeScopeType, activeScopeId);
      const mappedFiles = res.files.map((f: any) => ({
        id: f.id,
        name: f.name,
        size: formatBytes(f.size),
        type: f.mimeType,
        modified: new Date(f.createdAt).toLocaleDateString(),
        content: f.document?.documentText || `Document is currently processing. Status: ${f.uploadJob?.status || 'UNKNOWN'}`,
        status: f.uploadJob?.status || 'UNKNOWN',
        logicalPath: f.logicalPath
      }));
      setFiles(mappedFiles);
      setFolders(res.folders || []);
      fetchFileCounts().catch(() => {});
    } catch (err) {
      console.error('Failed to fetch files:', err);
    } finally {
      setLoadingFiles(false);
    }
  };

  useEffect(() => {
    fetchActiveFiles();
  }, [activeScopeType, activeScopeId]);

  // 3. Polling for Pending Files
  useEffect(() => {
    const hasPendingFiles = files.some(f => f.status === 'PENDING' || f.status === 'PARSING' || f.status === 'EMBEDDING');
    if (!hasPendingFiles) return;

    const interval = setInterval(() => {
      fetchActiveFiles();
    }, 4000);

    return () => clearInterval(interval);
  }, [files, activeScopeType, activeScopeId]);

  // 4. Handle AI Similarity Search
  const handleAiSearch = async () => {
    if (!searchQuery.trim() || !activeScopeType || !activeScopeId) return;
    setIsSearchingAi(true);
    try {
      const res = await chatApi.kb.searchSimilarity(activeScopeType, activeScopeId, searchQuery);
      setAiSearchResults(res.results);
    } catch (err) {
      console.error('AI search failed:', err);
    } finally {
      setIsSearchingAi(false);
    }
  };

  // Reset AI search when query changes or when disabled
  useEffect(() => {
    if (!searchQuery.trim() || !isAiSearch) {
      setAiSearchResults([]);
    }
  }, [searchQuery, isAiSearch]);

  // Central helper to translate navPath breadcrumbs to active logical root directory
  const getLogicalPath = (): string => {
    if (navPath.length <= 1) return '/';
    
    const rootDir = navPath[1]; // 'Chats' | 'Agents' | 'Common'
    if (rootDir === 'Common') {
      const subpath = navPath.slice(2).join('/');
      return `/common${subpath ? '/' + subpath : ''}`;
    }
    
    if (rootDir === 'Agents') {
      if (navPath.length === 2) return '/agents';
      const agentName = navPath[2];
      
      if (navPath.length === 3) {
        return `/agents/${agentName}`;
      }
      
      if (navPath[3] === 'agent_chats') {
        if (navPath.length === 4) return `/agents/${agentName}/agent_chats`;
        const sessionTitle = navPath[4];
        return `/agents/${agentName}/agent_chats/${sessionTitle}`;
      }
      
      const subpath = navPath.slice(3).join('/');
      return `/agents/${agentName}/${subpath}`;
    }
    
    if (rootDir === 'Chats') {
      if (navPath.length === 2) return '/chats';
      const sessionTitle = navPath[2];
      return `/chats/${sessionTitle}`;
    }
    
    return '/';
  };

  const getSubfolders = (): FolderNode[] => {
    const currentPath = getLogicalPath();
    
    // Level 1: Root Explorer
    if (navPath.length === 1) {
      return [
        { name: 'Chats' },
        { name: 'Agents' },
        { name: 'Common' }
      ];
    }
    
    // Level 2: Inside Chats, Agents, or Common Root
    if (navPath.length === 2) {
      if (navPath[1] === 'Chats') {
        return sessions.map(s => {
          const dateStr = s.created_at ? new Date(s.created_at).toLocaleDateString() : '';
          return {
            name: `${s.title || 'Untitled Chat'} (${dateStr})`,
            id: s.id,
            scopeType: 'CHAT'
          };
        });
      }
      
      if (navPath[1] === 'Agents') {
        return agents.map(a => ({
          name: a.name || 'Untitled Agent',
          id: a.id,
          scopeType: 'AGENT'
        }));
      }
      
      if (navPath[1] === 'Common') {
        const rootFolders = folders.filter(f => f.parentPath === '/common' || f.logicalPath === `/common/${f.name}`);
        return rootFolders.map(rf => ({
          name: rf.name,
          id: rf.id,
          scopeType: 'COMMON'
        }));
      }
    }
    
    // Level 3: Inside a Chat, an Agent, or a subfolder of Common
    if (navPath.length === 3) {
      if (navPath[1] === 'Chats') {
        return [];
      }
      
      if (navPath[1] === 'Agents') {
        const agentName = navPath[2];
        const agentId = activeScopeId;
        
        const subList: FolderNode[] = [
          {
            name: 'agent_chats',
            id: `${agentId}-chats`,
            scopeType: 'AGENT'
          }
        ];
        
        const agentFolders = folders.filter(f => f.parentPath === `/agents/${agentName}`);
        agentFolders.forEach(af => {
          subList.push({
            name: af.name,
            id: af.id,
            scopeType: 'AGENT'
          });
        });
        
        return subList;
      }
      
      if (navPath[1] === 'Common') {
        const subFolders = folders.filter(f => f.parentPath === currentPath);
        return subFolders.map(sf => ({
          name: sf.name,
          id: sf.id,
          scopeType: 'COMMON'
        }));
      }
    }
    
    // Level 4: Inside 'agent_chats' or subdirectories of Agents/Common
    if (navPath.length === 4) {
      if (navPath[1] === 'Agents') {
        if (navPath[3] === 'agent_chats') {
          const agentId = activeScopeId;
          // Filter sessions matching agentId
          const agentSessions = sessions.filter(s => s.agent_id === agentId);
          return agentSessions.map(s => {
            const dateStr = s.created_at ? new Date(s.created_at).toLocaleDateString() : '';
            return {
              name: `${s.title || 'Untitled Chat'} (${dateStr})`,
              id: s.id,
              scopeType: 'CHAT'
            };
          });
        } else {
          const subFolders = folders.filter(f => f.parentPath === currentPath);
          return subFolders.map(sf => ({
            name: sf.name,
            id: sf.id,
            scopeType: 'AGENT'
          }));
        }
      }
      
      if (navPath[1] === 'Common') {
        const subFolders = folders.filter(f => f.parentPath === currentPath);
        return subFolders.map(sf => ({
          name: sf.name,
          id: sf.id,
          scopeType: 'COMMON'
        }));
      }
    }
    
    // Level 5+: Subdirectories
    const subFolders = folders.filter(f => f.parentPath === currentPath);
    return subFolders.map(sf => ({
      name: sf.name,
      id: sf.id,
      scopeType: 'COMMON'
    }));
  };

  const getFilteredFiles = (): FileNode[] => {
    const currentPath = getLogicalPath();
    
    if (navPath.length === 1) return [];
    
    if (navPath[1] === 'Chats') {
      if (navPath.length === 3) {
        return files;
      }
      return [];
    }
    
    if (navPath[1] === 'Agents') {
      if (navPath.length === 5 && navPath[3] === 'agent_chats') {
        return files;
      }
      
      if (navPath.length >= 3 && navPath[3] !== 'agent_chats') {
        return files.filter(f => {
          if (!f.logicalPath) return false;
          const idx = f.logicalPath.lastIndexOf('/');
          const fileDir = idx <= 0 ? '/' : f.logicalPath.slice(0, idx);
          return fileDir === currentPath;
        });
      }
      return [];
    }
    
    if (navPath[1] === 'Common') {
      return files.filter(f => {
        if (!f.logicalPath) return false;
        const idx = f.logicalPath.lastIndexOf('/');
        const fileDir = idx <= 0 ? '/' : f.logicalPath.slice(0, idx);
        return fileDir === currentPath;
      });
    }
    
    return [];
  };

  const resolveScopeFromPath = (path: string[]) => {
    if (path.length <= 1) {
      setActiveScopeType(null);
      setActiveScopeId(null);
      return;
    }
    
    const rootDir = path[1];
    if (rootDir === 'Chats') {
      if (path.length === 3) {
        setActiveScopeType('CHAT');
        const match = sessions.find(s => {
          const dateStr = s.created_at ? new Date(s.created_at).toLocaleDateString() : '';
          return `${s.title || 'Untitled Chat'} (${dateStr})` === path[2];
        });
        setActiveScopeId(match ? match.id : null);
      } else {
        setActiveScopeType(null);
        setActiveScopeId(null);
      }
    } else if (rootDir === 'Agents') {
      if (path.length >= 3) {
        const match = agents.find(a => (a.name || 'Untitled Agent') === path[2]);
        const agentId = match ? match.id : null;
        
        if (path.length === 5 && path[3] === 'agent_chats') {
          setActiveScopeType('CHAT');
          const sessionMatch = sessions.find(s => {
            const dateStr = s.created_at ? new Date(s.created_at).toLocaleDateString() : '';
            return `${s.title || 'Untitled Chat'} (${dateStr})` === path[4];
          });
          setActiveScopeId(sessionMatch ? sessionMatch.id : null);
        } else {
          setActiveScopeType('AGENT');
          setActiveScopeId(agentId);
        }
      } else {
        setActiveScopeType(null);
        setActiveScopeId(null);
      }
    } else if (rootDir === 'Common') {
      setActiveScopeType('COMMON');
      setActiveScopeId(currentUser?.id || 'common-user');
    }
  };

  const handleFolderClick = (folder: FolderNode) => {
    setNavPath(prev => {
      const nextPath = [...prev, folder.name];
      
      if (nextPath[1] === 'Chats') {
        if (nextPath.length === 3) {
          setActiveScopeType('CHAT');
          setActiveScopeId(folder.id || null);
        } else {
          setActiveScopeType(null);
          setActiveScopeId(null);
        }
      } else if (nextPath[1] === 'Agents') {
        if (nextPath.length === 3) {
          setActiveScopeType('AGENT');
          setActiveScopeId(folder.id || null);
        } else if (nextPath.length === 5 && nextPath[3] === 'agent_chats') {
          setActiveScopeType('CHAT');
          setActiveScopeId(folder.id || null);
        }
      } else if (nextPath[1] === 'Common') {
        setActiveScopeType('COMMON');
        setActiveScopeId(currentUser?.id || 'common-user');
      } else {
        setActiveScopeType(null);
        setActiveScopeId(null);
      }
      
      return nextPath;
    });
    
    setSelectedFile(null);
  };

  const handleBreadcrumbClick = (index: number) => {
    const newPath = navPath.slice(0, index + 1);
    setNavPath(newPath);
    setSelectedFile(null);
    setIsAiSearch(false);
    resolveScopeFromPath(newPath);
  };

  const handleBackClick = () => {
    if (navPath.length > 1) {
      const newPath = navPath.slice(0, -1);
      setNavPath(newPath);
      setSelectedFile(null);
      setIsAiSearch(false);
      resolveScopeFromPath(newPath);
    }
  };

  const handleUploadSubmit = async (fileName: string, fileSize: string, contentStr: string, rawFile?: File | null) => {
    if (!activeScopeType || !activeScopeId) return;

    try {
      let fileObj: File;
      if (rawFile) {
        // If the user customized/renamed the file name in the modal, create a new File from it with the new name
        fileObj = rawFile.name === fileName ? rawFile : new File([rawFile], fileName, { type: rawFile.type });
      } else {
        const blob = new Blob([contentStr], { type: 'text/plain' });
        fileObj = new File([blob], fileName, { type: 'text/plain' });
      }
      
      const currentPath = getLogicalPath();
      const logicalPath = `${currentPath}/${fileName}`.replace(/\/+/g, '/');

      await chatApi.kb.uploadFile(activeScopeType, activeScopeId, fileObj, logicalPath);
      setIsUploadModalOpen(false);
      fetchActiveFiles();
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Failed to upload file. Please try again.');
    }
  };

  const handleDeleteFile = (fileName: string) => {
    const fileObj = files.find(f => f.name === fileName);
    if (fileObj && fileObj.id) {
      setFileToDelete(fileObj.id);
    }
  };

  const confirmDeleteFile = async (fileId: string) => {
    try {
      await chatApi.kb.deleteFile(fileId);
      setFiles(prev => prev.filter(f => f.id !== fileId));
      if (selectedFile?.id === fileId) {
        setSelectedFile(null);
      }
    } catch (err) {
      console.error('Failed to delete file:', err);
      alert('Failed to delete file. Please try again.');
    }
  };

  // Folder CRUD handlers
  const handleCreateFolder = async (name: string) => {
    if (!activeScopeType || !activeScopeId) return;
    try {
      const logicalParent = getLogicalPath();
      await chatApi.kb.createFolder(activeScopeType, activeScopeId, name, logicalParent);
      await fetchActiveFiles();
    } catch (err: any) {
      console.error('Failed to create folder:', err);
      alert(err.message || 'Failed to create folder.');
    }
  };

  const handleRenameFolder = async (folderId: string, newName: string) => {
    try {
      await chatApi.kb.renameFolder(folderId, newName);
      await fetchActiveFiles();
    } catch (err: any) {
      console.error('Failed to rename folder:', err);
      alert(err.message || 'Failed to rename folder.');
    }
  };

  const handleDeleteFolder = (folderId: string) => {
    setFolderToDelete(folderId);
  };

  const confirmDeleteFolder = async (folderId: string) => {
    try {
      await chatApi.kb.deleteFolder(folderId);
      await fetchActiveFiles();
    } catch (err: any) {
      console.error('Failed to delete folder:', err);
      alert(err.message || 'Failed to delete folder.');
    }
  };

  // Stub file rename
  const handleRenameFile = () => {};

  const filteredSubfolders = getSubfolders().filter(sf => 
    sf.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFiles = getFilteredFiles().filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Map AI similarity search results into virtual file nodes if search is active
  const displayFiles = isAiSearch && searchQuery.trim() ? aiSearchResults.map((r, index) => ({
    id: r.id,
    name: `[Match ${index + 1} - Score ${(r.score * 100).toFixed(0)}%] ${r.payload.logicalPath.split('/').pop()}`,
    size: `${r.payload.tokenCount} tokens`,
    type: 'Search Match Chunk',
    modified: 'Score: ' + r.score.toFixed(4),
    content: `[SECTION: ${r.payload.sectionTitle || 'General'}]\n\n${r.payload.text}`,
    status: 'COMPLETED',
    logicalPath: r.payload.logicalPath
  })) : filteredFiles;

  const currentFolder = {
    name: navPath[navPath.length - 1]
  };

  // Upload button is only visible if the active scope exists and is NOT a locked directory
  const isUploadAllowed = () => {
    if (!activeScopeType || !activeScopeId) return false;
    
    // Check if in agents list root or chats list root
    if (navPath.length === 2 && (navPath[1] === 'Agents' || navPath[1] === 'Chats')) {
      return false;
    }
    
    const path = getLogicalPath();
    const clean = path.toLowerCase();
    if (clean.startsWith('/chats/')) return false;
    const parts = clean.split('/').filter(Boolean);
    if (parts[0] === 'agents' && parts[2] === 'agent_chats') return false;
    
    return true;
  };

  return (
    <div className={styles.knowledgeArea}>
      
      {/* 1. GLASSMORPHIC TOP EXPLORER BAR */}
      <header className={styles.header}>
        <div className={styles.headerTop}>
          {navPath.length > 1 && (
            <button className={styles.circleBackBtn} onClick={handleBackClick} title="Go back one level">
              <ChevronLeft size={16} />
            </button>
          )}
          <h1 className={styles.knowledgeTitle}>KnowledgeBase</h1>
        </div>

        <div className={styles.headerActions}>
          {/* Left path breadcrumbs */}
          <div className={styles.breadcrumbLeft}>
            {navPath.map((nodeName, index) => {
              if (index === 0) return null;
              const isFirstShown = index === 1;
              return (
                <React.Fragment key={index}>
                  {!isFirstShown && <span className={styles.pathSeparator}>/</span>}
                  <button 
                    className={`${styles.breadcrumbNode} ${index === navPath.length - 1 ? styles.activeNode : ''}`}
                    onClick={() => handleBreadcrumbClick(index)}
                  >
                    <span>{nodeName}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>

          {/* Right workspace filters */}
          <div className={styles.breadcrumbRight}>
            <button 
              className={styles.iconBtn} 
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              title={viewMode === 'grid' ? "Switch to list view" : "Switch to grid view"}
              aria-label="Toggle view mode"
            >
              {viewMode === 'grid' ? <List size={15} /> : <Grid size={15} />}
            </button>

            <div className={styles.searchWrapper}>
              <Search size={15} className={styles.searchIcon} />
              <input 
                type="text" 
                placeholder={isAiSearch ? "Semantic search file contents (Enter)..." : "Search folders and files..."} 
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && isAiSearch) {
                    handleAiSearch();
                  }
                }}
                disabled={!activeScopeType && isAiSearch}
                aria-label="Search Knowledge Input"
              />
              {activeScopeType && (
                <button
                  type="button"
                  className={`${styles.aiSearchToggle} ${isAiSearch ? styles.aiSearchToggleActive : ''}`}
                  onClick={() => setIsAiSearch(!isAiSearch)}
                  title="Toggle Semantic AI Search"
                >
                  <Sparkles size={13} />
                </button>
              )}
            </div>

            <button className={styles.iconBtn} title="Sort items" aria-label="Sort items">
              <ArrowUpDown size={15} />
            </button>

            {isUploadAllowed() && (
              <>
                <button 
                  className={styles.uploadBtn} 
                  style={{ marginRight: '8px', background: 'rgba(44, 42, 41, 0.05)', color: 'var(--text-primary)' }}
                  onClick={() => setIsCreatingFolder(true)}
                  title="Create a new subfolder"
                >
                  <FolderPlus size={14} />
                  <span>New Folder</span>
                </button>
                <button 
                  className={styles.uploadBtn} 
                  onClick={() => setIsUploadModalOpen(true)}
                  title="Upload document to current folder"
                >
                  <Upload size={14} />
                  <span>Upload Files</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 3. CORE FILE-SYSTEM CONTENT VIEWPORT */}
      <div className={`${styles.explorerMain} ${!selectedFile ? styles.explorerMainNoInspector : ''}`}>
        {loading || (loadingFiles && files.length === 0) || isSearchingAi ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '16px', color: 'var(--text-secondary)' }}>
            <RefreshCw size={24} className={styles.spinAnimation} style={{ animation: 'spin 1.2s linear infinite' }} />
            <span>Loading database records...</span>
            <style>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        ) : (
          <FileExplorer
            viewMode={viewMode}
            filteredSubfolders={filteredSubfolders}
            filteredFiles={displayFiles}
            selectedFile={selectedFile}
            handleFolderClick={handleFolderClick}
            handleFileClick={setSelectedFile}
            handleRenameFile={handleRenameFile}
            handleDeleteFile={handleDeleteFile}
            onCreateFolder={handleCreateFolder}
            onRenameFolder={handleRenameFolder}
            onDeleteFolder={handleDeleteFolder}
            isCreatingFolder={isCreatingFolder}
            setIsCreatingFolder={setIsCreatingFolder}
          />
        )}

        {selectedFile && (
          <FileInspector
            selectedFile={selectedFile}
            onClose={() => setSelectedFile(null)}
          />
        )}
      </div>

      {/* 4. ATTACH KNOWLEDGE DOCUMENT MODAL OVERLAY */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSubmit={handleUploadSubmit}
        currentFolderName={currentFolder.name}
      />

      {/* DELETE FILE CONFIRMATION MODAL */}
      {fileToDelete && (
        <div className={styles.modalOverlay} onClick={() => setFileToDelete(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <Trash2 size={16} className={styles.modalTitleIcon} style={{ color: '#E0785C' }} />
                <h2 className={styles.modalHeading}>Remove Document</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setFileToDelete(null)}>
                <X size={16} />
              </button>
            </header>

            <div className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <p className={styles.widgetSub} style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Are you sure you want to remove this document from the knowledge base? This will wipe the PostgreSQL records, MinIO object, and Qdrant vector embeddings.
                </p>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setFileToDelete(null)}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={styles.submitBtn}
                  style={{ background: '#E0785C' }}
                  onClick={() => {
                    confirmDeleteFile(fileToDelete);
                    setFileToDelete(null);
                  }}
                >
                  Remove Document
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE FOLDER CONFIRMATION MODAL */}
      {folderToDelete && (
        <div className={styles.modalOverlay} onClick={() => setFolderToDelete(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <Trash2 size={16} className={styles.modalTitleIcon} style={{ color: '#E0785C' }} />
                <h2 className={styles.modalHeading}>Delete Folder</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setFolderToDelete(null)}>
                <X size={16} />
              </button>
            </header>

            <div className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <p className={styles.widgetSub} style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                  Are you sure you want to delete this folder? This will recursively wipe all nested files, subdirectories, database records, and vector embeddings. This action cannot be undone.
                </p>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setFolderToDelete(null)}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={styles.submitBtn}
                  style={{ background: '#E0785C' }}
                  onClick={() => {
                    confirmDeleteFolder(folderToDelete);
                    setFolderToDelete(null);
                  }}
                >
                  Delete Folder
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default KnowledgeArea;
