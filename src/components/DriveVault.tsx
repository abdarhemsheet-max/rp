import React, { useState } from 'react';
import {
  FolderArchive,
  Upload,
  FileText,
  FileSpreadsheet,
  ExternalLink,
  RefreshCw,
  FolderOpen,
  CheckCircle,
  FileCheck,
  Paperclip,
  Trash2,
  HardDrive,
} from 'lucide-react';
import { DriveFileInfo, DriveFolderInfo } from '../services/workspace';
import { formatFileSize } from '../utils/helpers';
import confetti from 'canvas-confetti';

interface DriveVaultProps {
  folderInfo: DriveFolderInfo | null;
  files: DriveFileInfo[];
  isLoadingFiles: boolean;
  onRefreshFiles: () => Promise<void>;
  onUploadFile: (file: File) => Promise<void>;
  isUploading: boolean;
  isLoggedInWorkspace: boolean;
  onGoogleSignIn: () => void;
  onAttachFileToActiveLetter?: (file: DriveFileInfo) => void;
}

export const DriveVault: React.FC<DriveVaultProps> = ({
  folderInfo,
  files,
  isLoadingFiles,
  onRefreshFiles,
  onUploadFile,
  isUploading,
  isLoggedInWorkspace,
  onGoogleSignIn,
  onAttachFileToActiveLetter,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    try {
      await onUploadFile(selectedFile);
      setSelectedFile(null);
      confetti({ particleCount: 30, spread: 60 });
    } catch (err: any) {
      alert(err.message || 'حدث خطأ أثناء رفع الملف إلى Google Drive');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-[#D6CFC7] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#5D6D5F] text-white">
            <FolderArchive className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#4A443D]">
              أرشيف المستندات والوثائق الورقية (Google Drive)
            </h2>
            <p className="text-xs text-[#7A7267]">
              حفظ وتخزين المراسلات الصادرة والواردة والملفات الممسوحة ضوئياً مباشرة على السحابة
            </p>
          </div>
        </div>

        {folderInfo && (
          <a
            href={folderInfo.webViewLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FAF7F2] text-[#4A443D] border border-[#D6CFC7] hover:bg-[#EAE4DB] rounded-xl text-xs sm:text-sm font-bold transition-all"
          >
            <FolderOpen className="w-4 h-4 text-[#5D6D5F]" />
            <span>فتح مجلد الأرشيف في Drive</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {!isLoggedInWorkspace ? (
        <div className="bg-[#FAF7F2] border border-[#D6CFC7] rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto">
          <HardDrive className="w-12 h-12 text-[#7A5B35] mx-auto" />
          <div>
            <h3 className="text-base font-bold text-[#4A443D]">
              يرجى ربط حساب Google Workspace لتفعيل الأرشيف السحابي
            </h3>
            <p className="text-xs text-[#7A7267] mt-1 leading-relaxed">
              عند تسجيل الدخول، سيتم إنشاء مجلد آمن باسم "أرشيف المراسلات والخطابات الرسمية" في Google Drive الخاص بك لحفظ الخطابات والمرفقات والنسخ الورقية الممسوحة.
            </p>
          </div>
          <button
            onClick={onGoogleSignIn}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#5D6D5F] hover:bg-[#4E5C50] text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs cursor-pointer transition-all"
          >
            <span>تسجيل الدخول وربط Google Drive</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Upload Widget (4 Cols) */}
          <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-[#D6CFC7] shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[#D6CFC7]/50">
              <Upload className="w-4 h-4 text-[#5D6D5F]" />
              <h3 className="text-sm font-bold text-[#4A443D]">
                أرشفة مستند أو خطاب ممسوح ضوئياً
              </h3>
            </div>

            <form onSubmit={handleFileSubmit} className="space-y-4">
              <div className="border-2 border-dashed border-[#D6CFC7] hover:border-[#5D6D5F] rounded-2xl p-6 text-center transition-colors">
                <FileText className="w-8 h-8 text-[#7A7267] mx-auto mb-2" />
                <p className="text-xs font-bold text-[#4A443D] mb-1">
                  {selectedFile ? selectedFile.name : 'اختر ملفاً من جهازك لرفعه'}
                </p>
                <p className="text-[11px] text-[#7A7267] mb-3">
                  {selectedFile
                    ? `الحجم: ${formatFileSize(selectedFile.size)}`
                    : 'يدعم ملفات PDF، صور الأوراق الممسوحة، والمستندات'}
                </p>
                <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FAF7F2] hover:bg-[#EAE4DB] text-[#4A443D] border border-[#D6CFC7] rounded-xl text-xs font-bold cursor-pointer transition-colors">
                  <span>تصفح الملفات</span>
                  <input
                    type="file"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setSelectedFile(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={!selectedFile || isUploading}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#5D6D5F] hover:bg-[#4E5C50] disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-all"
              >
                {isUploading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                <span>رفع وحفظ في Google Drive</span>
              </button>
            </form>

            <div className="bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl p-3 text-[11px] text-[#4A443D] space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#5D6D5F]">
                <CheckCircle className="w-3.5 h-3.5 text-[#5D6D5F]" />
                <span>حفظ آمن وموثق:</span>
              </div>
              <p className="text-[#7A7267]">
                يتم رفع الملفات مباشرة في مجلدك المخصص في Google Drive مع الحفاظ على الصلاحيات الكاملة لمؤسستك.
              </p>
            </div>
          </div>

          {/* Files List (8 Cols) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#D6CFC7] shadow-xs overflow-hidden">
            <div className="p-4 border-b border-[#D6CFC7] flex items-center justify-between bg-[#F1EDE7]">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-[#4A443D]" />
                <h3 className="text-sm font-bold text-[#4A443D]">
                  ملفات ومراسلات مجلد الأرشيف في Drive ({files.length})
                </h3>
              </div>

              <button
                onClick={onRefreshFiles}
                disabled={isLoadingFiles}
                className="p-1.5 rounded-lg text-[#7A7267] hover:text-[#4A443D] hover:bg-[#EAE4DB] transition-colors cursor-pointer"
                title="تحديث قائمة الملفات"
              >
                <RefreshCw className={`w-4 h-4 ${isLoadingFiles ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="divide-y divide-[#D6CFC7]/40 text-xs">
              {files.length > 0 ? (
                files.map((file) => (
                  <div
                    key={file.id}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-[#FAF7F2] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#D6CFC7] text-[#4A443D] shrink-0">
                        {file.mimeType.includes('pdf') ? (
                          <FileText className="w-5 h-5 text-[#8A4543]" />
                        ) : file.mimeType.includes('spreadsheet') ? (
                          <FileSpreadsheet className="w-5 h-5 text-[#5D6D5F]" />
                        ) : (
                          <FileText className="w-5 h-5 text-[#5D6D5F]" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[#4A443D] truncate">{file.name}</p>
                        <p className="text-[11px] text-[#7A7267]">
                          {file.createdTime ? new Date(file.createdTime).toLocaleString('ar-SA') : 'تاريخ غير محدد'}
                          {file.size && ` • ${formatFileSize(Number(file.size))}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {onAttachFileToActiveLetter && (
                        <button
                          type="button"
                          onClick={() => onAttachFileToActiveLetter(file)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FAF7F2] text-[#5D6D5F] hover:bg-[#EAE4DB] border border-[#D6CFC7] rounded-lg font-bold text-xs transition-colors cursor-pointer"
                          title="إرفاق هذا المستند بالخطاب المفتوح في المحرر"
                        >
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>إرفاق بالخطاب</span>
                        </button>
                      )}

                      {file.webViewLink && (
                        <a
                          href={file.webViewLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FAF7F2] hover:bg-[#EAE4DB] text-[#4A443D] border border-[#D6CFC7] rounded-lg font-bold text-xs transition-colors"
                        >
                          <span>عرض في Drive</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-[#7A7267] space-y-2">
                  <FolderArchive className="w-10 h-10 text-[#D6CFC7] mx-auto" />
                  <p className="font-bold text-sm text-[#4A443D]">لم يتم العثور على ملفات في مجلد الأرشيف بعد</p>
                  <p className="text-xs text-[#7A7267]">
                    قم برفع ملفاتك الممسوحة ضوئياً أو حفظ الخطابات من المحرر لتظهر هنا تلقائياً
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
