
import React, { useState, useEffect, useMemo } from 'react';
import { ICONS } from '../constants';
import * as n8n from '../services/n8nService';
import { AnalysedLead } from '../types';

const Spinner: React.FC<{ fullPage?: boolean; button?: boolean; }> = ({ fullPage = false, button = false }) => (
    <div className={`flex justify-center items-center`}>
        <svg className={`animate-spin ${button ? 'h-5 w-5' : 'h-8 w-8'} text-white`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);

const StatusIndicator: React.FC<{ status: string | undefined }> = ({ status }) => {
  if (status?.toUpperCase() === 'YES') {
    return <span className="text-green-400" title="Yes">✅</span>;
  }
  if (status?.toUpperCase() === 'NO') {
    return <span className="text-red-400" title="No">❌</span>;
  }
  return <span className="text-gray-500" title="Pending">⏳</span>;
};

// Custom Hook for fetching data and calculating stats
const useLeadGenData = () => {
    const [leads, setLeads] = useState<AnalysedLead[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const stats = useMemo(() => {
        if (!leads || leads.length === 0) {
            return { leadsFound: 0, researchComplete: 0, emailsCrafted: 0, emailsSent: 0, followUpsScheduled: 0, responsesReceived: 0, meetingsBooked: 0 };
        }
        const getEmail = (l: AnalysedLead) => l.Email || l['Email Address'];
        const leadsFound = new Set(leads.map(l => getEmail(l)?.trim()).filter(Boolean)).size;
        const researchComplete = leads.filter(l => l.Analysed?.toUpperCase() === 'YES').length;
        const emailsCrafted = leads.filter(l => l['Email#1 Body']?.trim()).length;
        const emailsSent = leads.filter(l => l['Email 1 - Sent']?.toUpperCase() === 'YES').length;
        const followUpsScheduled = leads.filter(l => l['Email 2 - Sent']?.toUpperCase() === 'YES').length + leads.filter(l => l['Email 3 - Sent']?.toUpperCase() === 'YES').length;
        const responsesReceived = leads.filter(l => l.Replied?.toUpperCase() === 'YES').length;
        const meetingsBooked = leads.filter(l => l.Replied?.toUpperCase() === 'YES' && l['Research Report']?.trim()).length;

        return { leadsFound, researchComplete, emailsCrafted, emailsSent, followUpsScheduled, responsesReceived, meetingsBooked };
    }, [leads]);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const data = await n8n.fetchLeadGenLeads();
                setLeads(data);
            } catch (e: any) {
                setError(e.message || "Failed to load lead data from Google Sheets.");
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    return { leads, stats, isLoading, error };
};

const LeadGenerationPage: React.FC = () => {
    const { leads, stats, isLoading, error: dataError } = useLeadGenData();
    const [filters, setFilters] = useState({ email: '', replied: 'all', optedOut: 'all' });
    const [viewReportNotification, setViewReportNotification] = useState<string | null>(null);

    // State for lead gen settings form
    const [settings, setSettings] = useState({ country: '', industry: '', jobTitle: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitNotification, setSubmitNotification] = useState<string | null>(null);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleViewReportClick = () => {
        setViewReportNotification("The AI has sent you your research report. You can view it via your email.");
        setTimeout(() => {
            setViewReportNotification(null);
        }, 5000); // Notification disappears after 5 seconds
    };
    
    const handleSettingsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSettings(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSettingsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitError(null);
        setSubmitNotification(null);

        try {
            await n8n.saveLeadGenSettings({
                ...settings,
                email: 'demo@zulari.app'
            });
            setSubmitNotification('Lead generation started successfully!');
            setSettings({ country: '', industry: '', jobTitle: '' });
        } catch (err: any) {
            setSubmitError(err.message || 'Failed to start lead generation.');
        } finally {
            setIsSubmitting(false);
            setTimeout(() => {
              setSubmitNotification(null);
              setSubmitError(null);
            }, 5000);
        }
    };

    const filteredLeads = useMemo(() => {
        return leads.filter(lead => {
            const email = lead.Email || lead['Email Address'];
            const emailMatch = !filters.email || email?.toLowerCase().includes(filters.email.toLowerCase());
            const repliedMatch = filters.replied === 'all' || (lead.Replied || 'NO').toLowerCase() === filters.replied;
            const optedOutMatch = filters.optedOut === 'all' || (lead['Opted Out'] || 'NO').toLowerCase() === filters.optedOut;
            return emailMatch && repliedMatch && optedOutMatch;
        }).slice(0, 50); // Show top 50 results
    }, [leads, filters]);

    if (isLoading) return <Spinner fullPage />;

    return (
        <div className="space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                    <span className="text-brand-accent">🎯</span>
                    <span>Lead Gen AI Agent Command Panel</span>
                </h1>
                <p className="text-dark-text-secondary">Automated lead generation pipeline status from Google Sheets.</p>
            </header>

            {viewReportNotification && (
                <div className="p-4 bg-green-900/50 border border-green-500 text-green-300 rounded-lg flex items-center gap-4 animate-fade-in">
                    <span className="text-2xl">📧</span>
                    <p>{viewReportNotification}</p>
                </div>
            )}
            
            {/* Lead Gen Settings Form */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">🚀 Start New Lead Generation Campaign</h3>
                <form onSubmit={handleSettingsSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="country" className="block text-sm font-medium text-dark-text-secondary mb-1">Country</label>
                            <input
                                id="country" name="country" placeholder="e.g., Germany, USA"
                                value={settings.country} onChange={handleSettingsChange}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm" required
                            />
                        </div>
                        <div>
                            <label htmlFor="industry" className="block text-sm font-medium text-dark-text-secondary mb-1">Industry</label>
                            <input
                                id="industry" name="industry" placeholder="e.g., SaaS, Cafe"
                                value={settings.industry} onChange={handleSettingsChange}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm" required
                            />
                        </div>
                        <div>
                            <label htmlFor="jobTitle" className="block text-sm font-medium text-dark-text-secondary mb-1">Job Title</label>
                            <input
                                id="jobTitle" name="jobTitle" placeholder="e.g., CEO, CTO, Manager"
                                value={settings.jobTitle} onChange={handleSettingsChange}
                                className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5 text-sm" required
                            />
                        </div>
                    </div>
                    <div>
                        <button type="submit" disabled={isSubmitting}
                            className="w-full md:w-auto flex justify-center items-center bg-brand-primary hover:bg-indigo-500 text-white font-bold py-2.5 px-6 rounded-lg transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
                            {isSubmitting ? <Spinner button /> : 'Start Lead Generation'}
                        </button>
                    </div>
                    {submitNotification && <p className="text-green-400 text-sm">{submitNotification}</p>}
                    {submitError && <p className="text-red-400 text-sm">{submitError}</p>}
                </form>
            </div>


            {dataError && <div className="p-4 bg-red-900/50 border border-red-500 text-red-300 rounded-lg"><strong>Error:</strong> {dataError}</div>}
            
            {stats.meetingsBooked > 0 && (
                <div className="p-4 bg-blue-900/50 border border-blue-500 text-blue-300 rounded-lg flex items-center gap-4">
                    <span className="text-2xl">📩</span>
                    <div>
                        <h3 className="font-bold">Meeting Approvals Sent</h3>
                        <p>Meeting approvals have been sent to your Gmail via our AI Assistant. You’ll be notified if they confirm.</p>
                    </div>
                </div>
            )}

            {/* Agent Pipeline Status */}
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">📦 AI Agent Pipeline Status</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-dark-bg p-4 rounded-lg">
                        <h4 className="font-bold text-brand-accent mb-2">Agent 1: Leads & Research</h4>
                        <p className="flex justify-between"><span>Leads Found:</span> <span>{stats.leadsFound}</span></p>
                        <p className="flex justify-between"><span>Research Complete:</span> <span>{stats.researchComplete}</span></p>
                    </div>
                    <div className="bg-dark-bg p-4 rounded-lg">
                        <h4 className="font-bold text-brand-accent mb-2">Agent 2: Email Crafting</h4>
                        <p className="flex justify-between"><span>Emails Crafted:</span> <span>{stats.emailsCrafted} / {stats.leadsFound}</span></p>
                    </div>
                    <div className="bg-dark-bg p-4 rounded-lg">
                        <h4 className="font-bold text-brand-accent mb-2">Agent 3: Delivery</h4>
                        <p className="flex justify-between"><span>Emails Sent:</span> <span>{stats.emailsSent}</span></p>
                        <p className="flex justify-between"><span>Follow-Ups Sent:</span> <span>{stats.followUpsScheduled}</span></p>
                    </div>
                    <div className="bg-dark-bg p-4 rounded-lg">
                        <h4 className="font-bold text-brand-accent mb-2">Agent 4: Replies & Meetings</h4>
                        <p className="flex justify-between"><span>Responses Received:</span> <span>{stats.responsesReceived}</span></p>
                        <p className="flex justify-between"><span>Meetings Booked:</span> <span>{stats.meetingsBooked}</span></p>
                    </div>
                </div>
            </div>

            {/* Table of Leads */}
            <div className="bg-dark-card border border-dark-border rounded-xl">
                <header className="p-4 border-b border-dark-border">
                    <h3 className="text-lg font-bold text-white mb-4">Leads Overview</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input type="text" name="email" placeholder="Filter by email..." onChange={handleFilterChange} value={filters.email} className="bg-dark-bg border border-dark-border rounded-lg p-2 text-sm" />
                        <select name="replied" onChange={handleFilterChange} value={filters.replied} className="bg-dark-bg border border-dark-border rounded-lg p-2 text-sm">
                            <option value="all">All Replies</option>
                            <option value="yes">Replied: Yes</option>
                            <option value="no">Replied: No</option>
                        </select>
                        <select name="optedOut" onChange={handleFilterChange} value={filters.optedOut} className="bg-dark-bg border border-dark-border rounded-lg p-2 text-sm">
                            <option value="all">All Opt-Outs</option>
                            <option value="yes">Opted Out: Yes</option>
                            <option value="no">Opted Out: No</option>
                        </select>
                    </div>
                </header>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-dark-text-secondary uppercase bg-dark-bg">
                            <tr>
                                <th scope="col" className="px-4 py-3">Email Address</th>
                                <th scope="col" className="px-4 py-3">Job Title</th>
                                <th scope="col" className="px-4 py-3 text-center">Analyzed</th>
                                <th scope="col" className="px-4 py-3 text-center">Email 1 Sent</th>
                                <th scope="col" className="px-4 py-3 text-center">Replied</th>
                                <th scope="col" className="px-4 py-3">Report</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLeads.length > 0 ? filteredLeads.map((lead, idx) => (
                                <tr key={idx} className="border-b border-dark-border last:border-b-0 hover:bg-dark-bg/50">
                                    <td className="px-4 py-3 font-medium text-white truncate max-w-xs">{lead.Email || lead['Email Address']}</td>
                                    <td className="px-4 py-3 text-dark-text-secondary truncate max-w-xs">{lead['Job Title']}</td>
                                    <td className="px-4 py-3 text-center"><StatusIndicator status={lead.Analysed} /></td>
                                    <td className="px-4 py-3 text-center"><StatusIndicator status={lead['Email 1 - Sent']} /></td>
                                    <td className="px-4 py-3 text-center"><StatusIndicator status={lead.Replied} /></td>
                                    <td className="px-4 py-3">
                                        {lead['Research Report'] ? (
                                            <button onClick={handleViewReportClick} className="text-brand-accent hover:underline focus:outline-none">View Report</button>
                                        ) : (
                                            <span className="text-dark-text-secondary">-</span>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="text-center py-16 text-dark-text-secondary">
                                        No leads match the current filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default LeadGenerationPage;