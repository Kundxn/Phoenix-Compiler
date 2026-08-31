import React from 'react';
import { 
  Files, 
  Code2, 
  Server, 
  Settings, 
  Sparkles, 
  History, 
  Terminal,
  HelpCircle
} from 'lucide-react';

interface SidebarNavProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
  isDark: boolean;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  onSelectTab,
  isDark,
}) => {
  const items = [
    { id: 'files', icon: Files, label: 'Files Explorer' },
    { id: 'templates', icon: Code2, label: 'Algorithm Templates' },
    { id: 'ai', icon: Sparkles, label: 'AI Assistant' },
    { id: 'springboot', icon: Server, label: 'Spring Boot Backend' },
    { id: 'history', icon: History, label: 'Execution History' },
    { id: 'settings', icon: Settings, label: 'Editor Settings' },
  ];

  return (
    <aside className={`w-12 flex-shrink-0 flex flex-col items-center justify-between py-3 border-r select-none transition-colors ${
      isDark ? 'bg-[#1E293B] border-slate-800' : 'bg-slate-50 border-slate-200'
    }`}>
      {/* Top tools */}
      <div className="flex flex-col items-center gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`p-2.5 rounded-xl relative group transition-all ${
                isActive
                  ? 'bg-blue-500/15 text-blue-400'
                  : isDark
                    ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'
              }`}
              title={item.label}
            >
              <Icon className="w-4 h-4" />
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-500 rounded-r-full" />
              )}
              {/* Tooltip */}
              <span className="absolute left-full ml-2 px-2.5 py-1 bg-slate-900 border border-slate-700 text-slate-200 text-[11px] font-medium rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom tools */}
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={() => onSelectTab('settings')}
          className={`p-2.5 rounded-xl transition-colors ${
            isDark ? 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/60' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200'
          }`}
          title="Sandbox Configuration"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
