import React from 'react';
import { Terminal, Eye, PenTool, Cpu, Bot } from 'lucide-react';

/**
 * Generate stream endpoint URLs pointing dynamically to correct dev/prod hosts
 */
export const getStreamUrl = (path: string): string => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001';
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
    return `${apiUrl}/v2/chat${path}`;
  }
  return `/api/chat${path}`;
};

/**
 * Map agent cognitive roles to their corresponding Lucide icons
 */
export const getRoleIcon = (roleType: string) => {
  if (roleType === 'code') return <Terminal size={16} />;
  if (roleType === 'design') return <Eye size={16} />;
  if (roleType === 'writing') return <PenTool size={16} />;
  if (roleType === 'data') return <Cpu size={16} />;
  return <Bot size={16} />;
};

/**
 * Retrieve stylesheet-specific color and borders classnames for agent roles
 */
export const getRoleStyleClass = (roleType: string, styles: Record<string, string>) => {
  if (roleType === 'code') return styles.iconCode;
  if (roleType === 'design') return styles.iconDesign;
  if (roleType === 'writing') return styles.iconWriting;
  if (roleType === 'data') return styles.iconData;
  return styles.iconCustom;
};
