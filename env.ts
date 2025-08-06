// env.ts
// This file centralizes environment variables for the application.
// WORKAROUND: In a real-world scenario, these values should come from a secure
// environment configuration (e.g., .env file processed by a build tool like Vite),
// not be hardcoded. This approach is used here because the execution environment
// does not support `import.meta.env` or `process.env`.

export const VITE_WEBHOOK_SUBMIT = 'https://zolari.app.n8n.cloud/webhook-test/submit-research';
export const VITE_WEBHOOK_GET_HISTORY = 'https://zolari.app.n8n.cloud/webhook/RESEARCH_RESULTS';
export const VITE_WEBHOOK_GMAIL = 'https://zolari.app.n8n.cloud/webhook-test/gmail';

// Deep Research AI - As per PRD
export const VITE_DEEP_RESEARCH_SHEET_ID = '1OW6j3CLq9QqWZaXRM5ugG41eyXUByeDDoTrS6fy5vco';

// Web AI Assistant Webhooks
export const VITE_WEBHOOK_WEB_AI_CHECK_ACCESS = 'https://zolari.app.n8n.cloud/webhook-test/check-access';
export const VITE_WEBHOOK_WEB_AI_CONFIG = 'https://zolari.app.n8n.cloud/webhook-test/web-ai-config';
export const VITE_WEBHOOK_WEB_AI_TRAIN = 'https://zolari.app.n8n.cloud/webhook-test/web-ai-train';
export const VITE_WEBHOOK_WEB_AI_SEARCH = 'https://zolari.app.n8n.cloud/webhook-test/web-ai-search';
export const VITE_WEB_AI_HISTORY_SHEET_ID = '1Nieiv-km16vpacbgu9fZkPnj0AB1lbF-w4s9dZjiYjI';

// Customer Support AI
export const VITE_SUPPORT_SHEET_ID = '1XKclyo82sQ49Tx2ZJhGT81EyHNd1s-H4-BR-6jp7L8M';
export const VITE_WEBHOOK_SUPPORT_SETTINGS_SAVE = 'https://zolari.app.n8n.cloud/webhook-test/support-settings-save';
export const VITE_SUPPORT_CONVERSATIONS_SHEET_ID = '1XKclyo82sQ49Tx2ZJhGT81EyHNd1s-H4-BR-6jp7L8M';
export const VITE_WEBHOOK_SUPPORT_AI_TRAIN = 'https://zolari.app.n8n.cloud/webhook-test/TRAIN_CUSTUMOR_AI';


// Sales AI Agent
export const VITE_GOOGLE_API_KEY = 'AIzaSyA4XlhMDF3Ft4eLzIf1K1B_mNB9cxSbpB0';
export const VITE_SHEET_ID = '1HyrglwXe9ddkPviY_VTJPw9b4oHnQrdPe2rReg7p37Q';
export const VITE_WEBHOOK_SALES_AI_TRAIN = 'https://zolari.app.n8n.cloud/webhook-test/TRAIN_CUSTUMOR_AI';

// Lead Generation System
export const VITE_LEADGEN_SHEET_ID = '12pMEMtJMhwMNfDN8MPUYJQR_9B2BEmCG-2hKw_fcbOA';
export const VITE_WEBHOOK_LEADGEN_SETTINGS = 'https://zolari.app.n8n.cloud/webhook-test/leadgen/settings';
export const VITE_RESEARCH_SHEET_ID = '1f17Nk09znGFR-3YYt4Wggq_gyIQsDm9GLygx2jhtypc';

// CRM Automation
export const VITE_WEBHOOK_CRM_SAVE_CREDS = 'https://zolari.app.n8n.cloud/webhook-test/crm/save_credentials';
export const VITE_WEBHOOK_CRM_FETCH_EVENTS = 'https://zolari.app.n8n.cloud/webhook-test/crm/fetch_events';

// Influencer Research AI
export const VITE_WEBHOOK_INFLUENCER_RESEARCH = 'https://zolari.app.n8n.cloud/webhook-test/submit-influencer';