import React from 'react';
import {
  FileText,
  BookOpen,
  FolderArchive,
  Layers,
  ClipboardList,
  CheckCircle2,
  LogOut,
  Sparkles,
  PlusCircle,
} from 'lucide-react';
import { WorkspaceSyncState } from '../types';

interface NavbarProps {
  activeTab: 'editor' | 'ledger' | 'templates' | 'drive' | 'forms';
  setActiveTab: (tab: 'editor' | 'ledger' | 'templates' | 'drive' | 'forms') => void;
  workspaceState: WorkspaceSyncState;
  onGoogleSignIn: () => void;
  onGoogleLogout: () => void;
  onNewLetter: () => void;
  stats: {
    total: number;
    outward: number;
    inward: number;
    drafts: number;
  };
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  workspaceState,
  onGoogleSignIn,
  onGoogleLogout,
  onNewLetter,
  stats,
}) => {
  return (
    <header className="bg-[#F1EDE7] border-b border-[#D6CFC7] sticky top-0 z-40 shadow-xs no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar: Title, Stats & Google Auth */}
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#5D6D5F] flex items-center justify-center text-white shadow-md shadow-[#5D6D5F]/25">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-[#4A443D] leading-tight">
                  منظومة المراسلات والخطابات الرسمية
                </h1>
                <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#EBF0EC] text-[#425244] border border-[#C6D4C8]">
                  <Sparkles className="w-3 h-3 text-[#5D6D5F]" /> ورقي & رقمي
                </span>
              </div>
              <p className="text-xs text-[#7A7267] hidden sm:block">
                محرر المراسلات، القوالب المعتادة، الأرشفة، والربط مع Google Workspace
              </p>
            </div>
          </div>

          {/* Quick Actions & Auth */}
          <div className="flex items-center gap-3">
            <button
              onClick={onNewLetter}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#5D6D5F] hover:bg-[#4E5C50] text-white rounded-xl font-bold text-xs sm:text-sm shadow-sm transition-all hover:shadow-md cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>خطاب جديد</span>
            </button>

            {/* Google Workspace Auth Button / User Chip */}
            {workspaceState.isLoggedIn ? (
              <div className="flex items-center gap-2 bg-[#EAE4DB] p-1.5 pr-3 rounded-xl border border-[#D6CFC7] text-xs">
                <div className="flex items-center gap-2">
                  {workspaceState.userPhoto ? (
                    <img
                      src={workspaceState.userPhoto}
                      alt={workspaceState.userName || 'User'}
                      className="w-7 h-7 rounded-full ring-2 ring-[#5D6D5F]/50"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-[#5D6D5F] text-white flex items-center justify-center font-bold">
                      {workspaceState.userName?.charAt(0) || 'G'}
                    </div>
                  )}
                  <div className="hidden lg:block text-right">
                    <div className="font-bold text-[#4A443D] text-[11px] leading-tight">
                      {workspaceState.userName || 'مستخدم Google'}
                    </div>
                    <div className="text-[10px] text-[#5D6D5F] flex items-center gap-0.5 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> متصل بـ Workspace
                    </div>
                  </div>
                </div>
                <button
                  onClick={onGoogleLogout}
                  title="تسجيل الخروج من Google"
                  className="p-1 text-[#7A7267] hover:text-[#8A4543] hover:bg-[#FAF7F2] rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onGoogleSignIn}
                className="gsi-material-button inline-flex items-center justify-center gap-2 px-3 py-1.5 bg-white border border-[#D6CFC7] rounded-xl text-xs font-semibold text-[#4A443D] hover:bg-[#FAF7F2] transition-all shadow-xs cursor-pointer"
              >
                <div className="w-4 h-4">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="font-bold">ربط Google Workspace</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center justify-between border-t border-[#D6CFC7]/60 overflow-x-auto py-1 gap-2 scrollbar-none">
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'editor'
                  ? 'bg-[#5D6D5F] text-white shadow-xs'
                  : 'text-[#7A7267] hover:text-[#4A443D] hover:bg-[#EAE4DB]'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>محرر الخطابات الورقية</span>
            </button>

            <button
              onClick={() => setActiveTab('ledger')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'ledger'
                  ? 'bg-[#5D6D5F] text-white shadow-xs'
                  : 'text-[#7A7267] hover:text-[#4A443D] hover:bg-[#EAE4DB]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>سجل الصادر والوارد ({stats.total})</span>
            </button>

            <button
              onClick={() => setActiveTab('templates')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'templates'
                  ? 'bg-[#5D6D5F] text-white shadow-xs'
                  : 'text-[#7A7267] hover:text-[#4A443D] hover:bg-[#EAE4DB]'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>القوالب المعتادة</span>
            </button>

            <button
              onClick={() => setActiveTab('drive')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'drive'
                  ? 'bg-[#5D6D5F] text-white shadow-xs'
                  : 'text-[#7A7267] hover:text-[#4A443D] hover:bg-[#EAE4DB]'
              }`}
            >
              <FolderArchive className="w-4 h-4" />
              <span>الأرشيف & Google Drive</span>
            </button>

            <button
              onClick={() => setActiveTab('forms')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'forms'
                  ? 'bg-[#5D6D5F] text-white shadow-xs'
                  : 'text-[#7A7267] hover:text-[#4A443D] hover:bg-[#EAE4DB]'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>نماذج طلب الخطابات (Forms)</span>
            </button>
          </nav>

          {/* Micro Stats in Header */}
          <div className="hidden xl:flex items-center gap-3 text-xs font-semibold text-[#7A7267]">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#5D6D5F]"></span>
              صادر: <strong className="text-[#4A443D]">{stats.outward}</strong>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#6B859E]"></span>
              وارد: <strong className="text-[#4A443D]">{stats.inward}</strong>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#B8985B]"></span>
              مسودات: <strong className="text-[#4A443D]">{stats.drafts}</strong>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
