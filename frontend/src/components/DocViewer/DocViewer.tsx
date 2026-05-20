'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Maximize2, 
  Minimize2, 
  Copy, 
  Download, 
  Check, 
  Calendar, 
  Clock, 
  User 
} from 'lucide-react';
import styles from './DocViewer.module.css';
import { Document } from '../../types/chat';

interface DocViewerProps {
  document: Document | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DocViewer: React.FC<DocViewerProps> = ({
  document,
  isOpen,
  onClose
}) => {
  const [isWide, setIsWide] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Auto-reset width on doc change
  useEffect(() => {
    if (!isOpen) {
      setIsWide(false);
    }
  }, [isOpen, document]);

  if (!document) return <div className={`${styles.docViewer} ${styles.closed}`} aria-hidden="true" />;

  const handleCopy = () => {
    navigator.clipboard.writeText(document.content);
    setCopied(true);
    setShowToast(true);
    setTimeout(() => {
      setCopied(false);
      setShowToast(false);
    }, 2500);
  };

  const handleDownload = () => {
    const element = window.document.createElement("a");
    const file = new Blob([document.content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${document.id}.md`;
    window.document.body.appendChild(element);
    element.click();
    window.document.body.removeChild(element);
  };

  // Advanced Document Markdown Parser
  const parseMarkdown = (content: string) => {
    if (!content) return null;

    const lines = content.split('\n');
    let inList = false;
    let inCode = false;
    let inTable = false;
    let tableHeaders: string[] = [];
    let tableRows: string[][] = [];
    let codeBlockContent: string[] = [];
    
    const renderedElements: React.ReactNode[] = [];

    const flushList = (key: string) => {
      if (inList) {
        inList = false;
      }
    };

    const flushTable = (key: string) => {
      if (inTable && tableHeaders.length > 0) {
        renderedElements.push(
          <div key={`table-${key}`} style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  {tableHeaders.map((h, i) => <th key={i}>{h.trim()}</th>)}
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => <td key={cellIndex}>{renderInlineElements(cell)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        inTable = false;
        tableHeaders = [];
        tableRows = [];
      }
    };

    const renderInlineElements = (text: string) => {
      const regex = /(\*\*.*?\*\*|`.*?`)/g;
      const parts = text.split(regex);
      return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={index} style={{ fontWeight: 700, color: '#ffffff' }}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return <code key={index} className={styles.inlineCode}>{part.slice(1, -1)}</code>;
        }
        return part;
      });
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Handle Code Block
      if (line.trim().startsWith('```')) {
        if (inCode) {
          renderedElements.push(
            <pre key={`code-${i}`}>
              <code>{codeBlockContent.join('\n')}</code>
            </pre>
          );
          codeBlockContent = [];
          inCode = false;
        } else {
          inCode = true;
        }
        continue;
      }

      if (inCode) {
        codeBlockContent.push(line);
        continue;
      }

      // Handle Table
      if (line.trim().startsWith('|')) {
        flushList(`before-table-${i}`);
        inTable = true;
        
        // Split by pipeline and filter empty elements
        const cols = line.split('|').map(c => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
        
        // Skip separator line (e.g. |:---|:---|)
        if (cols[0] && cols[0].startsWith(':') || cols[0] && cols[0].includes('---')) {
          continue;
        }

        if (tableHeaders.length === 0) {
          tableHeaders = cols;
        } else {
          tableRows.push(cols);
        }
        continue;
      } else {
        if (inTable) {
          flushTable(i.toString());
        }
      }

      // Handle Headers
      if (line.startsWith('# ')) {
        flushList(`h1-${i}`);
        renderedElements.push(<h1 key={i}>{renderInlineElements(line.substring(2))}</h1>);
      } else if (line.startsWith('## ')) {
        flushList(`h2-${i}`);
        renderedElements.push(<h2 key={i}>{renderInlineElements(line.substring(3))}</h2>);
      } else if (line.startsWith('### ')) {
        flushList(`h3-${i}`);
        renderedElements.push(<h3 key={i}>{renderInlineElements(line.substring(4))}</h3>);
      }
      // Handle Lists
      else if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        if (!inList) {
          inList = true;
        }
        renderedElements.push(
          <ul key={i} className={styles.markdownUl}>
            <li>{renderInlineElements(line.trim().substring(2))}</li>
          </ul>
        );
      }
      // Handle Paragraphs
      else if (line.trim() !== '') {
        flushList(`p-${i}`);
        renderedElements.push(<p key={i}>{renderInlineElements(line)}</p>);
      } else {
        flushList(`empty-${i}`);
      }
    }

    // Flush remaining tables or lists
    if (inTable) flushTable('end');

    return renderedElements;
  };

  return (
    <section 
      className={`${styles.docViewer} ${isOpen ? '' : styles.closed} ${isWide ? styles.wide : ''}`}
      aria-label="Document Viewer"
    >
      {/* Panel Upper Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.categoryTag}>{document.category}</span>
        </div>
        
        <div className={styles.headerRight}>
          <button 
            className={styles.headerBtn} 
            onClick={handleCopy}
            title={copied ? "Copied" : "Copy to clipboard"}
            aria-label="Copy Content"
          >
            {copied ? <Check size={16} style={{ color: '#10b981' }} /> : <Copy size={16} />}
          </button>
          
          <button 
            className={styles.headerBtn} 
            onClick={handleDownload}
            title="Download Markdown File"
            aria-label="Download Document"
          >
            <Download size={16} />
          </button>

          <button 
            className={styles.headerBtn} 
            onClick={() => setIsWide(!isWide)}
            title={isWide ? "Narrow display" : "Expand display"}
            aria-label="Toggle Panel Width"
          >
            {isWide ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>

          <button 
            className={`${styles.headerBtn} ${styles.closeBtn}`} 
            onClick={onClose}
            title="Close panel"
            aria-label="Close Panel"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Panel Canvas Body */}
      <div className={styles.body}>
        {/* Document Stats Metadata */}
        <div className={styles.metaContainer}>
          <div className={styles.metaItem}>
            <User size={13} />
            <span className={styles.metaLabel}>Author:</span>
            <span className={styles.metaVal}>{document.author}</span>
          </div>
          <div className={styles.metaItem}>
            <Clock size={13} />
            <span className={styles.metaLabel}>Time:</span>
            <span className={styles.metaVal}>{document.readTime}</span>
          </div>
          <div className={styles.metaItem}>
            <Calendar size={13} />
            <span className={styles.metaLabel}>Updated:</span>
            <span className={styles.metaVal}>{document.lastUpdated}</span>
          </div>
        </div>

        {/* Dynamic Parsed Markdown */}
        <article className={styles.markdownContent}>
          {parseMarkdown(document.content)}
        </article>
      </div>

      {/* Floating Action Feedback Toast */}
      {showToast && (
        <div className={styles.toast} role="status">
          <Check size={14} />
          <span>Markdown Copied to Clipboard!</span>
        </div>
      )}
    </section>
  );
};
export default DocViewer;
