'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronRight, Globe, HelpCircle, LogOut } from 'lucide-react';
import styles from './ProfileSection.module.css';
import { useAuth } from '../../../../context/AuthContext';

interface ProfileSectionProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({ isCollapsed, onToggleCollapse }) => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const footerRef = useRef<HTMLDivElement>(null);
  const [popoverStyle, setPopoverStyle] = useState<React.CSSProperties>({});

  const displayName = user?.name ?? 'Guest';
  const email = user?.email ?? '';
  const initials = displayName.charAt(0).toUpperCase();

  useEffect(() => {
    const handleGlobalClick = () => setIsProfileMenuOpen(false);
    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, []);

  useEffect(() => {
    if (isProfileMenuOpen && footerRef.current) {
      const rect = footerRef.current.getBoundingClientRect();
      if (isCollapsed) {
        setPopoverStyle({ position: 'fixed', bottom: window.innerHeight - rect.bottom, left: rect.right + 8, width: 260 });
      } else {
        setPopoverStyle({ position: 'fixed', bottom: window.innerHeight - rect.top + 8, left: rect.left, right: window.innerWidth - rect.right });
      }
    }
  }, [isProfileMenuOpen, isCollapsed]);

  const handleLogout = async () => {
    setIsProfileMenuOpen(false);
    await logout();
    router.replace('/login');
  };

  const popoverContent = isProfileMenuOpen ? (
    <div className={styles.profileMenuPopover} style={popoverStyle} onClick={(e) => e.stopPropagation()}>
      <div className={styles.popoverHeader}>{email || displayName}</div>
      <div className={styles.popoverDivider} />
      <button className={styles.popoverActionItem}>
        <div className={styles.actionLeft}><Globe size={14} className={styles.actionIcon} /><span className={styles.actionText}>Language</span></div>
        <ChevronRight size={13} className={styles.actionChevron} />
      </button>
      <button className={styles.popoverActionItem}>
        <div className={styles.actionLeft}><HelpCircle size={14} className={styles.actionIcon} /><span className={styles.actionText}>Get help</span></div>
      </button>
      <div className={styles.popoverDivider} />
      <button className={`${styles.popoverActionItem} ${styles.logoutAction}`} onClick={handleLogout}>
        <div className={styles.actionLeft}><LogOut size={14} className={styles.logoutIcon} /><span className={styles.logoutText}>Log out</span></div>
      </button>
    </div>
  ) : null;

  return (
    <div className={`${styles.footerContainer} ${isCollapsed ? styles.collapsed : ''}`}>
      {typeof document !== 'undefined' && createPortal(popoverContent, document.body)}
      <div className={styles.footer} ref={footerRef}>
        <div
          className={styles.footerLeft}
          onClick={(e) => { e.stopPropagation(); setIsProfileMenuOpen(!isProfileMenuOpen); }}
          style={{ cursor: 'pointer' }}
          title="Profile menu"
        >
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt={displayName} className={styles.avatarImg} referrerPolicy="no-referrer" />
          ) : (
            <div className={styles.avatar}>{initials}</div>
          )}
          {!isCollapsed && (
            <div className={styles.profileInfo}>
              <span className={styles.profileName}>{displayName}</span>
              <ChevronDown size={14} className={`${styles.chevronDown} ${isProfileMenuOpen ? styles.chevronRotated : ''}`} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
