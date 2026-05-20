'use client';

import React, { useState } from 'react';
import styles from './ProjectsArea.module.css';
import { ProjectsDashboard } from './components/ProjectsDashboard/ProjectsDashboard';
import { ProjectDetail } from './components/ProjectDetail/ProjectDetail';

interface Project {
  id: string;
  title: string;
  description: string;
  timestamp: string;
}

const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    title: 'Test Project 2',
    description: 'This is test project 2',
    timestamp: '1 second ago'
  },
  {
    id: 'proj-2',
    title: 'Test Project',
    description: 'This is a test project',
    timestamp: '20 seconds ago'
  },
  {
    id: 'proj-3',
    title: 'IDE Web Hub',
    description: 'Premium cream-white design system with advanced HSL custom tokens.',
    timestamp: '2 hours ago'
  },
  {
    id: 'proj-4',
    title: 'fia-deepspace Engine Integration',
    description: 'TypeScript core for workspace automation and document rendering modules.',
    timestamp: 'Yesterday'
  }
];

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

interface ProjectThread {
  id: string;
  title: string;
  time: string;
  messages: ChatMessage[];
}

const INITIAL_PROJECT_THREADS: ProjectThread[] = [
  {
    id: 'thread-1',
    title: 'Refactoring CSS modules custom classes',
    time: '2 hours ago',
    messages: [
      { sender: 'user', text: 'Can we check why HSL variables are not overriding in local CSS modules?', time: '2 hours ago' },
      { sender: 'bot', text: 'Local CSS modules hash classnames at compile time. To override with global HSL variables, make sure you reference the variables without nesting or use standard CSS variables declared in :root inside global.css.', time: '2 hours ago' },
      { sender: 'user', text: 'Perfect, using standard variables in :root fixed the layout color theme!', time: '1 hour ago' }
    ]
  },
  {
    id: 'thread-2',
    title: 'Prisma multi-tenant schema rules',
    time: 'Yesterday',
    messages: [
      { sender: 'user', text: 'How should we isolate databases for multi-tenant users?', time: 'Yesterday' },
      { sender: 'bot', text: 'We recommend implementing a tenantId field on core tables and adding automated middleware in Prisma to append dynamic where filters on every query. Alternatively, you can spin up dynamic connection strings per client container.', time: 'Yesterday' }
    ]
  },
  {
    id: 'thread-3',
    title: 'Accessibility spacing checkpoints',
    time: '3 days ago',
    messages: [
      { sender: 'user', text: 'Do our sidebar compact fonts meet accessibility requirements?', time: '3 days ago' },
      { sender: 'bot', text: 'A font-size of 11px (0.70rem) is readable under high-contrast serif/sans layouts but fails standard AA requirements of 12px for body elements. Since this is an expert control dashboard, it is acceptable if contrast ratios stay above 4.5:1.', time: '3 days ago' }
    ]
  }
];

interface ReferenceFile {
  id: string;
  name: string;
  size: string;
}

export const ProjectsArea: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Loaded list states for dynamic renaming and deleting
  const [threads, setThreads] = useState<ProjectThread[]>(INITIAL_PROJECT_THREADS);
  const [attachedFiles, setAttachedFiles] = useState<ReferenceFile[]>([
    { id: 'file-1', name: 'schema.prisma', size: '1.2 KB' },
    { id: 'file-2', name: 'ui_tokens.json', size: '850 B' }
  ]);
  const [instructions, setInstructions] = useState<string[]>([]);

  // Listen to global view-reset to return to all projects dashboard
  React.useEffect(() => {
    const handleReset = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.view === 'projects') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('view-reset', handleReset);
    return () => window.removeEventListener('view-reset', handleReset);
  }, []);

  const handleAddProject = (title: string, description: string) => {
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      title,
      description: description || 'No description provided.',
      timestamp: 'Just now'
    };
    setProjects(prev => [newProject, ...prev]);
  };

  const handleDeleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (selectedProject?.id === id) {
      setSelectedProject(null);
    }
  };

  const handleAddInstruction = (text: string) => {
    setInstructions(prev => [...prev, text]);
  };

  const handleDeleteInstruction = (index: number) => {
    setInstructions(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddFile = (name: string, size: string) => {
    const newFile: ReferenceFile = {
      id: `file-${Date.now()}`,
      name,
      size
    };
    setAttachedFiles(prev => [...prev, newFile]);
  };

  const handleRenameFile = (fileId: string, currentName: string) => {
    const newName = window.prompt("Rename this reference document:", currentName);
    if (newName?.trim()) {
      setAttachedFiles(prev => prev.map(f => f.id === fileId ? { ...f, name: newName.trim() } : f));
    }
  };

  const handleDeleteFile = (fileId: string) => {
    setAttachedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const handleRenameThread = (threadId: string, currentTitle: string) => {
    const newName = window.prompt("Rename this discussion thread:", currentTitle);
    if (newName?.trim()) {
      setThreads(prev => prev.map(t => t.id === threadId ? { ...t, title: newName.trim() } : t));
    }
  };

  const handleDeleteThread = (threadId: string) => {
    setThreads(prev => prev.filter(t => t.id !== threadId));
  };

  return (
    <div className={styles.projectsAreaContainer}>
      {!selectedProject ? (
        <ProjectsDashboard
          projects={projects}
          onSelectProject={setSelectedProject}
          onAddProject={handleAddProject}
          onDeleteProject={handleDeleteProject}
        />
      ) : (
        <ProjectDetail
          project={selectedProject}
          threads={threads}
          attachedFiles={attachedFiles}
          instructions={instructions}
          onBack={() => {
            setSelectedProject(null);
            setInstructions([]);
          }}
          onAddInstruction={handleAddInstruction}
          onDeleteInstruction={handleDeleteInstruction}
          onAddFile={handleAddFile}
          onRenameFile={handleRenameFile}
          onDeleteFile={handleDeleteFile}
          onRenameThread={handleRenameThread}
          onDeleteThread={handleDeleteThread}
        />
      )}
    </div>
  );
};

export default ProjectsArea;
