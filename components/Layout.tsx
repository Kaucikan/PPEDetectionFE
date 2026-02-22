
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '' },
    { id: 'live', label: 'Live Monitor', icon: '' },
    { id: 'upload', label: 'Manual Check', icon: '' },
    { id: 'logs', label: 'Violation Logs', icon: '' },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 white-500 rounded-lg flex items-center justify-center font-bold text-xl">
            <img className="rounded-sm" src="logo.png"></img>
          </div>
          <span className="text-xl font-bold tracking-tight">IronThrone</span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activeTab === item.id
                  ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-slate-800 rounded-xl p-4 text-xs">
            <p className="text-slate-400 mb-1 font-semibold uppercase">
              System Status
            </p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-emerald-400">AI Model Online</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-800 capitalize">
            {activeTab.replace("-", " ")}
          </h1>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              <img
                className="w-8 h-8 rounded-full border-2 border-white"
                src="https://picsum.photos/seed/admin1/32/32"
                alt="admin"
              />
              <img
                className="w-8 h-8 rounded-full border-2 border-white"
                src="https://picsum.photos/seed/admin2/32/32"
                alt="admin"
              />
            </div>
            <button className="text-slate-500 hover:text-slate-800 transition-colors">
              🔔
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">{children}</div>
      </main>
    </div>
  );
};

export default Layout;
