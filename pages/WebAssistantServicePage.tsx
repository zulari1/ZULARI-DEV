

import React, { useState, useEffect, useCallback, FormEvent, ReactNode } from 'react';
import { ICONS } from '../constants';
import { WebAIConfig, WebAIHistoryItem, WebAITrainingData, WebAISearchQuery, WebAISearchResult } from '../types';
import { checkWebAIAccess, getWebAIHistory, updateWebAIConfig, trainWebAI, searchWebAI } from '../services/n8nService';

// A local, self-contained collapsible card component for UI organization
const CollapsibleCard: React.FC<{ title: string; icon: ReactNode; children: ReactNode }> = ({ title, icon, children }) => {
    const [isOpen, setIsOpen] = useState(true);
    return (
        <div className="bg-dark-card border border-dark-border rounded-xl">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-4 bg-slate-900/50 rounded-t-xl"
                aria-expanded={isOpen}
            >
                <div className="flex items-center gap-3">
                    <span className="text-brand-accent">{icon}</span>
                    <h2 className="text-lg font-bold text-white">{title}</h2>
                </div>
                <svg className={`w-6 h-6 text-dark-text-secondary transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && <div className="p-6">{children}</div>}
        </div>
    );
};

// A simple spinner component
const Spinner: React.FC = () => (
    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);


const WebAssistantServicePage: React.FC = () => {
    // Mock user for local development
    const user = { email: 'demo@zulari.app' };

    // UI & Access State
    const [accessState, setAccessState] = useState<{ granted: boolean; message: string; driveUrl: string | null }>({ granted: false, message: 'Checking access...', driveUrl: null });
    const [isCheckingAccess, setIsCheckingAccess] = useState(true);
    const [loadingStates, setLoadingStates] = useState({ config: false, train: false, search: false });
    const [error, setError] = useState<string | null>(null);
    const [notification, setNotification] = useState<string | null>(null);

    // Feature State
    const [config, setConfig] = useState<Omit<WebAIConfig, 'email'>>({ assistantName: '', welcomeMessage: '', tone: 'Friendly', responseType: 'Detailed' });
    const [trainingContent, setTrainingContent] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResult, setSearchResult] = useState<WebAISearchResult | null>(null);
    const [history, setHistory] = useState<WebAIHistoryItem[]>([]);

    const showNotification = (message: string) => {
        setNotification(message);
        setTimeout(() => setNotification(null), 4000);
    };

    // Data Fetching
    const verifyAccess = useCallback(async () => {
        // This function is kept for easy re-activation of the access check in the future.
        setIsCheckingAccess(true);
        try {
            const response = await checkWebAIAccess(user.email);
            setAccessState({ granted: response.access, message: response.message || (response.access ? 'Access granted.' : 'Access denied.'), driveUrl: response.drive_url || null });
        } catch (err: any) {
            setAccessState({ granted: false, message: 'Failed to verify access. The backend might be offline.', driveUrl: null });
        } finally {
            setIsCheckingAccess(false);
        }
    }, [user.email]);

    const fetchHistory = useCallback(async () => {
        try {
            const historyData = await getWebAIHistory(user.email);
            setHistory(historyData);
        } catch (err) {
            console.error('Failed to fetch history:', err);
        }
    }, [user.email]);

    useEffect(() => {
        // verifyAccess(); // Temporarily disabled as per user request.

        // Bypassing access check to allow development without a live webhook.
        // Access is granted automatically.
        setIsCheckingAccess(false);
        setAccessState({
            granted: true,
            message: 'Access granted in development mode.',
            // A placeholder URL is provided so the "View Stored Docs" button is visible for UI review.
            driveUrl: 'https://docs.google.com/spreadsheets/d/1OW6j3CLq9QqWZaXRM5ugG41eyXUByeDDoTrS6fy5vco/edit?usp=sharing'
        });
    }, []); // Empty dependency array ensures this runs only once.

    useEffect(() => {
        if (accessState.granted) {
            fetchHistory();
            const intervalId = setInterval(fetchHistory, 60000); // Refresh history every minute
            return () => clearInterval(intervalId); // Cleanup on component unmount
        }
    }, [accessState.granted, fetchHistory]);
    
    // Handlers
    const handleConfigSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoadingStates(prev => ({ ...prev, config: true }));
        setError(null);
        try {
            await updateWebAIConfig({ ...config, email: user.email });
            showNotification('Configuration updated successfully!');
        } catch (err: any) {
            setError(`Failed to update config: ${err.message}`);
        } finally {
            setLoadingStates(prev => ({ ...prev, config: false }));
        }
    };

    const handleTrainSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!trainingContent) return;
        setLoadingStates(prev => ({ ...prev, train: true }));
        setError(null);
        try {
            const trainingData: WebAITrainingData = {
                email: user.email,
                type: trainingContent.startsWith('http') ? 'url' : 'text',
                content: trainingContent,
            };
            await trainWebAI(trainingData);
            showNotification('Training data submitted successfully!');
            setTrainingContent('');
            // Optionally, re-fetch history or other data here if training affects it immediately
        } catch (err: any) {
            setError(`Failed to submit training data: ${err.message}`);
        } finally {
            setLoadingStates(prev => ({ ...prev, train: false }));
        }
    };

    const handleSearchSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!searchQuery) return;
        setLoadingStates(prev => ({ ...prev, search: true }));
        setSearchResult(null);
        setError(null);
        try {
            const responseData = await searchWebAI({ email: user.email, query: searchQuery });
            // The webhook returns an object like { "AI RESPONSE": "..." }
            setSearchResult({ query: searchQuery, response: responseData['AI RESPONSE'] || "No response text found." });
            setSearchQuery('');
            fetchHistory(); // Refresh history after a new search
        } catch (err: any) {
            setError(`Search failed: ${err.message}`);
        } finally {
            setLoadingStates(prev => ({ ...prev, search: false }));
        }
    };

    if (isCheckingAccess) {
        return (
            <div className="flex items-center justify-center h-full">
                <Spinner />
                <p className="ml-4 text-lg">{accessState.message}</p>
            </div>
        );
    }

    if (!accessState.granted) {
        return (
             <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="p-5 bg-red-900/50 rounded-full text-red-400 mb-6">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Access Denied</h2>
                <p className="text-dark-text-secondary max-w-md">{accessState.message}</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                     <h1 className="text-3xl font-bold text-white">Web AI Assistant Dashboard</h1>
                     <p className="text-dark-text-secondary">Configure, train, and interact with your personal Web Assistant.</p>
                </div>
                {accessState.driveUrl && (
                     <a href={accessState.driveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-brand-primary hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        {ICONS.drive}
                        <span>View Stored Docs</span>
                    </a>
                )}
            </div>

            {/* Notifications and Errors */}
            {notification && <div className="p-3 bg-green-900/50 border border-green-500 text-green-300 rounded-lg">{notification}</div>}
            {error && <div className="p-3 bg-red-900/50 border border-red-500 text-red-400 rounded-lg">{error}</div>}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Left Column */}
                <div className="space-y-8">
                    {/* Configuration */}
                    <CollapsibleCard title="Assistant Configuration" icon={ICONS.custom}>
                       <form onSubmit={handleConfigSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-dark-text-secondary mb-1">Assistant Name</label>
                                <input type="text" value={config.assistantName} onChange={e => setConfig(c => ({ ...c, assistantName: e.target.value }))} placeholder="My Web Assistant" className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-dark-text-secondary mb-1">Welcome Message</label>
                                <input type="text" value={config.welcomeMessage} onChange={e => setConfig(c => ({ ...c, welcomeMessage: e.target.value }))} placeholder="How can I help you today?" className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-dark-text-secondary mb-1">Tone/Style</label>
                                    <select value={config.tone} onChange={e => setConfig(c => ({ ...c, tone: e.target.value }))} className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5">
                                        <option>Friendly</option>
                                        <option>Formal</option>
                                        <option>Humorous</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-dark-text-secondary mb-1">Response Type</label>
                                    <select value={config.responseType} onChange={e => setConfig(c => ({ ...c, responseType: e.target.value }))} className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5">
                                        <option>Detailed</option>
                                        <option>Short</option>
                                        <option>Bullet Points</option>
                                    </select>
                                </div>
                            </div>
                            <button type="submit" disabled={loadingStates.config} className="w-full flex justify-center items-center bg-brand-primary hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg disabled:bg-slate-600">
                                {loadingStates.config ? <Spinner /> : 'Save Configuration'}
                            </button>
                        </form>
                    </CollapsibleCard>
                    
                     {/* Training */}
                    <CollapsibleCard title="Train With New Documents" icon={ICONS.training}>
                        <form onSubmit={handleTrainSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-dark-text-secondary mb-1">Paste Google Doc URL or Text Content</label>
                                <textarea value={trainingContent} onChange={e => setTrainingContent(e.target.value)} rows={4} placeholder="https://docs.google.com/document/d/..." className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5" />
                                <div className="flex justify-end mt-2">
                                    <a 
                                        href="https://docs.google.com/spreadsheets/d/1UAQp_5An-2u6J3LGXKArglphQwZVxr8q0ZTGCLPtlwc/edit?usp=sharing" 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="inline-flex items-center gap-1.5 text-xs text-dark-text-secondary hover:text-brand-accent transition-colors"
                                    >
                                        {ICONS.googleSheets}
                                        <span>Check training data</span>
                                    </a>
                                </div>
                            </div>
                            <button type="submit" disabled={loadingStates.train || !trainingContent} className="w-full flex justify-center items-center bg-brand-secondary hover:bg-emerald-500 text-white font-bold py-2 px-4 rounded-lg disabled:bg-slate-600">
                                {loadingStates.train ? <Spinner /> : 'Submit for Training'}
                            </button>
                        </form>
                    </CollapsibleCard>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                     {/* Search */}
                     <CollapsibleCard title="Search Trained Knowledge" icon={ICONS.chat}>
                        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 mb-4">
                           <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Ask your assistant a question..." className="flex-grow bg-dark-bg border border-dark-border rounded-lg p-2.5" />
                           <button type="submit" disabled={loadingStates.search || !searchQuery} className="p-2.5 bg-brand-primary hover:bg-indigo-500 text-white rounded-lg disabled:bg-slate-600">
                                {loadingStates.search ? <Spinner /> : <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>}
                           </button>
                        </form>
                        {loadingStates.search && <div className="text-center p-4">Loading response...</div>}
                        {searchResult && (
                             <div className="space-y-3">
                                 <div className="p-3 bg-slate-900 rounded-lg text-right">
                                     <p className="font-semibold text-white">You</p>
                                     <p className="text-sm text-dark-text-secondary">{searchResult.query}</p>
                                 </div>
                                  <div className="p-3 bg-brand-primary/20 rounded-lg border border-brand-primary/50">
                                     <p className="font-semibold text-brand-accent">Web AI Assistant</p>
                                     <p className="text-sm text-dark-text whitespace-pre-wrap">{searchResult.response}</p>
                                 </div>
                             </div>
                        )}
                    </CollapsibleCard>

                    {/* History */}
                    <CollapsibleCard title="Interaction History" icon={ICONS.history}>
                       <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                           {history.length > 0 ? history.map((item, index) => (
                                <div key={`${item.timestamp}-${index}`} className="p-4 bg-slate-900/70 rounded-lg text-sm">
                                    <div className="flex flex-wrap items-center justify-between text-xs text-dark-text-secondary gap-x-4 gap-y-1">
                                        <p className="flex items-center gap-2">
                                            <span role="img" aria-label="calendar">📅</span>
                                            <span>{new Date(item.timestamp).toLocaleDateString()} — {item.assistantName}</span>
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <span role="img" aria-label="user">👤</span>
                                            <span>{item.userEmail}</span>
                                        </p>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-dark-border space-y-2">
                                        <p className="flex items-start gap-3">
                                            <span className="font-bold text-brand-accent pt-1" role="img" aria-label="user message">💬</span>
                                            <blockquote className="text-white not-italic">{item.userMessage}</blockquote>
                                        </p>
                                        <p className="flex items-start gap-3">
                                            <span className="font-bold text-green-400 pt-1" role="img" aria-label="ai response">🤖</span>
                                            <blockquote className="text-dark-text-secondary whitespace-pre-wrap not-italic">{item.aiResponse}</blockquote>
                                        </p>
                                    </div>
                                </div>
                            )) : (
                                <p className="text-dark-text-secondary text-center py-4">No history found.</p>
                            )}
                       </div>
                    </CollapsibleCard>
                </div>
            </div>
        </div>
    );
};

export default WebAssistantServicePage;