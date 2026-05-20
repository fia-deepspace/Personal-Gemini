'use client';

import React, { useState, useRef } from 'react';
import { X, PlusCircle } from 'lucide-react';
import styles from './UploadModal.module.css';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (fileName: string, fileSize: string, contentStr: string, rawFile: File | null) => void;
  currentFolderName: string;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  currentFolderName
}) => {
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFileSize, setUploadFileSize] = useState('2.4 KB');
  const [uploadFileContent, setUploadFileContent] = useState('');
  const [rawFile, setRawFile] = useState<File | null>(null);
  const kbFileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Attach Knowledge Document</h2>
          <button 
            type="button" 
            className={styles.modalCloseBtn}
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Document Filename</label>
            <input 
              type="text" 
              className={styles.formInput} 
              placeholder="e.g. database_index.json"
              value={uploadFileName}
              onChange={(e) => setUploadFileName(e.target.value)}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Estimated File Size</label>
            <input 
              type="text" 
              className={styles.formInput} 
              placeholder="e.g. 4.2 KB"
              value={uploadFileSize}
              onChange={(e) => setUploadFileSize(e.target.value)}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Context Snippet / Contents</label>
            <textarea 
              className={styles.formTextarea} 
              placeholder="Paste reference document schema, logs, or plain text here..."
              rows={4}
              value={uploadFileContent}
              onChange={(e) => {
                setUploadFileContent(e.target.value);
                setRawFile(null); // Clear raw file since text was manually modified
              }}
            />
          </div>

          {/* Hidden system input element */}
          <input 
            type="file" 
            ref={kbFileInputRef} 
            style={{ display: 'none' }} 
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                const file = e.target.files[0];
                setUploadFileName(file.name);
                setUploadFileSize(`${(file.size / 1024).toFixed(1)} KB`);
                setRawFile(file);
                
                const isBinary = !file.type.startsWith('text/') && 
                                 !file.name.endsWith('.json') && 
                                 !file.name.endsWith('.md') && 
                                 !file.name.endsWith('.txt');
                
                if (isBinary) {
                  setUploadFileContent('[Binary File: Contents cannot be previewed in text area]');
                } else {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    setUploadFileContent(event.target?.result as string || '');
                  };
                  reader.readAsText(file);
                }
              }
            }}
          />

          <div 
            className={styles.modalUploadBox}
            onClick={() => kbFileInputRef.current?.click()}
            title="Click to select local reference file"
          >
            <PlusCircle size={24} className={styles.uploadBoxIcon} />
            <span className={styles.uploadBoxText}>
              Click to browse your local computer files to pre-fill metadata details automatically
            </span>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button 
            type="button" 
            className={styles.secondaryBtn}
            onClick={onClose}
          >
            Cancel
          </button>
          <button 
            type="button" 
            className={styles.primaryBtn}
            disabled={!uploadFileName.trim()}
            onClick={() => {
              onSubmit(uploadFileName, uploadFileSize, uploadFileContent, rawFile);
              setUploadFileName('');
              setUploadFileSize('2.4 KB');
              setUploadFileContent('');
              setRawFile(null);
            }}
          >
            Upload to {currentFolderName}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
