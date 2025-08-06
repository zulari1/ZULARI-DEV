


import { ResearchRequest, ResearchHistoryItem, WebAIAccessResponse, WebAIConfig, WebAITrainingData, WebAISearchQuery, WebAIHistoryItem, SupportConversation, SalesInboxStats, SalesMeetingStats, SalesPipelineMetrics, SalesMaterials, SalesPendingApproval, GoogleSheetsValuesResponse, SalesAITrainingPayload, SupportStats, SupportSettings, KnowledgeBaseStats, SupportSettingsPayload, SupportAITrainingPayload, LeadGenAgentStatus, LeadGenCampaignPerformance, LeadGenSettingsPayload, AnalysedLead, CRMCredentialsPayload, CRMEvent, InfluencerResearchRequest, InfluencerResearchResponse, LeadGenAlert } from '../types';
import { VITE_WEBHOOK_SUBMIT, VITE_WEBHOOK_GMAIL, VITE_WEBHOOK_WEB_AI_CHECK_ACCESS, VITE_WEBHOOK_WEB_AI_CONFIG, VITE_WEBHOOK_WEB_AI_TRAIN, VITE_WEBHOOK_WEB_AI_SEARCH, VITE_GOOGLE_API_KEY, VITE_SHEET_ID, VITE_WEBHOOK_SALES_AI_TRAIN, VITE_SUPPORT_SHEET_ID, VITE_WEBHOOK_SUPPORT_SETTINGS_SAVE, VITE_WEBHOOK_SUPPORT_AI_TRAIN, VITE_LEADGEN_SHEET_ID, VITE_WEBHOOK_LEADGEN_SETTINGS, VITE_RESEARCH_SHEET_ID, VITE_WEBHOOK_CRM_SAVE_CREDS, VITE_WEBHOOK_CRM_FETCH_EVENTS, VITE_WEBHOOK_INFLUENCER_RESEARCH, VITE_SUPPORT_CONVERSATIONS_SHEET_ID, VITE_DEEP_RESEARCH_SHEET_ID, VITE_WEB_AI_HISTORY_SHEET_ID } from '../env';

const handleResponse = async (response: Response) => {
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Network response was not ok: ${response.statusText} - ${errorText}`);
    }
    return response.json();
};

// --- Google Sheets API Helper ---
const getFromGoogleSheet = async (sheetId: string, range: string): Promise<any[][] | null> => {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}?key=${VITE_GOOGLE_API_KEY}`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Failed to fetch from Google Sheet for range ${range}:`, `Network response was not ok: ${response.statusText} - ${errorText}`);
            return null; // Gracefully return null instead of throwing
        }
        const data: GoogleSheetsValuesResponse = await response.json();
        return data.values || null;
    } catch (error) {
        console.error(`Failed to fetch from Google Sheet for range ${range}:`, error);
        return null;
    }
};

// Research AI Services
export const submitResearchRequest = async (data: ResearchRequest): Promise<any> => {
    const response = await fetch(VITE_WEBHOOK_SUBMIT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return handleResponse(response);
};

export const getResearchHistory = async (email: string): Promise<ResearchHistoryItem[]> => {
    try {
        const values = await getFromGoogleSheet(VITE_DEEP_RESEARCH_SHEET_ID, 'Sheet1!A2:D1000');

        if (!values) {
            return [];
        }

        const userHistory = values
            .filter(row => row && row.length >= 4 && row[0] && typeof row[0] === 'string' && row[0].trim().toLowerCase() === email.toLowerCase())
            .map((row): ResearchHistoryItem | null => {
                const topic = row[1];
                const pdfLink = row[2];
                const time = row[3];
                
                if (!topic || typeof topic !== 'string' || !pdfLink || typeof pdfLink !== 'string' || !time || typeof time !== 'string') return null;

                return {
                    report_id: `gsheet-report-${topic.trim().replace(/\s/g, '-')}-${new Date(time).getTime()}`, 
                    title: topic.trim(),
                    status: 'completed',
                    completed_at: time,
                    pdf_url: pdfLink
                };
            })
            .filter((item): item is ResearchHistoryItem => item !== null);

        return userHistory.sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());

    } catch (error) {
        console.error("Failed to fetch research history from Google Sheet:", error);
        return [];
    }
};

export const emailReport = async (email: string, report_id: string, report_url: string): Promise<any> => {
    const response = await fetch(VITE_WEBHOOK_GMAIL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, report_id, report_url }) });
    return handleResponse(response);
};

// Web AI Assistant Services
export const checkWebAIAccess = async (email: string): Promise<WebAIAccessResponse> => {
    const response = await fetch(VITE_WEBHOOK_WEB_AI_CHECK_ACCESS, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, service: 'web-ai' }) });
    return handleResponse(response);
};
export const updateWebAIConfig = async (data: WebAIConfig): Promise<any> => {
    const response = await fetch(VITE_WEBHOOK_WEB_AI_CONFIG, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return handleResponse(response);
};
export const trainWebAI = async (data: WebAITrainingData): Promise<any> => {
    const response = await fetch(VITE_WEBHOOK_WEB_AI_TRAIN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return handleResponse(response);
};
export const searchWebAI = async (data: WebAISearchQuery): Promise<any> => {
    const url = new URL(VITE_WEBHOOK_WEB_AI_SEARCH);
    url.searchParams.append('email', data.email);
    url.searchParams.append('query', data.query);
    const response = await fetch(url.toString(), { method: 'GET' });
    return handleResponse(response);
};

export const getWebAIHistory = async (email: string): Promise<WebAIHistoryItem[]> => {
    try {
        const values = await getFromGoogleSheet(VITE_WEB_AI_HISTORY_SHEET_ID, 'Sheet1!A2:E1000');
        if (!values) return [];

        const userHistory = values
            .filter(row => row && row.length >= 5 && row[1] && row[1].toLowerCase() === email.toLowerCase())
            .map((row): WebAIHistoryItem | null => {
                const [timestamp, userEmail, assistantName, userMessage, aiResponse] = row;
                if (!timestamp || !userMessage || !aiResponse) return null;
                return {
                    timestamp,
                    userEmail,
                    assistantName: assistantName || 'Web Assistant',
                    userMessage,
                    aiResponse,
                };
            })
            .filter((item): item is WebAIHistoryItem => item !== null);
        
        return userHistory.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    } catch (error) {
        console.error("Failed to fetch Web AI history from Google Sheet:", error);
        return [];
    }
};


// --- Customer Support AI Services ---
export const getSupportStats = async (): Promise<SupportStats | null> => {
    try {
        const values = await getFromGoogleSheet(VITE_SUPPORT_SHEET_ID, 'TodaysStats!A2:E2');
        if (!values || values.length === 0 || values[0].length < 5) {
            console.warn("Could not fetch valid stats data from Google Sheet.");
            return null;
        }
        const [_, conversations, autoResolved, escalated, satisfaction] = values[0];
        return {
            conversations: Number(conversations) || 0,
            autoResolved: Number(autoResolved) || 0,
            escalated: Number(escalated) || 0,
            satisfaction: Number(satisfaction) || 0,
        };
    } catch (error) {
        console.error("Failed to fetch support stats:", error);
        return null;
    }
};

export const saveSupportSettings = async (data: SupportSettingsPayload): Promise<any> => {
    const url = new URL(VITE_WEBHOOK_SUPPORT_SETTINGS_SAVE);
    url.searchParams.append('email', data.email);
    url.searchParams.append('auto_reply', String(data.autoReply));
    url.searchParams.append('review_mode', String(data.reviewMode));
    url.searchParams.append('languages', data.languages.join(','));
    const response = await fetch(url.toString(), { method: 'GET' });
    return handleResponse(response);
};

export const trainSupportAI = async (data: SupportAITrainingPayload): Promise<any> => {
    const response = await fetch(VITE_WEBHOOK_SUPPORT_AI_TRAIN, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(data) 
    });
    return handleResponse(response);
};

export const getSupportConversations = async (): Promise<SupportConversation[]> => {
    try {
        const values = await getFromGoogleSheet(VITE_SUPPORT_CONVERSATIONS_SHEET_ID, 'LiveConversations!A2:D1000');
        if (!values) {
            console.warn("No conversation data found in Google Sheet.");
            return [];
        }

        const statusMap: { [key: string]: SupportConversation['status'] } = {
            review: 'review',
            resolved: 'resolved',
        };

        return values.map((row, index) => {
            // New structure: Timestamp, Name, Topic, Status
            const [timestamp, name, topic, status] = row;
            const mappedStatus = statusMap[(status || '').toLowerCase().trim()];

            if (!name || !topic || !mappedStatus) return null;

            return {
                id: `${name}-${index}-${timestamp || ''}`, // More unique ID
                customerName: name,
                topic: topic,
                status: mappedStatus,
            };
        }).filter((item): item is SupportConversation => item !== null);

    } catch (error) {
        console.error("Failed to fetch support conversations:", error);
        return [];
    }
};

// --- Sales AI Agent Services ---
export const getSalesInboxStats = async (): Promise<SalesInboxStats | null> => {
    const values = await getFromGoogleSheet(VITE_SHEET_ID, 'InboxStats!A2:D2');
    if (!values || values.length === 0) return null;
    const [_, emails_processed, opportunities_found, needs_approval] = values[0];
    return { emails_processed: Number(emails_processed) || 0, opportunities_found: Number(opportunities_found) || 0, needs_approval: Number(needs_approval) || 0 };
};

export const getSalesMeetingStats = async (): Promise<SalesMeetingStats | null> => {
    const values = await getFromGoogleSheet(VITE_SHEET_ID, 'MeetingStats!A2:D2');
    if (!values || values.length === 0) return null;
    const [_, meetings_today, pending_meetings, potential_value] = values[0];
    return { meetings_today: Number(meetings_today) || 0, pending_meetings: Number(pending_meetings) || 0, potential_value: Number(potential_value) || 0 };
};

export const getSalesPendingApprovals = async (): Promise<SalesPendingApproval[]> => {
    try {
        const values = await getFromGoogleSheet(VITE_SHEET_ID, 'PendingApprovals!A1:D1000');
        if (!values || values.length < 2) { // Need at least a header and one data row
             console.warn("No pending approval data found or headers are missing in Google Sheet.");
             return [];
        }
        
        // Skip header row
        const dataRows = values.slice(1);
        
        const approvals = dataRows
            .map(row => ({
                // A: timestamp, B: company, C: purpose, D: meeting_time
                company: row[1],
                purpose: row[2],
                meeting_time: row[3],
                deal_value: undefined // Not present in the sheet
            }))
            .filter(item => item.company && item.purpose && item.meeting_time); // Filter out empty rows

        return approvals as SalesPendingApproval[];

    } catch (error) {
        console.error("Failed to fetch sales pending approvals from Google Sheet:", error);
        return [];
    }
};

export const getSalesPipelineMetrics = async (): Promise<SalesPipelineMetrics | null> => {
    const values = await getFromGoogleSheet(VITE_SHEET_ID, 'PipelineStats!A2:D2');
    if (!values || values.length === 0) return null;
    const [_, active_prospects, pipeline_value, close_rate] = values[0];
    return { active_prospects: Number(active_prospects) || 0, pipeline_value: Number(pipeline_value) || 0, close_rate: Number(close_rate) || 0 };
};

export const getSalesMaterials = async (): Promise<SalesMaterials | null> => {
    const values = await getFromGoogleSheet(VITE_SHEET_ID, 'SalesMaterials!A2:D2');
    if (!values || values.length === 0) return null;
    const [_, proposals, pricing_sheets, case_studies] = values[0];
    return { proposals: Number(proposals) || 0, pricing_sheets: Number(pricing_sheets) || 0, case_studies: Number(case_studies) || 0 };
};

export const trainSalesAI = async (data: SalesAITrainingPayload): Promise<any> => {
    const response = await fetch(VITE_WEBHOOK_SALES_AI_TRAIN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    return handleResponse(response);
};


// --- Lead Generation System Services ---
export const getLeadGenAgentPipeline = async (): Promise<LeadGenAgentStatus[]> => {
    try {
        const values = await getFromGoogleSheet(VITE_LEADGEN_SHEET_ID, 'AgentPipelineStatus!A2:D10');
        if (!values) return [];
        return values.map(row => ({
            agent: row[0] || 'N/A',
            task: row[1] || 'N/A',
            completed: row[2] || '0',
            inProgress: row[3] || '0',
        }));
    } catch (error) {
        console.error("Failed to fetch lead gen agent pipeline:", error);
        return [];
    }
};

export const getLeadGenCampaignPerformance = async (): Promise<LeadGenCampaignPerformance | null> => {
    try {
        const values = await getFromGoogleSheet(VITE_LEADGEN_SHEET_ID, 'CampaignPerformance!A2:C2');
        if (!values || values.length === 0 || values[0].length < 3) return null;
        const [responseRate, meetingConversion, pipelineGenerated] = values[0];
        return {
            responseRate: responseRate || '0%',
            meetingConversion: meetingConversion || '0%',
            pipelineGenerated: pipelineGenerated || '$0',
        };
    } catch (error) {
        console.error("Failed to fetch lead gen campaign performance:", error);
        return null;
    }
};

export const getLeadGenAlerts = async (): Promise<LeadGenAlert[]> => {
    try {
        const values = await getFromGoogleSheet(VITE_LEADGEN_SHEET_ID, 'ALERTS!A2:B1000');
        if (!values) {
            return [];
        }

        const alerts = values
            .map((row): LeadGenAlert | null => {
                const [date, message] = row;
                if (!date || !message) {
                    return null;
                }
                return { date, message };
            })
            .filter((item): item is LeadGenAlert => item !== null);
        
        // Sort by date, most recent first
        return alerts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    } catch (error) {
        console.error("Failed to fetch lead gen alerts from Google Sheet:", error);
        return [];
    }
};

export const saveLeadGenSettings = async (data: LeadGenSettingsPayload): Promise<any> => {
    const response = await fetch(VITE_WEBHOOK_LEADGEN_SETTINGS, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(data) 
    });
    return handleResponse(response);
};

export const fetchAnalysedLeads = async (): Promise<AnalysedLead[]> => {
  try {
    const range = 'LeadDataMaster!A1:AB1000';
    const values = await getFromGoogleSheet(VITE_RESEARCH_SHEET_ID, range);
    if (!values || values.length < 2) {
      console.warn("No lead data found or headers are missing.");
      return [];
    }
    
    const headers = values[0];
    const rows = values.slice(1);
    
    const leads = rows.map((row): AnalysedLead => {
      const leadObject: any = {};
      headers.forEach((header, index) => {
        leadObject[header] = row[index] || '';
      });
      return leadObject as AnalysedLead;
    });
    
    return leads.filter((lead) => lead['Analysed'] && lead['Analysed'].toUpperCase() === 'YES');
  } catch (error) {
    console.error("Failed to fetch analysed leads:", error);
    return []; // Return empty array on error to prevent crashes
  }
};

export const fetchLeadGenLeads = async (): Promise<AnalysedLead[]> => {
  try {
    const range = 'LeadDataMaster!A1:Z1000'; // Corrected as per user feedback
    const values = await getFromGoogleSheet(VITE_RESEARCH_SHEET_ID, range);
    if (!values || values.length < 2) {
      console.warn("No lead data found or headers are missing in the 'LeadDataMaster' sheet.");
      return [];
    }
    
    const headers = values[0];
    const rows = values.slice(1);
    
    const leads = rows.map((row): AnalysedLead => {
      const leadObject: any = {};
      headers.forEach((header, index) => {
        leadObject[header] = row[index] || '';
      });
      return leadObject as AnalysedLead;
    });
    
    // Return all leads, not filtering by 'Analysed'
    return leads;
  } catch (error) {
    console.error("Failed to fetch lead generation leads:", error);
    return []; // Return empty array on error to prevent crashes
  }
};


// --- CRM Automation Services ---
export const saveCRMCredentials = async (data: CRMCredentialsPayload): Promise<any> => {
    const response = await fetch(VITE_WEBHOOK_CRM_SAVE_CREDS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return handleResponse(response);
};

export const fetchCRMEvents = async (data: Omit<CRMCredentialsPayload, 'user_email'> & { user_email: string }): Promise<CRMEvent[]> => {
    try {
        const response = await fetch(VITE_WEBHOOK_CRM_FETCH_EVENTS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const events = await handleResponse(response);
        if (!Array.isArray(events)) {
            console.error("CRM events response is not an array:", events);
            return [];
        }
        return events;
    } catch (error) {
        console.error("Failed to fetch CRM events:", error);
        return [];
    }
};

// --- Influencer Research AI Services ---
export const submitInfluencerResearch = async (data: InfluencerResearchRequest): Promise<InfluencerResearchResponse> => {
    const response = await fetch(VITE_WEBHOOK_INFLUENCER_RESEARCH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    return handleResponse(response);
};