import React from 'react';
import { ICONS } from '../constants';

const Header: React.FC = () => {
    // Mock user since Auth0 is removed
    const user = {
        name: 'Demo User',
        email: 'demo@zulari.app',
        picture: null
    };

    const handleLogout = () => {
        console.log("Logout action is disabled.");
    };

    return (
        <header className="flex-shrink-0 bg-dark-card border-b border-dark-border p-4 flex justify-end items-center">
            <div className="flex items-center space-x-6">
                <button className="relative text-dark-text-secondary hover:text-white">
                    <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full border-2 border-dark-card"></span>
                    {ICONS.bell}
                </button>
                <div className="flex items-center space-x-3">
                    {user?.picture ? (
                        <img src={user.picture} alt={user.name || 'User profile'} className="h-10 w-10 rounded-full" />
                    ) : (
                        <div className="p-2 bg-brand-primary rounded-full text-white h-10 w-10 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        </div>
                    )}
                     <div>
                        <p className="font-semibold text-sm text-white">{user?.name || 'User'}</p>
                        <p className="text-xs text-dark-text-secondary">{user?.email}</p>
                    </div>
                </div>
                 <button 
                    onClick={handleLogout}
                    className="flex items-center space-x-2 bg-dark-bg hover:bg-dark-border text-dark-text-secondary font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                    <span>Logout</span>
                    {ICONS.logout}
                </button>
            </div>
        </header>
    );
};

export default Header;