
export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Streamer {
  id: string;
  username: string;
  url: string;
  avatar?: string;
  status?: 'valid' | 'invalid' | 'unknown';
  verified?: boolean;
  
  // Neural Profiling Fields
  gender?: 'Male' | 'Female' | 'Unknown';
  language?: string;
  region?: string;
  category?: string;
  
  // CSV Extraction Params
  exportParams?: string; // Stores e.g., "300","50"
  
  // Rotation Logic
  lastGeneratedDate?: number;
}

export interface ChatMessage {
  id: string;
  text: string;
  timestamp: string;
}

export interface GeneratedChat {
  streamerId: string;
  messages: ChatMessage[];
  sources: GroundingSource[];
  lastUpdated: number;
}
