

import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ICONS } from '../constants';

const Sidebar: React.FC = () => {
    const location = useLocation();

    const services = [
      { name: 'Research AI', path: '/research-ai', icon: ICONS.research },
      { name: 'Web AI Assistant', path: '/web-ai', icon: ICONS.web },
      { name: 'Customer Support AI', path: '/support-ai', icon: ICONS.support },
      { name: 'Sales AI Agent', path: '/sales-ai', icon: ICONS.sales },
      { name: 'Lead Generation', path: '/lead-gen', icon: ICONS.leads },
      { name: 'CRM Automation', path: '/crm-automation', icon: ICONS.crm },
      { name: 'Influencer Research', path: '/influencer-research', icon: ICONS.influencer },
    ];

    return (
        <div className="hidden md:flex w-64 bg-dark-card border-r border-dark-border flex-shrink-0 p-4 flex-col">
            <div className="flex items-center mb-8">
                <span className="text-brand-accent mr-2">{ICONS.rocket}</span>
                <h1 className="text-xl font-bold text-white">Zulari AI</h1>
            </div>
            <nav className="flex-1 space-y-2">
                 <NavLink 
                    to="/" 
                    end
                    className={({ isActive }) => `flex items-center p-3 my-1 rounded-lg transition-colors duration-200 ${isActive ? 'bg-brand-primary text-white' : 'text-dark-text-secondary hover:bg-dark-border hover:text-dark-text'}`}
                  >
                    <span className="mr-4">{ICONS.dashboard}</span>
                    Dashboard
                </NavLink>

                <h3 className="px-3 pt-4 pb-2 text-xs font-bold uppercase text-dark-text-secondary tracking-wider">AI Services</h3>
                {services.map(service => (
                     <NavLink 
                        key={service.name}
                        to={service.path} 
                        className={({ isActive }) => `flex items-center p-3 my-1 rounded-lg transition-colors duration-200 ${isActive ? 'bg-dark-border text-white' : 'text-dark-text-secondary hover:bg-dark-border hover:text-dark-text'}`}
                      >
                        <span className="mr-4 w-6 h-6 flex items-center justify-center">{service.icon}</span>
                        {service.name}
                    </NavLink>
                ))}
            </nav>
            <div className="mt-auto">
                 <div className="p-4 bg-slate-900 rounded-lg text-center">
                    <h3 className="font-bold text-white">Need Help?</h3>
                    <p className="text-sm text-dark-text-secondary mt-2">Contact our support team for any questions about your research.</p>
                    <button className="mt-4 w-full bg-brand-secondary hover:bg-brand-primary text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        Contact Support
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;