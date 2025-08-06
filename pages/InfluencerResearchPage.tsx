
import React, { useState } from 'react';
import { ICONS } from '../constants';
import * as n8n from '../services/n8nService';
import { InfluencerResearchResponse, SimilarInfluencer } from '../types';

const Spinner: React.FC = () => (
    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const formatFollowers = (count: number): string => {
    if (!count) return 'N/A';
    if (count >= 1000000) {
        return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
        return `${(count / 1000).toFixed(0)}K`;
    }
    return String(count);
};

const ResultCard: React.FC<{ result: InfluencerResearchResponse }> = ({ result }) => (
    <div className="bg-dark-card border border-dark-border rounded-xl mt-8 animate-fade-in">
        <div className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-dark-border pb-4 mb-4">
                <div>
                    <p className="text-dark-text-secondary text-sm">AI Analysis for</p>
                    <a href={result.profile_url} target="_blank" rel="noopener noreferrer" className="text-2xl font-bold text-white hover:text-brand-accent transition-colors">
                        @{result.username}
                    </a>
                </div>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-base font-bold ${result.should_collaborate ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    <span>{result.should_collaborate ? '✅' : '❌'}</span>
                    <span>{result.should_collaborate ? 'Collaboration Recommended' : 'Not Recommended'}</span>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-white mb-2">Reasoning</h3>
                <p className="text-dark-text-secondary">{result.reason}</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center mt-6 border-t border-dark-border pt-6">
                <div>
                    <p className="text-2xl font-bold text-brand-accent">{formatFollowers(result.follower_count)}</p>
                    <p className="text-sm text-dark-text-secondary">Followers</p>
                </div>
                 <div>
                    <p className="text-2xl font-bold text-brand-accent">{result.engagement_rate || 'N/A'}</p>
                    <p className="text-sm text-dark-text-secondary">Engagement</p>
                </div>
                 <div>
                    <p className="text-2xl font-bold text-brand-accent">{result.location || 'N/A'}</p>
                    <p className="text-sm text-dark-text-secondary">Location</p>
                </div>
            </div>
        </div>

        <div className="bg-dark-bg rounded-b-xl px-6 py-4">
             <h3 className="text-base font-semibold text-white mb-3">Similar Influencers to Explore</h3>
             <div className="flex flex-wrap gap-3">
                 {result.similar_influencers.map(inf => (
                     <a 
                        href={inf.profile_url} 
                        key={inf.username} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="bg-dark-border hover:bg-brand-primary text-dark-text-secondary hover:text-white text-sm font-mono px-3 py-1 rounded-full transition-colors"
                     >
                         @{inf.username}
                     </a>
                 ))}
             </div>
        </div>
    </div>
);


const InfluencerResearchPage: React.FC = () => {
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<InfluencerResearchResponse | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await n8n.submitInfluencerResearch({ username_or_url: input });
            setResult(response);
        } catch (err: any) {
            setError(err.message || "Failed to fetch influencer data. The webhook might be offline or the username is invalid.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <header className="text-center">
                <span className="text-5xl">{ICONS.influencer}</span>
                <h1 className="text-4xl font-bold text-white mt-4">Influencer Research AI</h1>
                <p className="text-lg text-dark-text-secondary mt-2">
                    Enter an Instagram username or profile URL to get an AI-powered analysis and collaboration recommendation.
                </p>
            </header>

            <form onSubmit={handleSubmit} className="mt-8 flex items-center gap-2 max-w-2xl mx-auto">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="@username or https://instagram.com/username"
                    className="flex-grow bg-dark-card border border-dark-border rounded-lg p-3 text-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors disabled:opacity-50"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    className="bg-brand-primary hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-lg transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed flex items-center justify-center h-[52px] w-[180px]"
                    disabled={isLoading || !input.trim()}
                >
                    {isLoading ? <Spinner /> : 'Analyze'}
                </button>
            </form>
            
            <div className="mt-6 min-h-[50px]">
                {isLoading && (
                    <div className="flex justify-center items-center gap-3 text-dark-text-secondary">
                        <Spinner />
                        <p>Analyzing profile... this may take a moment.</p>
                    </div>
                )}
                {error && (
                    <div className="p-4 bg-red-900/50 border border-red-500 text-red-300 rounded-lg text-center">
                        <strong>Error:</strong> {error}
                    </div>
                )}
                {result && <ResultCard result={result} />}
            </div>
        </div>
    );
};

export default InfluencerResearchPage;
