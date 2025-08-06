
import React, { useState, useEffect, useCallback, useMemo, FormEvent } from 'react';
import { ICONS } from '../constants';
import * as n8n from '../services/n8nService';
import { CRMPlatform, CRMCredentialsPayload, CRMEvent, CRMEventType } from '../types';

const CRM_CREDS_STORAGE_KEY = 'zulari-crm-credentials';

const Spinner: React.FC<{ button?: boolean }> = ({ button = false }) => (
    <div className={`flex justify-center items-center`}>
        <svg className={`animate-spin ${button ? 'h-5 w-5' : 'h-8 w-8'} text-white`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);

const CRMDashboardPage: React.FC = () => {
    const user = { email: 'demo@zulari.app' };

    // State for credentials and connection
    const [platform, setPlatform] = useState<CRMPlatform>('shopify');
    const [apiKey, setApiKey] = useState('');
    const [savedCreds, setSavedCreds] = useState<{ platform: CRMPlatform; apiKey: string } | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // State for events and data display
    const [events, setEvents] = useState<CRMEvent[]>([]);
    const [isLoadingEvents, setIsLoadingEvents] = useState(false);
    const [eventFilter, setEventFilter] = useState<CRMEventType | 'all'>('all');

    // Generic error and notification state
    const [error, setError] = useState<string | null>(null);
    const [notification, setNotification] = useState<string | null>(null);

    const showNotification = (message: string) => {
        setNotification(message);
        setTimeout(() => setNotification(null), 4000);
    };

    const fetchEvents = useCallback(async (creds: { platform: CRMPlatform; apiKey: string }) => {
        setIsLoadingEvents(true);
        setError(null);
        try {
            const fetchedEvents = await n8n.fetchCRMEvents({
                platform: creds.platform,
                api_key: creds.apiKey,
                user_email: user.email,
            });
            setEvents(fetchedEvents.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
        } catch (err: any) {
            setError(err.message || 'Failed to fetch CRM events.');
        } finally {
            setIsLoadingEvents(false);
        }
    }, [user.email]);

    useEffect(() => {
        try {
            const storedCreds = localStorage.getItem(CRM_CREDS_STORAGE_KEY);
            if (storedCreds) {
                const parsedCreds = JSON.parse(storedCreds);
                setSavedCreds(parsedCreds);
                fetchEvents(parsedCreds);
            }
        } catch (e) {
            console.error("Failed to parse stored credentials", e);
            localStorage.removeItem(CRM_CREDS_STORAGE_KEY);
        }
    }, [fetchEvents]);
    
    const handleSaveAndConnect = async (e: FormEvent) => {
        e.preventDefault();
        if (!apiKey) {
            setError("API Key is required.");
            return;
        }
        setIsSaving(true);
        setError(null);
        try {
            await n8n.saveCRMCredentials({
                platform,
                api_key: apiKey,
                user_email: user.email,
            });
            
            const newCreds = { platform, apiKey };
            localStorage.setItem(CRM_CREDS_STORAGE_KEY, JSON.stringify(newCreds));
            setSavedCreds(newCreds);
            showNotification('Credentials saved successfully! Fetching events...');
            fetchEvents(newCreds);
        } catch (err: any) {
            setError(err.message || "Failed to save credentials.");
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleDisconnect = () => {
        localStorage.removeItem(CRM_CREDS_STORAGE_KEY);
        setSavedCreds(null);
        setApiKey('');
        setEvents([]);
        setError(null);
        showNotification("Disconnected from CRM successfully.");
    };

    const filteredEvents = useMemo(() => {
        if (eventFilter === 'all') return events;
        return events.filter(event => event.event === eventFilter);
    }, [events, eventFilter]);
    
    const EventIcon = ({ event }: { event: CRMEventType }) => {
        const iconMap = {
            signup: ICONS.email,
            login: ICONS.logout,
            abandoned_cart: ICONS.cart,
        };
        return <span className="text-dark-text-secondary">{iconMap[event] || null}</span>;
    };

    const renderSetupForm = () => (
        <div className="max-w-md mx-auto bg-dark-card border border-dark-border rounded-xl p-8 mt-8">
            <h2 className="text-xl font-bold text-white mb-1">Connect your CRM</h2>
            <p className="text-dark-text-secondary mb-6">Select your platform and enter your API key to get started.</p>
            <form onSubmit={handleSaveAndConnect} className="space-y-4">
                <div>
                    <label htmlFor="platform" className="block text-sm font-medium text-dark-text-secondary mb-1">CRM Platform</label>
                    <select id="platform" value={platform} onChange={e => setPlatform(e.target.value as CRMPlatform)} className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5">
                        <option value="shopify">Shopify</option>
                        <option value="woocommerce">WooCommerce</option>
                        <option value="bigcommerce">BigCommerce</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                 <div>
                    <label htmlFor="apiKey" className="block text-sm font-medium text-dark-text-secondary mb-1">API Key / Access Token</label>
                    <input id="apiKey" type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="••••••••••••••••••••••••" className="w-full bg-dark-bg border border-dark-border rounded-lg p-2.5" />
                </div>
                 <button type="submit" disabled={isSaving} className="w-full flex justify-center items-center bg-brand-primary hover:bg-indigo-500 text-white font-bold py-2.5 px-4 rounded-lg disabled:bg-slate-600">
                    {isSaving ? <Spinner button /> : 'Save & Connect'}
                </button>
            </form>
        </div>
    );
    
    const renderEventDashboard = () => (
        <div className="bg-dark-card border border-dark-border rounded-xl mt-8">
            <header className="p-4 flex flex-col sm:flex-row justify-between items-center border-b border-dark-border gap-4">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold text-white">Customer Activity Log</h2>
                    <span className="text-xs font-bold uppercase text-green-400 bg-green-900/50 px-2 py-1 rounded-full capitalize">{savedCreds?.platform} Connected</span>
                </div>
                 <div className="flex items-center gap-2">
                     <select value={eventFilter} onChange={e => setEventFilter(e.target.value as any)} className="bg-dark-bg border border-dark-border rounded-lg p-2 text-sm">
                        <option value="all">All Events</option>
                        <option value="signup">Signups</option>
                        <option value="login">Logins</option>
                        <option value="abandoned_cart">Abandoned Carts</option>
                     </select>
                     <button onClick={() => fetchEvents(savedCreds!)} disabled={isLoadingEvents} className="p-2 bg-dark-bg hover:bg-dark-border border border-dark-border rounded-lg transition-colors disabled:opacity-50">
                        {isLoadingEvents ? <Spinner button/> : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h5M20 20v-5h-5M20 4h-5v5M4 20h5v-5" /></svg>}
                     </button>
                     <button onClick={handleDisconnect} className="text-sm bg-red-500/20 text-red-300 hover:bg-red-500/40 font-bold py-2 px-3 rounded-md transition-colors">Disconnect</button>
                 </div>
            </header>
            <main className="p-4">
                {isLoadingEvents && events.length === 0 ? <Spinner/> :
                 filteredEvents.length === 0 ? <p className="text-center text-dark-text-secondary py-16">No events found for the selected filter.</p> :
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-dark-text-secondary uppercase bg-dark-bg">
                            <tr>
                                <th scope="col" className="px-4 py-2 rounded-l-lg">Timestamp</th>
                                <th scope="col" className="px-4 py-2">Customer</th>
                                <th scope="col" className="px-4 py-2 rounded-r-lg">Event</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEvents.map((event, idx) => (
                                <tr key={idx} className="border-b border-dark-border last:border-b-0 hover:bg-dark-bg/50">
                                    <td className="px-4 py-3 font-mono text-dark-text-secondary">{new Date(event.timestamp).toLocaleString()}</td>
                                    <td className="px-4 py-3 font-medium text-white">{event.customer_name}</td>
                                    <td className="px-4 py-3 capitalize flex items-center gap-2">
                                        <EventIcon event={event.event} />
                                        <span>{event.event.replace('_', ' ')}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
                }
            </main>
        </div>
    );

    return (
        <div className="space-y-4">
            <header>
                 <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                    <span className="text-brand-accent">{ICONS.crm}</span>
                    <span>CRM Automation Dashboard</span>
                </h1>
                <p className="text-dark-text-secondary">Connect your store to see real-time customer events.</p>
            </header>

            {notification && <div className="p-3 bg-green-900/50 border border-green-500 text-green-300 rounded-lg">{notification}</div>}
            {error && <div className="p-3 bg-red-900/50 border border-red-500 text-red-400 rounded-lg">{error}</div>}
            
            {savedCreds ? renderEventDashboard() : renderSetupForm()}
        </div>
    );
};

export default CRMDashboardPage;