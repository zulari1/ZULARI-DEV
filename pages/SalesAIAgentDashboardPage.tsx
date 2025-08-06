


import React, { useState, useEffect, useCallback, useRef } from 'react';
import * as n8n from '../services/n8nService';
import { SalesInboxStats, SalesMeetingStats, SalesPendingApproval, SalesPipelineMetrics, SalesMaterials, SalesAITrainingPayload } from '../types';
import { ICONS } from '../constants';

const REFRESH_INTERVAL = 3600000; // 60 minutes

// --- Reusable UI Component ---
const Spinner: React.FC<{ fullPage?: boolean; button?: boolean; }> = ({ fullPage = false, button = false }) => (
    <div className={`flex justify-center items-center ${fullPage ? 'h-screen' : ''}`}>
        <svg className={`animate-spin ${button ? 'h-5 w-5' : 'h-8 w-8'} text-brand-primary`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);

// --- Custom Hook for Data Fetching ---
const useSalesDashboardData = () => {
    const [inboxStats, setInboxStats] = useState<SalesInboxStats | null>(null);
    const [meetingStats, setMeetingStats] = useState<SalesMeetingStats | null>(null);
    const [pendingApprovals, setPendingApprovals] = useState<SalesPendingApproval[]>([]);
    const [pipelineMetrics, setPipelineMetrics] = useState<SalesPipelineMetrics | null>(null);
    const [salesMaterials, setSalesMaterials] = useState<SalesMaterials | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        try {
            const [inbox, meetings, approvals, pipeline, materials] = await Promise.all([
                n8n.getSalesInboxStats(),
                n8n.getSalesMeetingStats(),
                n8n.getSalesPendingApprovals(),
                n8n.getSalesPipelineMetrics(),
                n8n.getSalesMaterials()
            ]);
            setInboxStats(inbox);
            setMeetingStats(meetings);
            setPendingApprovals(approvals);
            setPipelineMetrics(pipeline);
            setSalesMaterials(materials);
        } catch (err: any) {
             setError(err.message || 'Failed to fetch dashboard data. The backend may be offline.');
             console.error("Dashboard refresh failed:", err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        const intervalId = setInterval(fetchData, REFRESH_INTERVAL);
        return () => clearInterval(intervalId);
    }, [fetchData]);

    return { 
        inboxStats, meetingStats, pendingApprovals, pipelineMetrics, salesMaterials, 
        isLoading, error 
    };
};

const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(value);

// --- Main Page Component ---
const SalesAIAgentDashboardPage: React.FC = () => {
    const user = { email: 'demo@zulari.app' };
    const { 
        inboxStats, meetingStats, pendingApprovals, pipelineMetrics, salesMaterials, 
        isLoading, error 
    } = useSalesDashboardData();
    
    // State for the new training form
    const [trainingContent, setTrainingContent] = useState('');
    const [isTraining, setIsTraining] = useState(false);
    const [trainingStatus, setTrainingStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    // State for the email notification
    const [emailNotification, setEmailNotification] = useState<string | null>(null);

    const handleSendApprovalEmail = () => {
        setEmailNotification("Your AI assistant has drafted a message and is awaiting your command! An email with options to approve, decline, or modify has been teleported to your inbox.");
        setTimeout(() => {
            setEmailNotification(null);
        }, 6000); // Hide after 6 seconds
    };

    const handleTrainSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!trainingContent.trim()) return;

        setIsTraining(true);
        setTrainingStatus(null);
        
        try {
            const payload: SalesAITrainingPayload = {
                email: user.email,
                content: trainingContent,
            };
            
            await n8n.trainSalesAI(payload);
            setTrainingStatus({ type: 'success', message: 'Training data submitted successfully!' });
            setTrainingContent('');

        } catch (err: any) {
            setTrainingStatus({ type: 'error', message: err.message || 'Failed to submit training data.' });
        } finally {
            setIsTraining(false);
            setTimeout(() => setTrainingStatus(null), 5000);
        }
    };

    if (isLoading) {
        return <Spinner fullPage={true} />;
    }

    return (
        <div className="space-y-8">
            {emailNotification && (
                <div className="fixed top-24 right-8 z-50 p-4 max-w-sm bg-brand-secondary rounded-lg shadow-lg text-white">
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 pt-0.5 text-white">
                            {React.cloneElement(ICONS.email, { className: "h-6 w-6" })}
                        </div>
                        <div>
                            <p className="font-bold">Action Required!</p>
                            <p className="text-sm">{emailNotification}</p>
                        </div>
                    </div>
                </div>
            )}
            <header>
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                    <span className="text-brand-accent">🎯</span>
                    <span>Sales AI Agent Command Panel</span>
                </h1>
                <p className="text-dark-text-secondary">Read-only dashboard with data refreshed hourly.</p>
            </header>

            {error && (
                 <div className="p-4 bg-red-900/50 border border-red-500 text-red-300 rounded-lg">
                    <strong>Error:</strong> {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Inbox Scanning */}
                <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4">📧 Inbox Scanning</h3>
                    <ul className="space-y-2 text-dark-text text-sm">
                        <li>• <span className="text-dark-text-secondary">{inboxStats?.emails_processed ?? 'N/A'} emails processed</span></li>
                        <li>• <span className="text-dark-text-secondary">{inboxStats?.opportunities_found ?? 'N/A'} opportunities found</span></li>
                        <li className="font-semibold text-brand-accent">• <span className="text-dark-text-secondary font-normal">{inboxStats?.needs_approval ?? 'N/A'} need your approval</span></li>
                    </ul>
                </div>

                {/* Meetings Booked */}
                <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4">🗓️ Meetings Booked</h3>
                     <ul className="space-y-2 text-dark-text text-sm">
                        <li>• <span className="text-dark-text-secondary">{meetingStats?.meetings_today ?? 'N/A'} meetings today</span></li>
                        <li>• <span className="text-dark-text-secondary">{meetingStats?.pending_meetings ?? 'N/A'} pending approval</span></li>
                        <li className="font-semibold text-brand-accent">• <span className="text-dark-text-secondary font-normal">{formatCurrency(meetingStats?.potential_value ?? 0)} potential value</span></li>
                    </ul>
                </div>

                {/* Pending Approvals */}
                <div className="md:col-span-2 bg-dark-card border border-dark-border rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4">⏳ Pending Approvals</h3>
                    {pendingApprovals.length > 0 ? (
                        <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                            {pendingApprovals.map((item, index) => (
                                <div key={index} className="bg-dark-bg border border-dark-border rounded-lg p-4">
                                    <p className="font-semibold text-white">🏢 {item.company}</p>
                                    <ul className="space-y-1 mt-2 text-sm">
                                        {item.deal_value != null && item.deal_value > 0 && (
                                            <li><span className="font-mono text-lg">💰</span> <span className="text-dark-text-secondary">Potential deal:</span> {formatCurrency(item.deal_value)}</li>
                                        )}
                                        <li>
                                            <span className="font-mono text-lg">📅</span> 
                                            <span className="text-dark-text-secondary">{[item.purpose, item.meeting_time].filter(Boolean).join(' ')}</span>
                                        </li>
                                    </ul>
                                    <div className="mt-4">
                                        <button
                                            onClick={handleSendApprovalEmail}
                                            className="inline-flex items-center gap-2 text-sm bg-brand-primary hover:bg-indigo-500 text-white font-semibold py-1.5 px-4 rounded-md transition-colors"
                                        >
                                            {ICONS.email}
                                            <span>Take Action via Email</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                         <p className="text-center text-dark-text-secondary py-8">No items pending approval.</p>
                    )}
                </div>

                {/* Sales Pipeline */}
                <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                    <h3 className="text-lg font-bold text-white mb-4">📊 Sales Pipeline</h3>
                     <ul className="space-y-2 text-dark-text text-sm">
                        <li>• <span className="text-dark-text-secondary">{pipelineMetrics?.active_prospects ?? 'N/A'} active prospects</span></li>
                        <li>• <span className="text-dark-text-secondary">{formatCurrency(pipelineMetrics?.pipeline_value ?? 0)} total pipeline</span></li>
                        <li className="font-semibold text-brand-accent">• <span className="text-dark-text-secondary font-normal">{pipelineMetrics?.close_rate ?? 0}% close rate</span></li>
                    </ul>
                </div>

                {/* Sales Materials & Training */}
                <div className="bg-dark-card border border-dark-border rounded-xl p-6 flex flex-col">
                    <div className="flex-grow">
                        <h3 className="text-lg font-bold text-white mb-4">📄 Sales Materials</h3>
                        <ul className="space-y-2 text-dark-text text-sm">
                           <li>• <span className="text-dark-text-secondary">Proposals ({salesMaterials?.proposals ?? 'N/A'})</span></li>
                           <li>• <span className="text-dark-text-secondary">Pricing sheets ({salesMaterials?.pricing_sheets ?? 'N/A'})</span></li>
                           <li>• <span className="text-dark-text-secondary">Case studies ({salesMaterials?.case_studies ?? 'N/A'})</span></li>
                        </ul>
                    </div>
                     <div className="mt-6 border-t border-dark-border pt-4">
                        <h4 className="text-base font-bold text-white mb-3">⚡️ Train Your Sales AI</h4>
                        <p className="text-xs text-dark-text-secondary mb-4">Provide new sales scripts, product updates, or competitor info by pasting text or a Google Docs URL below.</p>
                        
                        <form onSubmit={handleTrainSubmit} className="space-y-3">
                            <textarea
                                rows={4}
                                value={trainingContent}
                                onChange={(e) => setTrainingContent(e.target.value)}
                                placeholder="Paste text content or a Google Docs URL here..."
                                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors"
                                disabled={isTraining}
                            />
                            
                            <button
                                type="submit"
                                disabled={isTraining || !trainingContent.trim()}
                                className="w-full flex justify-center items-center bg-brand-secondary hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded-lg transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed"
                            >
                                {isTraining ? <Spinner button={true} /> : "Train Sales AI"}
                            </button>
                            
                            {trainingStatus && (
                                <p className={`mt-2 text-xs text-center ${trainingStatus.type === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                                    {trainingStatus.message}
                                </p>
                            )}
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SalesAIAgentDashboardPage;