'use client';

import React from 'react';
import { PenTool, BookOpen, Code2, Briefcase, Sparkles } from 'lucide-react';
import styles from './WelcomeScreen.module.css';

interface WelcomeScreenProps {
  onTagSelect: (promptText: string) => void;
  children?: React.ReactNode;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onTagSelect,
  children
}) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning, Faizan';
    if (hour < 17) return 'Good afternoon, Faizan';
    return 'Good evening, Faizan';
  };

  const tags = [
    {
      id: 'write',
      label: 'Write',
      icon: <PenTool size={13} className={styles.tagIcon} />,
      prompt: 'Help me write a professional email to my team about our design update...'
    },
    {
      id: 'learn',
      label: 'Learn',
      icon: <BookOpen size={13} className={styles.tagIcon} />,
      prompt: 'Explain the concept of Next.js Server Components like I am 5 years old...'
    },
    {
      id: 'code',
      label: 'Code',
      icon: <Code2 size={13} className={styles.tagIcon} />,
      prompt: 'Write a CSS module styling for a glassmorphic sidebar panel...'
    },
    {
      id: 'career',
      label: 'Career chat',
      icon: <Briefcase size={13} className={styles.tagIcon} />,
      prompt: 'Review career growth pathways for a Frontend Design Engineer...'
    },
    {
      id: 'choice',
      label: "AI's choice",
      icon: <Sparkles size={13} className={styles.tagIcon} />,
      prompt: 'Tell me about Advanced CSS tokens and how to optimize HSL coordinates...'
    }
  ];

  return (
    <div className={styles.landingContainer}>
      <div className={styles.landingContent}>
        {/* Welcome Greeting */}
        <h1 className={styles.landingWelcome}>{getGreeting()}</h1>

        {/* Embedded Chat Input Box */}
        {children}

        {/* Action Tags Row Underneath */}
        <div className={styles.tagsContainer}>
          {tags.map((tag) => (
            <button 
              key={tag.id}
              className={styles.tagPill} 
              onClick={() => onTagSelect(tag.prompt)}
              aria-label={`Select tag ${tag.label}`}
            >
              {tag.icon}
              <span>{tag.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
