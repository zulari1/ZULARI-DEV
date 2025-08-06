

import React from 'react';
import ServiceCard from '../components/ServiceCard';
import { ICONS } from '../constants';

const aiServices = [
  {
    title: 'Research AI Agent',
    description: 'Automated market, competitor, and product research reports.',
    icon: ICONS.research,
    link: '/research-ai',
    status: 'available',
  },
  {
    title: 'Web AI Assistant',
    description: 'Control and command a web browsing AI to perform tasks.',
    icon: ICONS.web,
    link: '/web-ai',
    status: 'available',
  },
  {
    title: 'Customer Support AI',
    description: 'Automate responses and manage customer queries.',
    icon: ICONS.support,
    link: '/support-ai',
    status: 'available',
  },
  {
    title: 'Sales AI Agent',
    description: 'Analyze sales data and identify growth opportunities.',
    icon: ICONS.sales,
    link: '/sales-ai',
    status: 'available',
  },
  {
    title: 'Lead Generation System',
    description: 'Identify and qualify potential leads from various sources.',
    icon: ICONS.leads,
    link: '/lead-gen',
    status: 'available',
  },
  {
    title: 'CRM Automation',
    description: 'Integrate and automate tasks within your CRM.',
    icon: ICONS.crm,
    link: '/crm-automation',
    status: 'available',
  },
  {
    title: 'SEO Optimization AI',
    description: 'Analyze and improve your website\'s search engine ranking.',
    icon: ICONS.seo,
    link: '#',
    status: 'coming-soon',
  },
  {
    title: 'Influencer Research AI',
    description: 'Find and vet influencers for marketing campaigns.',
    icon: ICONS.influencer,
    link: '/influencer-research',
    status: 'available',
  },
] as const;

const managementTools = [
    {
        title: 'Custom Solutions',
        description: 'Submit a request for a custom-built AI solution for your business.',
        icon: ICONS.custom,
        link: '#',
        status: 'coming-soon',
    }
] as const;

const DashboardPage: React.FC = () => {
    return (
        <div className="space-y-10">
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">AI Services Dashboard</h1>
                <p className="text-dark-text-secondary">Welcome, Demo User. Select an AI service to get started.</p>
            </div>

            <section>
                <h2 className="text-2xl font-bold text-white mb-5 border-b-2 border-dark-border pb-2">Available AI Services</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {aiServices.filter(s => s.status === 'available').map(service => (
                        <ServiceCard key={service.title} {...service} />
                    ))}
                </div>
            </section>
            
            <section>
                <h2 className="text-2xl font-bold text-white mb-5 border-b-2 border-dark-border pb-2">Upcoming Services & Tools</h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...aiServices.filter(s => s.status !== 'available'), ...managementTools].map(service => (
                        <ServiceCard key={service.title} {...service} />
                    ))}
                </div>
            </section>
        </div>
    );
};

export default DashboardPage;