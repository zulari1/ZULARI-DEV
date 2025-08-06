

import React, { useState, useEffect, useCallback, FormEvent, useMemo } from 'react';
import { ICONS } from '../constants';
import { SupportConversation, SupportStats, SupportSettings, SupportAITrainingPayload } from '../types';
import * as n8n from '../services/n8nService';

// Reusable UI Components
const Spinner: React.FC<{ fullPage?: boolean; button?: boolean }> = ({ fullPage = false, button = false }) => (
    <div className={`flex justify-center items-center ${fullPage ? 'h-screen' : ''}`}>
        <svg className={`animate-spin ${button ? 'h-5 w-5' : 'h-8 w-8'} text-white`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);

const ReviewModal = ({ onClose }: { onClose: () => void }) => {
    // Close modal if escape key is pressed
    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
           if (event.key === 'Escape') {
              onClose();
           }
        };
        window.addEventListener('keydown', handleEsc);
        return () => {
           window.removeEventListener('keydown', handleEsc);
        };
    }, [onClose]);

    return (
        <div 
            className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 animate-fade-in"
            onClick={onClose} // Close on overlay click
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-dark-card border border-dark-border rounded-xl p-8 max-w-md text-center"
                onClick={e => e.stopPropagation()} // Prevent closing when clicking inside the modal
            >
                <div className="text-4xl mb-4">📩</div>
                <h3 className="text-lg font-bold text-white mb-2">Request Sent to Email</h3>
                <p className="text-dark-text-secondary">
                    Your request has been sent to your email.
                    Please check your inbox to review the conversation.
                </p>
            </div>
        </div>
    );
};

// Custom Hook for Data Fetching
const useCustomerSupportData = () => {
    const [stats, setStats] = useState<SupportStats | null>(null);
    const [conversations, setConversations] = useState<SupportConversation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        try {
            const [statsData, convosData] = await Promise.all([
                n8n.getSupportStats(),
                n8n.getSupportConversations(),
            ]);
            setStats(statsData);
            setConversations(convosData);
            setError(null);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch dashboard data.');
            console.error("Dashboard refresh failed:", err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        const intervalId = setInterval(fetchData, 300000); // Refresh every 5 minutes
        return () => clearInterval(intervalId);
    }, [fetchData]);

    return { stats, conversations, isLoading, error, refetch: fetchData };
};

const CustomerSupportAIDashboardPage: React.FC = () => {
    const user = { email: 'demo@zulari.app' };
    const { stats, conversations, isLoading, error } = useCustomerSupportData();

    // Local state for interactive settings
    const [interactiveSettings, setInteractiveSettings] = useState({
        autoReply: true,
        reviewMode: false,
        languages: ['English', 'Spanish'],
    });
    const [isSaving, setIsSaving] = useState(false);
    const [saveStatus, setSaveStatus] = useState<{type: 'success' | 'error', message: string} | null>(null);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    
    // State for Knowledge Base training
    const [trainingContent, setTrainingContent] = useState('');
    const [isTraining, setIsTraining] = useState(false);
    const [trainingStatus, setTrainingStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const availableLanguages = ['English', 'Spanish', 'French', 'Mandarin', 'Hindi'];

    const handleLanguageToggle = (lang: string) => {
        setInteractiveSettings(prev => {
            const newLangs = prev.languages.includes(lang)
                ? prev.languages.filter(l => l !== lang)
                : [...prev.languages, lang];
            return { ...prev, languages: newLangs };
        });
    };

    const handleSaveSettings = async (e: FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setSaveStatus(null);
        try {
            await n8n.saveSupportSettings({ ...interactiveSettings, email: user.email });
            setSaveStatus({ type: 'success', message: 'Settings saved successfully!' });
        } catch(err: any) {
            setSaveStatus({ type: 'error', message: err.message || 'Failed to save settings.' });
        } finally {
            setIsSaving(false);
            setTimeout(() => setSaveStatus(null), 4000);
        }
    };

    const handleTrainSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!trainingContent.trim()) return;

        setIsTraining(true);
        setTrainingStatus(null);
        
        try {
            const payload: SupportAITrainingPayload = {
                email: user.email,
                content: trainingContent,
            };
            
            await n8n.trainSupportAI(payload);
            setTrainingStatus({ type: 'success', message: 'Training data submitted!' });
            setTrainingContent('');

        } catch (err: any) {
            setTrainingStatus({ type: 'error', message: err.message || 'Failed to submit training data.' });
        } finally {
            setIsTraining(false);
            setTimeout(() => setTrainingStatus(null), 5000);
        }
    };
    
    const statusOrderMap: Record<SupportConversation['status'], number> = {
        review: 1,
        resolved: 2,
        escalated: 3,
        live: 4,
    };

    const sortedConversations = useMemo(() => {
        return [...conversations].sort((a, b) => statusOrderMap[a.status] - statusOrderMap[b.status]);
    }, [conversations]);


    if (isLoading) {
        return <Spinner fullPage />;
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center">
                 <div className="p-5 bg-red-900/50 rounded-full text-red-400 mb-6">{ICONS.error}</div>
                <h2 className="text-2xl font-bold text-white mb-2">Failed to Load Dashboard</h2>
                <p className="text-dark-text-secondary max-w-md">{error}</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                    <span className="text-brand-accent">{ICONS.chat}</span>
                    <span>Customer Support AI Control Center</span>
                </h1>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">{ICONS.stats} Today's Stats</h3>
                    <ul className="space-y-2 text-dark-text-secondary">
                        <li className="flex justify-between"><span>Conversations:</span> <span className="font-mono text-white">{stats?.conversations ?? 'N/A'}</span></li>
                        <li className="flex justify-between"><span>Auto-resolved:</span> <span className="font-mono text-white">{stats?.autoResolved ?? 'N/A'}%</span></li>
                        <li className="flex justify-between"><span>Escalated:</span> <span className="font-mono text-white">{stats?.escalated ?? 'N/A'}%</span></li>
                        <li className="flex justify-between"><span>Satisfaction:</span> <span className="font-mono text-white">{stats?.satisfaction ?? 'N/A'}/5</span></li>
                    </ul>
                </div>
                
                <form onSubmit={handleSaveSettings} className="bg-dark-card border border-dark-border rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">{ICONS.custom} Settings</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <label className="text-dark-text-secondary">Auto-reply</label>
                            <button type="button" onClick={() => setInteractiveSettings(s => ({...s, autoReply: !s.autoReply}))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${interactiveSettings.autoReply ? 'bg-brand-primary' : 'bg-slate-600'}`}>
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${interactiveSettings.autoReply ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                        </div>
                        <div className="flex items-center justify-between">
                             <label className="text-dark-text-secondary">Review Mode</label>
                            <button type="button" onClick={() => setInteractiveSettings(s => ({...s, reviewMode: !s.reviewMode}))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${interactiveSettings.reviewMode ? 'bg-brand-primary' : 'bg-slate-600'}`}>
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${interactiveSettings.reviewMode ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                        </div>
                        <div>
                            <label className="block text-dark-text-secondary mb-2">Languages</label>
                            <div className="flex flex-wrap gap-2">
                                {availableLanguages.map(lang => (
                                    <button type="button" key={lang} onClick={() => handleLanguageToggle(lang)} className={`px-3 py-1 text-sm rounded-full transition-colors ${interactiveSettings.languages.includes(lang) ? 'bg-brand-accent text-dark-bg font-semibold' : 'bg-dark-bg hover:bg-dark-border'}`}>
                                        {lang}
                                    </button>
                                ))}
                            </div>
                        </div>
                         <button type="submit" disabled={isSaving} className="w-full flex justify-center items-center bg-brand-primary hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg disabled:bg-slate-600">
                           {isSaving ? <Spinner button /> : 'Save Settings'}
                        </button>
                         {saveStatus && <p className={`text-xs text-center ${saveStatus.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>{saveStatus.message}</p>}
                    </div>
                </form>
                
                <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">{ICONS.knowledgeBase} Knowledge Base</h3>
                    <div className="text-center">
                        <p className="text-3xl font-bold text-white">23</p>
                        <p className="text-dark-text-secondary text-sm">documents stored</p>
                    </div>
                    
                    <form onSubmit={handleTrainSubmit} className="mt-4 border-t border-dark-border pt-4 space-y-3">
                        <label htmlFor="training-content" className="block text-sm font-medium text-dark-text-secondary">Train with new content</label>
                        <textarea
                            id="training-content"
                            rows={4}
                            value={trainingContent}
                            onChange={(e) => setTrainingContent(e.target.value)}
                            placeholder="Paste text or a Google Docs URL..."
                            className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors"
                            disabled={isTraining}
                        />
                        
                        <button
                            type="submit"
                            disabled={isTraining || !trainingContent.trim()}
                            className="w-full flex justify-center items-center bg-brand-secondary hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded-lg transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed"
                        >
                            {isTraining ? <Spinner button /> : "Train AI"}
                        </button>
                        
                        {trainingStatus && (
                            <p className={`mt-2 text-xs text-center ${trainingStatus.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                                {trainingStatus.message}
                            </p>
                        )}
                    </form>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-dark-card border border-dark-border rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4">Live Conversations</h3>
                    <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                        {sortedConversations.length === 0 ? (
                            <div className="flex justify-center items-center h-full py-16 text-dark-text-secondary">
                                <p>No active conversations requiring attention.</p>
                            </div>
                        ) : (
                            sortedConversations.map(convo => {
                                const icon = convo.status === 'review' ? '🟡' : '✅';
                                const actionText = convo.status === 'review' ? '[REVIEW]' : '[RESOLVED]';
                                const actionClass = convo.status === 'review' 
                                    ? "bg-dark-border hover:bg-yellow-500 text-white"
                                    : "text-dark-text-secondary";
        
                                return (
                                    <div key={convo.id} className="bg-slate-900 rounded-lg p-3 flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3 flex-grow min-w-0">
                                            <span>{icon}</span>
                                            <p className="font-semibold text-white truncate">
                                                {convo.customerName} - <span className="text-dark-text-secondary font-normal">{convo.topic}</span>
                                            </p>
                                        </div>
                                        <div className="flex-shrink-0">
                                            {convo.status === 'review' ? (
                                                <button onClick={() => setIsReviewModalOpen(true)} className={`text-sm font-semibold py-1 px-3 rounded-md transition-colors ${actionClass}`}>
                                                    {actionText}
                                                </button>
                                            ) : (
                                                <span className={`text-sm font-semibold ${actionClass}`}>
                                                    {actionText}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                <div className="bg-dark-card border border-dark-border rounded-xl p-6 text-center flex flex-col justify-center">
                    <span className="text-brand-accent mx-auto">{ICONS.sales}</span>
                    <h3 className="text-lg font-bold text-white mt-2">Performance Trends</h3>
                    <p className="text-dark-text-secondary text-sm my-2">Track resolution times & satisfaction over time.</p>
                    <button className="w-full bg-brand-primary hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg transition-colors mt-2">
                        View Report
                    </button>
                </div>
            </div>
            {isReviewModalOpen && <ReviewModal onClose={() => setIsReviewModalOpen(false)} />}
        </div>
    );
};

export default CustomerSupportAIDashboardPage;