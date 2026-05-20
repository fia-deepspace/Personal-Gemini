'use client';

import React from 'react';
import { FileText, X, Layers, Info, Calendar } from 'lucide-react';
import styles from './FileInspector.module.css';

import { FileNode } from '../FileExplorer/FileExplorer';

interface FileInspectorProps {
  selectedFile: FileNode;
  onClose: () => void;
}

export const FileInspector: React.FC<FileInspectorProps> = ({
  selectedFile,
  onClose
}) => {
  return (
    <div className={styles.explorerRight}>
      <div className={styles.inspectorPanel}>
        <div className={styles.inspectorHeader}>
          <div className={styles.inspectorHeaderTitleRow}>
            <FileText size={18} className={styles.inspectorFileIcon} />
            <h3 className={styles.inspectorHeading}>{selectedFile.name}</h3>
          </div>
          <button 
            className={styles.closeInspectorBtn}
            onClick={onClose}
            title="Close inspector"
            aria-label="Close inspector"
          >
            <X size={15} />
          </button>
        </div>

        {/* Inspector quick metadata list */}
        <div className={styles.inspectorMetaList}>
          <div className={styles.metaField}>
            <Layers size={13} className={styles.metaFieldIcon} />
            <span className={styles.metaLabel}>Type:</span>
            <span className={styles.metaVal}>{selectedFile.type}</span>
          </div>
          <div className={styles.metaField}>
            <Info size={13} className={styles.metaFieldIcon} />
            <span className={styles.metaLabel}>Size:</span>
            <span className={styles.metaVal}>{selectedFile.size}</span>
          </div>
          <div className={styles.metaField}>
            <Calendar size={13} className={styles.metaFieldIcon} />
            <span className={styles.metaLabel}>Modified:</span>
            <span className={styles.metaVal}>{selectedFile.modified}</span>
          </div>
        </div>

        {/* File content text viewport */}
        <div className={styles.previewContainer}>
          <span className={styles.previewLabel}>File Preview</span>
          <pre className={styles.previewText}>
            {selectedFile.content}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default FileInspector;
