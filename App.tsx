

import React from 'react';
import { HashRouter, Route, Routes, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardPage from './pages/DashboardPage';
import ResearchAgentPage from './pages/ResearchAgentPage';
import WebAssistantServicePage from './pages/WebAssistantServicePage';
import CustomerSupportAIDashboardPage from './pages/CustomerSupportAIDashboardPage';
import SalesAIAgentDashboardPage from './pages/SalesAIAgentDashboardPage';
import LeadGenerationPage from './pages/LeadGenerationPage';
import CRMDashboardPage from './pages/CRMDashboardPage';
import InfluencerResearchPage from './pages/InfluencerResearchPage';

const App: React.FC = () => {
    return (
        <HashRouter>
            <div className="flex h-screen bg-dark-bg text-dark-text">
                <Sidebar />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <Header />
                    <main className="flex-1 overflow-x-hidden overflow-y-auto bg-dark-bg p-4 md:p-8">
                        <Routes>
                            <Route path="/" element={<DashboardPage />} />
                            <Route path="/research-ai" element={<ResearchAgentPage />} />
                            <Route path="/web-ai" element={<WebAssistantServicePage />} />
                            <Route path="/support-ai" element={<CustomerSupportAIDashboardPage />} />
                            <Route path="/sales-ai" element={<SalesAIAgentDashboardPage />} />
                            <Route path="/lead-gen" element={<LeadGenerationPage />} />
                            <Route path="/crm-automation" element={<CRMDashboardPage />} />
                            <Route path="/influencer-research" element={<InfluencerResearchPage />} />
                            <Route path="*" element={<Navigate to="/" />} />
                        </Routes>
                    </main>
                </div>
            </div>
        </HashRouter>
    );
};

export default App;