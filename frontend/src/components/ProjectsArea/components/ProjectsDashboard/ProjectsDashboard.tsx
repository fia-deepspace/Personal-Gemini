'use client';

import React, { useState } from 'react';
import { Search, ArrowUpDown, Plus, Folder, Trash2, Clock, Sparkles, X } from 'lucide-react';
import styles from './ProjectsDashboard.module.css';

interface Project {
  id: string;
  title: string;
  description: string;
  timestamp: string;
}

interface ProjectsDashboardProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onAddProject: (title: string, description: string) => void;
  onDeleteProject: (id: string) => void;
}

export const ProjectsDashboard: React.FC<ProjectsDashboardProps> = ({
  projects,
  onSelectProject,
  onAddProject,
  onDeleteProject
}) => {
  const [activeTab, setActiveTab] = useState<'your' | 'team' | 'shared'>('your');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states for creating new projects
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  // Project Deletion Confirmation state
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddProject(newTitle.trim(), newDescription.trim());
    setNewTitle('');
    setNewDescription('');
    setIsModalOpen(false);
  };

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={styles.projectsArea}>
      {/* 1. HEADER ROW */}
      <header className={styles.header}>
        <h1 className={styles.projectsTitle}>Projects</h1>

        <div className={styles.headerActions}>
          {/* Pill Segment Controls */}
          <div className={styles.segments}>
            <button 
              className={`${styles.segmentTab} ${activeTab === 'your' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('your')}
            >
              Your projects
            </button>
            <button 
              className={`${styles.segmentTab} ${activeTab === 'team' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('team')}
            >
              Team
            </button>
            <button 
              className={`${styles.segmentTab} ${activeTab === 'shared' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('shared')}
            >
              Shared with you
            </button>
          </div>

          {/* Quick Filter Buttons */}
          <div className={styles.actionRow}>
            <div className={styles.searchWrapper}>
              <Search size={15} className={styles.searchIcon} />
              <input 
                type="text" 
                placeholder="Search projects..." 
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search Projects Input"
              />
            </div>

            <button className={styles.iconBtn} title="Sort projects" aria-label="Sort projects">
              <ArrowUpDown size={15} />
            </button>

            <button 
              className={styles.newProjectBtn}
              onClick={() => setIsModalOpen(true)}
              title="Create a new project workspace"
            >
              <Plus size={14} />
              <span>New project</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. DYNAMIC GRID LIST */}
      <div className={styles.gridContainer}>
        {filteredProjects.length > 0 ? (
          <div className={styles.projectsGrid}>
            {filteredProjects.map((project) => (
              <div 
                key={project.id} 
                className={styles.projectCard}
                onClick={() => onSelectProject(project)}
              >
                <div className={styles.cardHeader}>
                  <h3 className={styles.cardTitle}>{project.title}</h3>
                  <button 
                    className={styles.deleteBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      setProjectToDelete(project);
                    }}
                    title="Delete project"
                    aria-label="Delete project"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                
                <p className={styles.cardDescription}>{project.description}</p>
                
                <div className={styles.cardFooter}>
                  <Clock size={12} className={styles.clockIcon} />
                  <span>{project.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <Folder size={44} className={styles.emptyIcon} />
            <h3 className={styles.emptyTitle}>No projects found</h3>
            <p className={styles.emptyText}>Create a fresh project workspace or adjust your active search filters.</p>
          </div>
        )}
      </div>

      {/* 3. NEW PROJECT DIALOG MODAL */}
      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <Sparkles size={16} className={styles.modalTitleIcon} />
                <h2 className={styles.modalHeading}>Create Workspace</h2>
              </div>
              <button 
                className={styles.closeBtn}
                onClick={() => setIsModalOpen(false)}
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </header>

            <form onSubmit={handleSubmit} className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <label htmlFor="projectName" className={styles.label}>Project Name</label>
                <input 
                  id="projectName"
                  type="text" 
                  className={styles.modalInput}
                  placeholder="e.g. Design Tokens Revamp" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="projectDesc" className={styles.label}>Description</label>
                <textarea 
                  id="projectDesc"
                  className={styles.modalTextarea}
                  placeholder="Summarize the core topics and assets for this project workspace..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div className={styles.modalActions}>
                <button 
                  type="button" 
                  className={styles.cancelBtn} 
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.submitBtn}>
                  Create Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* DELETE PROJECT CONFIRMATION MODAL */}
      {projectToDelete && (
        <div className={styles.modalOverlay} onClick={() => setProjectToDelete(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <header className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <Trash2 size={16} className={styles.modalTitleIcon} style={{ color: '#E0785C' }} />
                <h2 className={styles.modalHeading}>Delete Workspace</h2>
              </div>
              <button className={styles.closeBtn} onClick={() => setProjectToDelete(null)}>
                <X size={16} />
              </button>
            </header>

            <div className={styles.modalForm}>
              <div className={styles.fieldGroup}>
                <p className={styles.emptyText} style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', textAlign: 'left', padding: 0 }}>
                  Are you sure you want to delete the project workspace <strong>{projectToDelete.title}</strong>? This action cannot be undone.
                </p>
              </div>

              <div className={styles.modalActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => setProjectToDelete(null)}>
                  Cancel
                </button>
                <button 
                  type="button" 
                  className={styles.submitBtn}
                  style={{ background: '#E0785C' }}
                  onClick={() => {
                    onDeleteProject(projectToDelete.id);
                    setProjectToDelete(null);
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsDashboard;
