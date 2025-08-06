

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ICONS } from '../constants';
import { ResearchHistoryItem, GeneratedReport } from '../types';
import { submitResearchRequest, getResearchHistory, emailReport } from '../services/n8nService';

const PROGRESS_MESSAGES = [
    'Initializing parameters...',                 // 0-14s
    'Connecting to data sources...',              // 15-29s
    'Gathering market data...',                   // 30-44s
    'Filtering irrelevant information...',        // 45-59s
    'Enriching data with external sources...',    // 60-74s
    'Analyzing competitor landscape...',          // 75-89s
    'Cross-referencing industry benchmarks...',   // 90-104s
    'Building predictive models...',              // 105-119s
    'Validating data accuracy...',                // 120-134s
    'Synthesizing key insights...',               // 135-149s
    'Compiling preliminary findings...',          // 150-164s
    'Generating data visualizations...',          // 165-179s
    'Creating executive summary...',              // 180-194s
    'Structuring the final report...',            // 195-209s
    'Adding citations and sources...',            // 210-224s
    'Formatting for readability...',              // 225-239s
    'Performing quality checks...',               // 240-254s
    'Finalizing documentation...',                // 255-269s
    'Preparing for delivery...',                  // 270-284s
    'Almost ready...',                            // 285-299s
];

const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
};

const formatResearchDate = (dateString: string): string => {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            return dateString; // Return original string if date is invalid
        }
        
        const datePart = new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        }).format(date);

        const timePart = new Intl.DateTimeFormat('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).format(date);

        return `${datePart} – ${timePart}`;
    } catch (e) {
        console.error('Failed to format date:', dateString, e);
        return dateString; // Fallback to original string on error
    }
};


const ResearchAgentPage: React.FC = () => {
    // Mock user data since Auth0 is removed
    const user = { email: 'demo@zulari.app' };
    
    // Form state
    const [topic, setTopic] = useState<string>('');
    const [researchType, setResearchType] = useState<string>('Market Analysis');
    const [depth, setDepth] = useState<number>(3);
    const [urgency, setUrgency] = useState<string>('Standard');

    // UI state
    const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(true);
    const [isResearching, setIsResearching] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [notification, setNotification] = useState<string | null>(null);
    const [countdown, setCountdown] = useState<number>(300);
    const [progressMessage, setProgressMessage] = useState<string>('');

    // Data state
    const [researchHistory, setResearchHistory] = useState<ResearchHistoryItem[]>([]);
    const [generatedReport, setGeneratedReport] = useState<GeneratedReport | null>(null);
    
    // Refs for intervals
    const timerRef = useRef<number | null>(null);

    const stopResearchProcess = useCallback(() => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
        setIsResearching(false);
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => stopResearchProcess();
    }, [stopResearchProcess]);


    const fetchHistory = useCallback(async () => {
        if (user?.email) {
            setIsHistoryLoading(true);
            try {
                const history = await getResearchHistory(user.email);
                setResearchHistory(history || []);
            } catch (err: any) {
                setError(err.message || 'Failed to fetch research history.');
                setResearchHistory([]);
            } finally {
                setIsHistoryLoading(false);
            }
        }
    }, [user?.email]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);
    
    const handleResearchSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!topic || !user?.email || isResearching) return;

        setError(null);
        setNotification(null);
        setGeneratedReport(null);
        setIsResearching(true);
        setCountdown(300);
        setProgressMessage(PROGRESS_MESSAGES[0]);
        
        let baselineHistory: ResearchHistoryItem[] = [];

        try {
            // 1. Fetch the absolute latest history to get a reliable baseline
            baselineHistory = await getResearchHistory(user.email);
            
            // 2. Submit the request. We don't need the response, just that it succeeds.
            await submitResearchRequest({
                email: user.email,
                topic,
                type: researchType,
                depth,
                urgency,
            });

            // 3. Update UI immediately with a temporary item added to the fresh baseline history
            const tempInProgressItem: ResearchHistoryItem = {
                report_id: `temp-${Date.now()}`,
                title: topic,
                status: 'in_progress',
                completed_at: 'Processing...',
            };
            setResearchHistory([tempInProgressItem, ...baselineHistory]);
            
            // Reset form immediately
            setTopic('');
            setResearchType('Market Analysis');
            setDepth(3);
            setUrgency('Standard');

            let localCountdown = 300;

            // 4. Start timer for countdown, messages, and polling
            timerRef.current = window.setInterval(async () => {
                localCountdown -= 1;
                setCountdown(localCountdown);

                const messageIndex = Math.floor((300 - localCountdown) / 15);
                if (PROGRESS_MESSAGES[messageIndex] && PROGRESS_MESSAGES[messageIndex] !== progressMessage) {
                    setProgressMessage(PROGRESS_MESSAGES[messageIndex]);
                }

                // Poll for report every 15 seconds
                if (localCountdown % 15 === 0 || localCountdown <= 0) {
                     try {
                        const updatedHistory = await getResearchHistory(user.email);
                        // The logic to find the new report is now more robust.
                        // It compares against the baseline history we captured before submitting.
                        const newReport = updatedHistory.find(newItem => 
                            !baselineHistory.some(oldItem => oldItem.report_id === newItem.report_id)
                        );

                        if (newReport) {
                            stopResearchProcess();
                            setGeneratedReport({
                                topic: newReport.title,
                                pdfUrl: newReport.pdf_url!,
                                reportText: `Your detailed report for "${newReport.title}" is ready.`,
                            });
                            setResearchHistory(updatedHistory);
                            setNotification('Research complete!');
                            return; 
                        }
                    } catch(err) {
                        console.error("Polling failed:", err);
                    }
                }

                if (localCountdown <= 0) {
                    stopResearchProcess();
                    setError('Could not find the generated report after 5 minutes. Please check the history later.');
                    setResearchHistory(baselineHistory); // Revert UI to the state before we added the temp item
                }

            }, 1000);

        } catch (err: any) {
            stopResearchProcess();
            setError(err.message || 'Failed to submit research request. The server might be offline or unreachable.');
            // Revert UI state to the last known good history
            setResearchHistory(baselineHistory);
        }
    };

    const handleEmailReport = async (item: ResearchHistoryItem) => {
        if(!user?.email || !item.report_id || !item.pdf_url) return;
        setNotification(null);
        setError(null);
        try {
            await emailReport(user.email, item.report_id, item.pdf_url);
            setNotification('Report has been re-sent to your email.');
             setTimeout(() => setNotification(null), 4000);
        } catch (err: any) {
             setError(`Failed to email report: ${err.message}`);
             setTimeout(() => setError(null), 4000);
        }
    };
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* Left Column: Form */}
            <div className="lg:col-span-1 space-y-6">
                <div className="bg-dark-card p-6 rounded-xl border border-dark-border">
                    <h2 className="text-xl font-bold text-white mb-4">New Research Request</h2>
                    <form onSubmit={handleResearchSubmit} className="space-y-4">
                        {/* Topic Input */}
                        <div>
                            <label htmlFor="topic" className="block text-sm font-medium text-dark-text-secondary mb-1">Research Topic</label>
                            <input
                                type="text" id="topic" value={topic} onChange={(e) => setTopic(e.target.value)}
                                placeholder="e.g., 'Competitor Pricing Research'"
                                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors"
                                disabled={isResearching} />
                        </div>
                        {/* Type Select */}
                        <div>
                            <label htmlFor="type" className="block text-sm font-medium text-dark-text-secondary mb-1">Research Type</label>
                            <select id="type" value={researchType} onChange={(e) => setResearchType(e.target.value)}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors" disabled={isResearching}>
                                <option>Market Analysis</option>
                                <option>Competitor Analysis</option>
                                <option>Product Deep Dive</option>
                            </select>
                        </div>
                        {/* Depth Slider */}
                         <div>
                            <label htmlFor="depth" className="block text-sm font-medium text-dark-text-secondary mb-1">Depth Level: <span className="font-bold text-brand-accent">{depth}</span></label>
                            <input
                                type="range" id="depth" min="1" max="5" value={depth} onChange={(e) => setDepth(Number(e.target.value))}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-brand-primary" disabled={isResearching} />
                        </div>
                        {/* Urgency Select */}
                         <div>
                            <label htmlFor="urgency" className="block text-sm font-medium text-dark-text-secondary mb-1">Urgency</label>
                            <select id="urgency" value={urgency} onChange={(e) => setUrgency(e.target.value)}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors" disabled={isResearching}>
                                <option>Standard</option>
                                <option>High</option>
                                <option>Critical</option>
                            </select>
                        </div>
                        {/* Submit Button */}
                        <button type="submit" disabled={isResearching || !topic}
                            className="w-full flex justify-center items-center bg-brand-primary hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
                             {isResearching ? (
                                <span className="font-mono">Researching... ({formatTime(countdown)})</span>
                            ) : 'Start Research'}
                        </button>
                    </form>
                    {error && <p className="text-red-400 mt-4 text-sm">{error}</p>}
                    {notification && <p className="text-green-400 mt-4 text-sm">{notification}</p>}
                </div>
            </div>

            {/* Right Column: Results & History */}
            <div className="lg:col-span-2 bg-dark-card p-6 rounded-xl border border-dark-border min-h-[500px]">
                 <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-white">Research History</h2>
                    <a 
                        href="https://docs.google.com/spreadsheets/d/1OW6j3CLq9QqWZaXRM5ugG41eyXUByeDDoTrS6fy5vco/edit?usp=sharing" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="inline-flex items-center justify-center gap-2 bg-dark-bg hover:bg-dark-border border border-dark-border text-white font-bold py-2 px-3 rounded-lg transition-colors text-sm"
                    >
                        {ICONS.googleSheets}
                        <span>Review in Sheets</span>
                    </a>
                 </div>
                 
                 {isHistoryLoading ? (
                    <div className="flex items-center justify-center h-64"><p className="animate-pulse">Loading history...</p></div>
                 ) : (
                    <div className="space-y-4 max-h-[calc(100vh-250px)] overflow-y-auto pr-2">
                        {generatedReport && (
                            <div className="p-4 bg-green-900/50 rounded-lg border border-green-500/50">
                                <h3 className="font-bold text-white text-lg mb-2">Report Generated: {generatedReport.topic}</h3>
                                <p className="text-dark-text-secondary mb-4 text-sm">{generatedReport.reportText}</p>
                                <div className="flex flex-wrap items-center gap-4">
                                    <a 
                                        href={generatedReport.pdfUrl}
                                        download={`Zulari-AI-Report-${generatedReport.topic.replace(/\s+/g, '-')}.pdf`}
                                        className="inline-flex items-center gap-2 bg-brand-primary hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                                        {ICONS.pdf} <span>Download PDF Report</span>
                                    </a>
                                    <div className="flex items-center gap-2 text-sm text-green-300">
                                         {ICONS.email}
                                         <span>Also sent to your email.</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {researchHistory.length === 0 && !isHistoryLoading && !isResearching &&(
                            <div className="text-center py-16">
                                <p className="text-dark-text-secondary">❌ No research history found yet.</p>
                            </div>
                        )}

                        {researchHistory.map(item => (
                            item.status === 'in_progress' ? (
                                <div key={item.report_id} className="p-4 bg-slate-800 rounded-lg border border-brand-primary/50">
                                    <div className="flex items-center gap-4 mb-3">
                                        <svg className="animate-spin h-5 w-5 text-brand-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <div>
                                            <p className="font-semibold text-white">{item.title}</p>
                                            <p className="text-xs text-brand-accent font-mono">{progressMessage}</p>
                                        </div>
                                        <div className="ml-auto text-sm font-mono text-dark-text-secondary">{formatTime(countdown)}</div>
                                    </div>
                                    <div className="w-full bg-slate-700 rounded-full h-1.5">
                                        <div className="bg-brand-primary h-1.5 rounded-full transition-all duration-500" style={{ width: `${((300 - countdown) / 300) * 100}%` }}></div>
                                    </div>
                                </div>
                            ) : (
                                <div key={item.report_id} className="p-4 bg-slate-900 rounded-lg border border-dark-border">
                                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                                        <div className="flex-1">
                                            <p className="font-semibold text-white">{item.title}</p>
                                            <div className="flex items-center flex-wrap gap-x-4 text-xs text-dark-text-secondary mt-1">
                                                <span className="flex items-center gap-1 text-green-400">✅ <span className="text-dark-text-secondary">Completed on {formatResearchDate(item.completed_at)}</span></span>
                                            </div>
                                        </div>
                                        {item.pdf_url && (
                                            <div className="flex items-center space-x-2 flex-shrink-0">
                                                <a href={item.pdf_url} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-1 text-sm bg-dark-border hover:bg-brand-primary text-white font-semibold py-1.5 px-3 rounded-md transition-colors">
                                                    {ICONS.pdf} <span>View</span>
                                                </a>
                                                <button onClick={() => handleEmailReport(item)} className="flex items-center space-x-1 text-sm bg-dark-border hover:bg-brand-secondary text-white font-semibold py-1.5 px-3 rounded-md transition-colors">
                                                    {ICONS.email} <span>Email</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        ))}
                    </div>
                 )}
            </div>
        </div>
    );
};

export default ResearchAgentPage;