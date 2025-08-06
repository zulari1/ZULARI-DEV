



export interface ResearchRequest {
  email: string;
  topic: string;
  type: string;
  depth: number;
  urgency: string;
}

export interface ResearchHistoryItem {
  report_id: string;
  title: string;
  status: 'completed' | 'in_progress';
  completed_at: string;
  pdf_url?: string;
}

export interface GeneratedReport {
  topic: string;
  pdfUrl: string;
  reportText: string;
}

// Web AI Assistant Types
export interface WebAIAccessResponse {
    access: boolean;
    drive_url?: string;
    message?: string;
}

export interface WebAIConfig {
    email: string;
    assistantName: string;
    welcomeMessage: string;
    tone: string;
    responseType: string;
}

export interface WebAITrainingData {
    email: string;
    type: 'url' | 'text';
    content: string;
}

export interface WebAISearchQuery {
    email: string;
    query: string;
}

export interface WebAIHistoryItem {
    timestamp: string;
    userEmail: string;
    assistantName: string;
    userMessage: string;
    aiResponse: string;
}

export interface WebAISearchResult {
    query: string;
    response: string;
}

// Customer Support AI Types
export interface SupportConversation {
  id: string;
  customerName: string;
  topic: string;
  status: 'live' | 'review' | 'escalated' | 'resolved';
}

export interface SupportStats {
  conversations: number;
  autoResolved: number; // percentage
  escalated: number; // percentage
  satisfaction: number; // out of 5
}

export interface SupportSettings {
  responseTime: number; // in seconds
  autoReply: boolean;
  reviewMode: boolean;
  languages: string[];
}

export interface SupportSettingsPayload {
    email: string;
    autoReply: boolean;
    reviewMode: boolean;
    languages: string[];
}

export interface SupportAITrainingPayload {
  email: string;
  content: string; // can be text, URL, or base64 file content
  fileName?: string;
  mimeType?: string;
}


export interface KnowledgeBaseStats {
  documentCount: number;
}

// Sales AI Agent Types
export interface SalesInboxStats {
  emails_processed: number;
  opportunities_found: number;
  needs_approval: number;
}

export interface SalesMeetingStats {
  meetings_today: number;
  pending_meetings: number;
  potential_value: number;
}

export interface SalesPendingApproval {
  company: string;
  deal_value?: number;
  meeting_time: string;
  purpose?: string;
}

export interface SalesPipelineMetrics {
  active_prospects: number;
  pipeline_value: number;
  close_rate: number;
}

export interface SalesMaterials {
  proposals: number;
  pricing_sheets: number;
  case_studies: number;
}

export interface SalesAITrainingPayload {
  email: string;
  content: string; // can be text, URL, or base64 file content
  fileName?: string;
  mimeType?: string;
}

// --- Lead Generation System Types ---
export interface LeadGenAgentStatus {
  agent: string;
  task: string;
  completed: string;
  inProgress: string;
}

export interface LeadGenCampaignPerformance {
  responseRate: string;
  meetingConversion: string;
  pipelineGenerated: string;
}

export interface LeadGenAlert {
  date: string;
  message: string;
}

export interface LeadGenSettingsPayload {
  email: string;
  country: string;
  industry: string;
  jobTitle: string;
}

export interface AnalysedLead {
  [key: string]: string;
  "First Name": string;
  "Last Name": string;
  "Email": string; // Maintained for legacy compatibility with modal
  "Email Address"?: string; // As per new PRD
  "Phone Number": string;
  "Country": string;
  "Location": string;
  "Industry": string;
  "Company Name": string;
  "Job Title": string;
  "Seniority": string;
  "LinkedIn Profile URL": string;
  "Email 1 - Sent": string;
  "Email 2 - Sent": string;
  "Email 3 - Sent": string;
  "Replied": string;
  "Analysed": string;
  // --- Fields from new PRD ---
  "Research Report"?: string;
  "Email#1 Body"?: string;
  "Email#1 Subject"?: string;
  "Email #2 Body"?: string;
  "Email#3 Body"?: string;
  "Email#3 Subject"?: string;
  "Sender Email"?: string;
  "Time Zone"?: string;
  "Message ID"?: string;
  "Token"?: string;
  "Opted Out"?: string;
  "Website URL"?: string;
}


// --- CRM Automation Types ---
export type CRMPlatform = 'shopify' | 'woocommerce' | 'bigcommerce' | 'other';
export type CRMEventType = 'signup' | 'login' | 'abandoned_cart';

export interface CRMCredentialsPayload {
  platform: CRMPlatform;
  api_key: string;
  user_email: string;
}

export interface CRMEvent {
  timestamp: string;
  customer_name: string;
  event: CRMEventType;
  platform: CRMPlatform;
}

// --- Influencer Research AI Types ---
export interface InfluencerResearchRequest {
  username_or_url: string;
}

export interface SimilarInfluencer {
    username: string;
    profile_url: string;
}

export interface InfluencerResearchResponse {
    username: string;
    profile_url: string;
    should_collaborate: boolean;
    reason: string;
    follower_count: number;
    engagement_rate: string;
    location: string;
    similar_influencers: SimilarInfluencer[];
}


// Generic Google Sheets API response type
export interface GoogleSheetsValuesResponse {
  range: string;
  majorDimension: string;
  values: any[][];
}