import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BookOpen, 
  LayoutDashboard, 
  Users, 
  FileSpreadsheet, 
  ClipboardCheck, 
  BarChart4, 
  ChevronLeft, 
  GraduationCap, 
  Menu
} from 'lucide-react';

interface Route {
  path: string;
  name: string;
  component: React.ComponentType;
}

interface SidebarProps {
  routes: Route[];
  userRole: 'admin' | 'teacher';
}

const Sidebar: React.FC<SidebarProps> = ({ routes, userRole }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const getIcon = (name: string) => {
    switch (name.toLowerCase()) {
      case 'dashboard':
        return <LayoutDashboard size={20} />;
      case 'manage teachers':
        return <Users size={20} />;
      case 'project assignment':
        return <ClipboardCheck size={20} />;
      case 'reports':
        return <BarChart4 size={20} />;
      case 'student management':
        return <GraduationCap size={20} />;
      case 'evaluation measures':
        return <FileSpreadsheet size={20} />;
      case 'evaluate students':
        return <ClipboardCheck size={20} />;
      case 'results':
        return <BarChart4 size={20} />;
      default:
        return <LayoutDashboard size={20} />;
    }
  };

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const toggleMobile = () => {
    setMobileOpen(!mobileOpen);
  };

  const basePath = userRole === 'admin' ? '/admin' : '/teacher';

  return (
    <>
      {/* Mobile Menu Button */}
      <button 
        onClick={toggleMobile}
        className="md:hidden fixed top-3 left-3 z-30 p-2 rounded-md bg-white shadow-md text-gray-700"
      >
        <Menu size={24} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="md:hidden fixed inset-0 z-20 bg-black bg-opacity-50"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`bg-white border-r border-gray-200 z-30 transition-all duration-300 ease-in-out
                   ${collapsed ? 'w-20' : 'w-64'}
                   ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
                   md:translate-x-0 fixed md:relative h-full`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center transition-transform duration-300 hover:rotate-6">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
            {!collapsed && (
              <span className="text-xl font-semibold">PBL System</span>
            )}
          </div>
          <button
            onClick={toggleSidebar}
            className="p-1 rounded-full hover:bg-gray-100 hidden md:block transition-colors active:scale-90"
          >
            <ChevronLeft size={18} className={`transform transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Nav Links */}
        <nav className="mt-6 px-2">
          <div className="space-y-1">
            {routes.map((route) => {
              const isActive = location.pathname === `${basePath}/${route.path}`;
              return (
                <Link
                  key={route.path}
                  to={`${basePath}/${route.path}`}
                  className={`relative flex items-center py-3 px-3 rounded-md transition-all duration-200
                             ${isActive
                               ? 'bg-blue-50 text-blue-700'
                               : 'text-gray-700 hover:bg-gray-100 hover:translate-x-0.5'}`}
                  onClick={() => setMobileOpen(false)}
                >
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r bg-blue-600 animate-fadeIn" />
                  )}
                  <div className="flex items-center">
                    <span className={`mr-3 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}>
                      {getIcon(route.name)}
                    </span>
                    {!collapsed && <span>{route.name}</span>}
                  </div>
                </Link>
              );
            })}
          </div>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;