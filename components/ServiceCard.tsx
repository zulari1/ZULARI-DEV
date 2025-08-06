
import React from 'react';
import { Link } from 'react-router-dom';

interface ServiceCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    link: string;
    status: 'available' | 'coming-soon';
}

const ServiceCard: React.FC<ServiceCardProps> = ({ title, description, icon, link, status }) => {
  const isAvailable = status === 'available';

  const content = (
    <div 
        className={`bg-dark-card border border-dark-border rounded-xl p-6 flex flex-col h-full transition-all duration-300 group ${isAvailable ? 'hover:border-brand-primary hover:shadow-lg hover:shadow-brand-primary/10 cursor-pointer' : 'opacity-60'}`}
        aria-label={title}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 bg-dark-bg rounded-lg text-brand-accent">{icon}</div>
        {isAvailable ? 
          <span className="text-xs font-bold uppercase text-green-400 bg-green-900/50 px-2 py-1 rounded-full">Available</span> : 
          <span className="text-xs font-bold uppercase text-yellow-400 bg-yellow-900/50 px-2 py-1 rounded-full">🚧 Coming Soon</span>}
      </div>
      <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
      <p className="text-sm text-dark-text-secondary flex-grow">{description}</p>
      {isAvailable && (
        <div className="mt-6">
          <span className="font-semibold text-brand-primary group-hover:text-brand-accent transition-colors">
            Launch Agent &rarr;
          </span>
        </div>
      )}
    </div>
  );

  return isAvailable ? <Link to={link}>{content}</Link> : <div>{content}</div>;
};

export default ServiceCard;