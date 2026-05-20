export interface Document {
  id: string;
  title: string;
  category: string;
  readTime: string;
  content: string; // Markdown/HTML content
  author: string;
  lastUpdated: string;
}

export interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
  time?: string;             // Human readable string for display
  documentId?: string;       // Links to a document ID
  thinking?: string;         // Silent thinking steps
  attachments?: any[];       // File/image attachments
  generatedImage?: string;   // base64 data-URL for image-gen responses
  imageLoading?: boolean;    // true while image generation is in flight
  imageMimeType?: string;    // e.g. "image/png"
  custom_metadata?: {
    documents?: Array<{
      id: string;
      title: string;
      content: string;
      category: string;
      readTime: string;
      author: string;
      lastUpdated: string;
    }>;
  };
}

export interface ChatSession {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: string;
  websearch?: boolean;
}

export interface AgentThread {
  id: string;
  title: string;
  time: string;
  messages: Message[];
  websearch?: boolean;
}
