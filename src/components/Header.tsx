import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  RefreshCw,
  LayoutDashboard,
  Users,
  Activity,
  BookOpen,
  Sliders,
  LogOut,
  ChevronDown,
  Shield,
  Building2,
  Mail,
  Phone,
  UserCheck
} from 'lucide-react';
import { NavigationTab, AuthUser } from '../types';

interface HeaderProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  onAnalyzeAll: () => void;
  isAnalyzingAll: boolean;
  hasApiKey: boolean;
  liveAI: boolean;
  totalAccounts: number;
  highRiskCount?: number;
  onOpenThresholdSettings?: () => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onAnalyzeAll,
  isAnalyzingAll,
  hasApiKey,
  liveAI,
  totalAccounts,
  onOpenThresholdSettings,
  currentUser,
  onLogout,
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close profile dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const tabs: { id: NavigationTab; label: string; count?: number; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
    { id: 'accounts', label: 'Accounts', count: totalAccounts, icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'telemetry', label: 'Risk Telemetry', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'playbooks', label: 'Playbooks', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'digest', label: 'Weekly Digest', icon: <Sparkles className="w-3.5 h-3.5" /> },
  ];

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
      <div className="h-16 flex items-center justify-between px-4 sm:px-8">
        {/* Brand & Logo */}
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => onTabChange('dashboard')}>
          <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 via-teal-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-md shadow-teal-500/10 text-white group-hover:scale-105 transition-transform">
            <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" style={{ animationDuration: '3s' }}></div>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 font-heading">
                Retention Radar
              </h1>
              <span className="hidden sm:inline-block text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200/80 uppercase tracking-wider">
                Enterprise
              </span>
            </div>
            <span className="text-[10px] font-medium text-slate-400 hidden sm:block -mt-0.5">
              AI-powered retention intelligence
            </span>
          </div>
        </div>

        {/* Desktop Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 h-full text-sm font-medium">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-nav-${tab.id}`}
                onClick={() => onTabChange(tab.id)}
                className={`h-full px-3.5 flex items-center gap-2 transition-all relative font-semibold text-xs cursor-pointer ${
                  isActive
                    ? 'text-indigo-600 font-bold'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/80'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                      isActive
                        ? 'bg-indigo-100/90 text-indigo-700'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-indigo-600 rounded-t-full shadow-xs" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Actions & Gemini Status */}
        <div className="flex items-center gap-2 sm:gap-3">
          {onOpenThresholdSettings && (
            <button
              onClick={onOpenThresholdSettings}
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all border border-slate-200/80 cursor-pointer shadow-xs active:scale-95"
              title="Risk Alert Threshold Settings"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-50 border border-slate-200/80 text-slate-700 shadow-2xs">
            <span className={`w-2 h-2 rounded-full ${hasApiKey || liveAI ? 'bg-emerald-500 animate-pulse ring-2 ring-emerald-200' : 'bg-amber-500 ring-2 ring-amber-200'}`} />
            <span>Gemini 2.5 Flash</span>
          </div>

          <button
            id="btn-reanalyze-all"
            onClick={onAnalyzeAll}
            disabled={isAnalyzingAll}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl text-white transition-all shadow-xs cursor-pointer ${
              isAnalyzingAll
                ? 'bg-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] shadow-indigo-500/20 hover:shadow-indigo-500/30'
            }`}
          >
            {isAnalyzingAll ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Calibrate Telemetry</span>
              </>
            )}
          </button>

          {/* User Profile Avatar with Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200/80 transition-all cursor-pointer shadow-2xs group active:scale-95"
              title="User Account & Session"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {currentUser?.avatarInitials || 'CS'}
              </div>
              <span className="hidden md:inline-block text-xs font-bold text-slate-700 max-w-[100px] truncate">
                {currentUser?.name || 'Alex Chen'}
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isProfileOpen ? 'rotate-180 text-slate-700' : ''}`} />
            </button>

            {/* Profile Dropdown Popover */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/80 p-3 z-50 animate-in fade-in-50 zoom-in-95 duration-100 text-slate-800">
                {/* User Identity Info */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1 mb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 font-heading">
                      {currentUser?.name || 'Alex Chen'}
                    </span>
                    <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Active
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    {currentUser?.role || 'VP of Customer Success'}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1 truncate">
                    {currentUser?.type === 'phone' ? (
                      <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                    ) : (
                      <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                    )}
                    <span className="truncate">{currentUser?.identifier || 'alex.chen@retentionradar.io'}</span>
                  </div>
                </div>

                {/* Company info */}
                <div className="px-3 py-2 text-xs text-slate-600 flex items-center justify-between border-b border-slate-100 mb-2">
                  <span className="text-[11px] text-slate-400">Workspace:</span>
                  <span className="font-semibold text-slate-700">{currentUser?.company || 'Enterprise SaaS Corp'}</span>
                </div>

                {/* Security info */}
                <div className="px-3 py-1.5 text-[11px] text-slate-500 flex items-center gap-2 mb-2">
                  <Shield className="w-3.5 h-3.5 text-indigo-500" />
                  <span>2FA OTP Session Authenticated</span>
                </div>

                {/* Logout Action Button */}
                {onLogout && (
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full mt-1 py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out / Lock Session</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Sub-bar */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-100 py-1 bg-slate-50 text-xs">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-1 py-1.5 px-2 rounded-md font-semibold cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span className="text-[11px]">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};
