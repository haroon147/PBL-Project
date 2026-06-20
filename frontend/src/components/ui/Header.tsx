import React, { useState } from 'react';
import { LogOut, ChevronDown, User } from 'lucide-react';

interface HeaderProps {
  title: string;
  user: any;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, user, onLogout }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  return (
    <header className="bg-white border-b border-gray-200 shadow-sm py-4 px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-800">{title}</h1>
        
        <div className="relative">
          <button
            onClick={toggleDropdown}
            className="flex items-center space-x-3 focus:outline-none group"
          >
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <User className="h-5 w-5 text-blue-700" />
            </div>

            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-700">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>

            <ChevronDown
              size={16}
              className={`text-gray-500 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setDropdownOpen(false)}
              />

              <div className="absolute right-0 z-20 mt-2 w-48 bg-white rounded-md shadow-lg py-1 border border-gray-200 origin-top-right animate-slideDown">
                <div className="px-4 py-3 border-b md:hidden">
                  <p className="text-sm font-medium text-gray-700">{user?.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                </div>

                <button
                  onClick={onLogout}
                  className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
                >
                  <LogOut size={16} className="mr-2" />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;