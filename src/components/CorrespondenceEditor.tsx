import React, { useState } from 'react';
import {
  Correspondence,
  CorrespondenceType,
  CorrespondencePriority,
  CorrespondenceStatus,
  CorrespondenceTemplate,
} from '../types';
import { PaperPreview, DocumentFormatting, DEFAULT_FORMATTING } from './PaperPreview';
import {
  Printer,
  FileSpreadsheet,
  Save,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Stamp,
  Paperclip,
  Trash2,
  Plus,
  RefreshCw,
  Sliders,
  FileCode,
  FileText,
  Upload,
  CheckCircle,
  AlignJustify,
  AlignRight,
  AlignCenter,
  AlignLeft,
  Type,
  Maximize2,
  Minimize2,
  Split,
  Layers,
} from 'lucide-react';
import { DEFAULT_TEMPLATES } from '../data/defaultTemplates';
import { generateReferenceNumber, getTodayHijriAndGregorian } from '../utils/helpers';
import confetti from 'canvas-confetti';

interface CorrespondenceEditorProps {
  currentDoc: Correspondence;
  onUpdateDoc: (doc: Correspondence) => void;
  onSaveToLedger: (doc: Correspondence) => void;
  onExportGoogleDocs: (doc: Correspondence) => Promise<void>;
  onSaveToGoogleDrive: (doc: Correspondence) => Promise<void>;
  isExportingDocs: boolean;
  isSavingDrive: boolean;
  isLoggedInWorkspace: boolean;
  onGoogleSignIn: () => void;
}

export const CorrespondenceEditor: React.FC<CorrespondenceEditorProps> = ({
  currentDoc,
  onUpdateDoc,
  onSaveToLedger,
  onExportGoogleDocs,
  onSaveToGoogleDrive,
  isExportingDocs,
  isSavingDrive,
  isLoggedInWorkspace,
  onGoogleSignIn,
}) => {
  const [zoom, setZoom] = useState<number>(0.95);
  const [activeSubTab, setActiveSubTab] = useState<'content' | 'parties' | 'style_stamps' | 'attachments'>('content');
  const [newCopyRecipient, setNewCopyRecipient] = useState('');
  const [viewMode, setViewMode] = useState<'split' | 'full_paper'>('split');
  const [formatting, setFormatting] = useState<DocumentFormatting>(DEFAULT_FORMATTING);
  const [activePageIdx, setActivePageIdx] = useState<number>(0);

  // Normalize pages
  const pages = React.useMemo(() => {
    if (currentDoc.bodyPages && currentDoc.bodyPages.length > 0) {
      return currentDoc.bodyPages;
    }
    if (currentDoc.body && currentDoc.body.includes('--- PAGE_BREAK ---')) {
      return currentDoc.body.split('--- PAGE_BREAK ---').map((p) => p.trim());
    }
    return [currentDoc.body || ''];
  }, [currentDoc.bodyPages, currentDoc.body]);

  // Handle direct field edit
  const handleChange = <K extends keyof Correspondence>(field: K, value: Correspondence[K]) => {
    onUpdateDoc({
      ...currentDoc,
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  // Apply template directly to editor
  const handleApplyTemplate = (tpl: CorrespondenceTemplate) => {
    onUpdateDoc({
      ...currentDoc,
      subject: tpl.defaultSubject,
      openingGreeting: tpl.defaultOpeningGreeting,
      body: tpl.defaultBody,
      bodyPages: tpl.defaultBodyPages || [tpl.defaultBody],
      closingGreeting: tpl.defaultClosingGreeting,
      recipientTitle: tpl.defaultRecipientTitle,
      priority: tpl.defaultPriority,
      type: tpl.defaultType,
      watermark: tpl.watermark || currentDoc.watermark,
      updatedAt: new Date().toISOString(),
    });
    confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
  };

  // Generate new Reference Number
  const handleRegenerateRef = () => {
    const newRef = generateReferenceNumber(currentDoc.type);
    const { hijri, gregorian } = getTodayHijriAndGregorian();
    onUpdateDoc({
      ...currentDoc,
      referenceNumber: newRef,
      dateHijri: hijri,
      dateGregorian: gregorian,
      updatedAt: new Date().toISOString(),
    });
  };

  // Add a new continuation page
  const handleAddPage = () => {
    const updatedPages = [...pages, ''];
    const combinedBody = updatedPages.join('\n\n--- PAGE_BREAK ---\n\n');
    onUpdateDoc({
      ...currentDoc,
      body: combinedBody,
      bodyPages: updatedPages,
      updatedAt: new Date().toISOString(),
    });
    setActivePageIdx(updatedPages.length - 1);
    confetti({ particleCount: 25, spread: 40 });
  };

  // Add CC recipient
  const handleAddCopyTo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCopyRecipient.trim()) return;
    const updated = [...(currentDoc.copiesTo || []), newCopyRecipient.trim()];
    handleChange('copiesTo', updated);
    setNewCopyRecipient('');
  };

  // Remove CC recipient
  const handleRemoveCopyTo = (index: number) => {
    const updated = (currentDoc.copiesTo || []).filter((_, idx) => idx !== index);
    handleChange('copiesTo', updated);
  };

  // Add dummy or local attachment
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments = Array.from(files).map((f: File) => ({
      id: 'att-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
      name: f.name,
      size: f.size,
      type: f.type || 'application/octet-stream',
      uploadDate: new Date().toISOString(),
    }));

    handleChange('attachments', [...(currentDoc.attachments || []), ...newAttachments]);
  };

  // Remove attachment
  const handleRemoveAttachment = (attId: string) => {
    const updated = (currentDoc.attachments || []).filter((a) => a.id !== attId);
    handleChange('attachments', updated);
  };

  // Trigger Print
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Action Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#D6CFC7] shadow-xs flex flex-wrap items-center justify-between gap-4 no-print">
        {/* Right title & Status */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#FAF7F2] text-[#5D6D5F] border border-[#D6CFC7]">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-[#4A443D]">
                {currentDoc.subject || currentDoc.title || 'خطاب رسمي جديد'}
              </h2>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAE4DB] text-[#4A443D]">
                {currentDoc.referenceNumber || 'قيد الإنشاء'}
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF7F2] text-[#5D6D5F] border border-[#D6CFC7]">
                {pages.length > 1 ? `${pages.length} صفحات` : 'صفحة واحدة'}
              </span>
            </div>
            <p className="text-xs text-[#7A7267]">
              آخر تعديل: {new Date(currentDoc.updatedAt || Date.now()).toLocaleTimeString('ar-SA')}
            </p>
          </div>
        </div>

        {/* Left Actions: Print, Save, Google Docs, Google Drive, View Mode */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick template dropdown */}
          <div className="relative inline-block text-right">
            <select
              onChange={(e) => {
                const selected = DEFAULT_TEMPLATES.find((t) => t.id === e.target.value);
                if (selected) handleApplyTemplate(selected);
              }}
              value=""
              className="text-xs font-bold px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] hover:bg-[#EAE4DB] transition-colors cursor-pointer"
            >
              <option value="" disabled>
                📑 استيراد قالب جاهز...
              </option>
              {DEFAULT_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.title}
                </option>
              ))}
            </select>
          </div>

          {/* Toggle View Mode: Split vs Full Paper */}
          <button
            onClick={() => setViewMode(viewMode === 'split' ? 'full_paper' : 'split')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF7F2] hover:bg-[#EAE4DB] text-[#4A443D] border border-[#D6CFC7] text-xs font-bold transition-all cursor-pointer"
            title={viewMode === 'split' ? 'التحويل لوضع تحرير الورقة الكامل مثل الوورد' : 'إظهار شريط النماذج الجانبي'}
          >
            {viewMode === 'split' ? (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-[#5D6D5F]" />
                <span>وضع الوورد الكامل</span>
              </>
            ) : (
              <>
                <Split className="w-3.5 h-3.5 text-[#5D6D5F]" />
                <span>عرض النماذج الجانبية</span>
              </>
            )}
          </button>

          {/* Save to internal ledger */}
          <button
            onClick={() => onSaveToLedger(currentDoc)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4A443D] hover:bg-[#38332E] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            title="حفظ في سجل المراسلات الداخلي"
          >
            <Save className="w-4 h-4" />
            <span>حفظ بالسجل</span>
          </button>

          {/* Export to Google Docs */}
          <button
            onClick={() => onExportGoogleDocs(currentDoc)}
            disabled={isExportingDocs}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5D6D5F] hover:bg-[#4E5C50] text-white text-xs font-bold transition-all shadow-xs disabled:opacity-50 cursor-pointer"
            title="تصدير الخطاب إلى مستند Google Docs رسمي"
          >
            {isExportingDocs ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <FileCode className="w-4 h-4" />
            )}
            <span>Google Docs</span>
          </button>

          {/* Save file to Google Drive */}
          <button
            onClick={() => onSaveToGoogleDrive(currentDoc)}
            disabled={isSavingDrive}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6B7C6D] hover:bg-[#58675A] text-white text-xs font-bold transition-all shadow-xs disabled:opacity-50 cursor-pointer"
            title="أرشفة وحفظ الخطاب في Google Drive"
          >
            {isSavingDrive ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-4 h-4" />
            )}
            <span>أرشفة في Drive</span>
          </button>

          {/* Print official paper */}
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5D6D5F] hover:bg-[#4E5C50] text-white text-xs font-bold transition-all shadow-md cursor-pointer"
            title="طباعة ورقية رسمية مقاس A4"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة الخطاب الورقي</span>
          </button>
        </div>
      </div>

      {/* Docs / Drive Connected Links Banner if available */}
      {(currentDoc.googleDocsUrl || currentDoc.googleDriveUrl) && (
        <div className="bg-[#F1EDE7] border border-[#D6CFC7] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4A443D] no-print">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle className="w-4 h-4 text-[#5D6D5F] shrink-0" />
            <span>تم ربط هذا الخطاب مع منظومة Google Workspace:</span>
          </div>
          <div className="flex items-center gap-3 font-bold">
            {currentDoc.googleDocsUrl && (
              <a
                href={currentDoc.googleDocsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#5D6D5F] hover:underline bg-white px-2.5 py-1 rounded-lg border border-[#D6CFC7]"
              >
                <span>فتح في Google Docs</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {currentDoc.googleDriveUrl && (
              <a
                href={currentDoc.googleDriveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#5D6D5F] hover:underline bg-white px-2.5 py-1 rounded-lg border border-[#D6CFC7]"
              >
                <span>فتح في Google Drive</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Editor & Live Preview Layout */}
      <div className={`grid grid-cols-1 ${viewMode === 'split' ? 'lg:grid-cols-12' : 'lg:grid-cols-1'} gap-8 items-start`}>
        {/* Left Column (5 Cols): Controls & Inputs (Visible in Split Mode) */}
        {viewMode === 'split' && (
          <div className="lg:col-span-5 space-y-4 no-print">
            {/* Sub-tabs Navigation */}
            <div className="bg-[#F1EDE7] p-1 rounded-xl border border-[#D6CFC7] flex gap-1 text-xs font-bold">
              <button
                onClick={() => setActiveSubTab('content')}
                className={`flex-1 py-2 px-2 rounded-lg transition-colors cursor-pointer text-center ${
                  activeSubTab === 'content' ? 'bg-[#5D6D5F] text-white shadow-xs' : 'text-[#7A7267] hover:bg-[#EAE4DB] hover:text-[#4A443D]'
                }`}
              >
                نص الخطاب
              </button>
              <button
                onClick={() => setActiveSubTab('parties')}
                className={`flex-1 py-2 px-2 rounded-lg transition-colors cursor-pointer text-center ${
                  activeSubTab === 'parties' ? 'bg-[#5D6D5F] text-white shadow-xs' : 'text-[#7A7267] hover:bg-[#EAE4DB] hover:text-[#4A443D]'
                }`}
              >
                الجهات والتواريخ
              </button>
              <button
                onClick={() => setActiveSubTab('style_stamps')}
                className={`flex-1 py-2 px-2 rounded-lg transition-colors cursor-pointer text-center ${
                  activeSubTab === 'style_stamps' ? 'bg-[#5D6D5F] text-white shadow-xs' : 'text-[#7A7267] hover:bg-[#EAE4DB] hover:text-[#4A443D]'
                }`}
              >
                الأختام والتوثيق
              </button>
              <button
                onClick={() => setActiveSubTab('attachments')}
                className={`flex-1 py-2 px-2 rounded-lg transition-colors cursor-pointer text-center ${
                  activeSubTab === 'attachments' ? 'bg-[#5D6D5F] text-white shadow-xs' : 'text-[#7A7267] hover:bg-[#EAE4DB] hover:text-[#4A443D]'
                }`}
              >
                المرفقات ({currentDoc.attachments?.length || 0})
              </button>
            </div>

            {/* Sub-Tab 1: Letter Content */}
            {activeSubTab === 'content' && (
              <div className="bg-white rounded-2xl p-5 border border-[#D6CFC7] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#D6CFC7]/50">
                  <h3 className="text-sm font-bold text-[#4A443D] flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#5D6D5F]" />
                    <span>موضوع ومتن المراسلة الرسمية</span>
                  </h3>
                  <span className="text-[11px] text-[#7A7267]">صياغة إدارية</span>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-xs font-bold text-[#4A443D] mb-1">
                    الموضوع / بشأن: <span className="text-[#8A4543]">*</span>
                  </label>
                  <input
                    type="text"
                    value={currentDoc.subject}
                    onChange={(e) => handleChange('subject', e.target.value)}
                    placeholder="مثال: بشأن طلب اعتماد الميزانية التشغيلية للمشروع..."
                    className="w-full text-xs font-semibold px-3 py-2.5 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl focus:bg-white focus:border-[#5D6D5F] focus:outline-hidden transition-all text-[#4A443D]"
                  />
                </div>

                {/* Opening Greeting */}
                <div>
                  <label className="block text-xs font-bold text-[#4A443D] mb-1">
                    التحية الافتتاحية:
                  </label>
                  <input
                    type="text"
                    value={currentDoc.openingGreeting}
                    onChange={(e) => handleChange('openingGreeting', e.target.value)}
                    placeholder="السلام عليكم ورحمة الله وبركاته، وبعد:"
                    className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl focus:bg-white focus:border-[#5D6D5F] focus:outline-hidden transition-all text-[#4A443D]"
                  />
                </div>

                {/* Multi-page Navigation in Sidebar */}
                <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#D6CFC7] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4A443D] flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-[#5D6D5F]" />
                      <span>صفحات الخطاب ({pages.length})</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleAddPage}
                      className="text-[11px] font-bold text-[#5D6D5F] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>إضافة صفحة</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {pages.map((_, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => setActivePageIdx(pIdx)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          activePageIdx === pIdx
                            ? 'bg-[#5D6D5F] text-white shadow-xs'
                            : 'bg-white border border-[#D6CFC7] text-[#4A443D] hover:bg-[#EAE4DB]'
                        }`}
                      >
                        صفحة {pIdx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Body of Active Page */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-[#4A443D]">
                      متن الصفحة {activePageIdx + 1}: <span className="text-[#8A4543]">*</span>
                    </label>
                    <span className="text-[10px] text-[#7A7267]">
                      {pages[activePageIdx]?.length || 0} حرف
                    </span>
                  </div>
                  <textarea
                    rows={8}
                    value={pages[activePageIdx] || ''}
                    onChange={(e) => {
                      const updated = [...pages];
                      updated[activePageIdx] = e.target.value;
                      const combined = updated.join('\n\n--- PAGE_BREAK ---\n\n');
                      onUpdateDoc({
                        ...currentDoc,
                        body: combined,
                        bodyPages: updated,
                        updatedAt: new Date().toISOString(),
                      });
                    }}
                    placeholder="اكتب هنا محتوى وتفاصيل المراسلة والبنود الإدارية..."
                    className="w-full font-amiri text-base leading-relaxed px-3.5 py-3 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl focus:bg-white focus:border-[#5D6D5F] focus:outline-hidden transition-all text-[#4A443D]"
                  />
                  <p className="text-[11px] text-[#7A7267] mt-1">
                    💡 يمكنك أيضاً النقر والكتابة مباشرة بمؤشر الوورد على صفحة الخطاب بالجانب الأيسر.
                  </p>
                </div>

                {/* Closing Greeting */}
                <div>
                  <label className="block text-xs font-bold text-[#4A443D] mb-1">
                    التحية الختامية:
                  </label>
                  <input
                    type="text"
                    value={currentDoc.closingGreeting}
                    onChange={(e) => handleChange('closingGreeting', e.target.value)}
                    placeholder="وتفضلوا بقبول خالص التحية والتقدير،،،"
                    className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl focus:bg-white focus:border-[#5D6D5F] focus:outline-hidden transition-all text-[#4A443D]"
                  />
                </div>
              </div>
            )}

            {/* Sub-Tab 2: Parties & Dates */}
            {activeSubTab === 'parties' && (
              <div className="bg-white rounded-2xl p-5 border border-[#D6CFC7] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#D6CFC7]/50">
                  <h3 className="text-sm font-bold text-[#4A443D] flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#5D6D5F]" />
                    <span>بيانات الجهات والتواريخ والترقيم</span>
                  </h3>
                  <button
                    type="button"
                    onClick={handleRegenerateRef}
                    className="text-[11px] font-bold text-[#5D6D5F] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> توليد رقم وتاريخ
                  </button>
                </div>

                {/* Reference & Dates */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#4A443D] mb-1">
                      الرقم الإشاري:
                    </label>
                    <input
                      type="text"
                      value={currentDoc.referenceNumber}
                      onChange={(e) => handleChange('referenceNumber', e.target.value)}
                      className="w-full text-xs font-mono font-bold px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#4A443D] mb-1">
                      نوع المراسلة:
                    </label>
                    <select
                      value={currentDoc.type}
                      onChange={(e) => handleChange('type', e.target.value as CorrespondenceType)}
                      className="w-full text-xs font-bold px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] cursor-pointer"
                    >
                      <option value="outward">صادر رسمي</option>
                      <option value="inward">وارد رسمي</option>
                      <option value="internal">مذكرة داخلية</option>
                      <option value="circular">تعميم إداري</option>
                      <option value="decision">قرار إداري</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#4A443D] mb-1">
                      التاريخ الهجري:
                    </label>
                    <input
                      type="text"
                      value={currentDoc.dateHijri}
                      onChange={(e) => handleChange('dateHijri', e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#4A443D] mb-1">
                      التاريخ الميلادي:
                    </label>
                    <input
                      type="text"
                      value={currentDoc.dateGregorian}
                      onChange={(e) => handleChange('dateGregorian', e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                    />
                  </div>
                </div>

                {/* Recipient info */}
                <div className="pt-2 border-t border-[#D6CFC7]/50 space-y-3">
                  <span className="text-xs font-bold text-[#4A443D] block">الموجه إليه (المستلم):</span>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-[#7A7267] mb-1">اللقب الرسمي:</label>
                      <input
                        type="text"
                        value={currentDoc.recipientTitle}
                        onChange={(e) => handleChange('recipientTitle', e.target.value)}
                        placeholder="سعادة /"
                        className="w-full text-xs px-2.5 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[11px] font-bold text-[#7A7267] mb-1">الاسم / المنصب:</label>
                      <input
                        type="text"
                        value={currentDoc.recipientName}
                        onChange={(e) => handleChange('recipientName', e.target.value)}
                        placeholder="مدير عام الشؤون المالية"
                        className="w-full text-xs font-bold px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#7A7267] mb-1">الجهة / الشركة / الوزارة:</label>
                    <input
                      type="text"
                      value={currentDoc.recipientOrganization}
                      onChange={(e) => handleChange('recipientOrganization', e.target.value)}
                      placeholder="وزارة المالية - المملكة العربية السعودية"
                      className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                    />
                  </div>
                </div>

                {/* Sender info */}
                <div className="pt-2 border-t border-[#D6CFC7]/50 space-y-3">
                  <span className="text-xs font-bold text-[#4A443D] block">الجهة المصدرة (المرسل):</span>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A7267] mb-1">اسم المنشأة أو الوزارة:</label>
                    <input
                      type="text"
                      value={currentDoc.senderOrganization}
                      onChange={(e) => handleChange('senderOrganization', e.target.value)}
                      placeholder="المملكة العربية السعودية"
                      className="w-full text-xs font-bold px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#7A7267] mb-1">الإدارة / القسم:</label>
                    <input
                      type="text"
                      value={currentDoc.senderDepartment}
                      onChange={(e) => handleChange('senderDepartment', e.target.value)}
                      placeholder="الإدارة العامة للشؤون الإدارية"
                      className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Sub-Tab 3: Stamps & Style */}
            {activeSubTab === 'style_stamps' && (
              <div className="bg-white rounded-2xl p-5 border border-[#D6CFC7] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#D6CFC7]/50">
                  <h3 className="text-sm font-bold text-[#4A443D] flex items-center gap-2">
                    <Stamp className="w-4 h-4 text-[#5D6D5F]" />
                    <span>التوقيع والاعتماد والختم الرقمي</span>
                  </h3>
                </div>

                {/* Signatory */}
                <div>
                  <label className="block text-xs font-bold text-[#4A443D] mb-1">
                    اسم المسؤول المفوض بالتوقيع:
                  </label>
                  <input
                    type="text"
                    value={currentDoc.signatoryName}
                    onChange={(e) => handleChange('signatoryName', e.target.value)}
                    placeholder="د. عبدالرحيم شيتة"
                    className="w-full text-xs font-bold px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#4A443D] mb-1">
                    المسمى الوظيفي للموقع:
                  </label>
                  <input
                    type="text"
                    value={currentDoc.signatoryTitle}
                    onChange={(e) => handleChange('signatoryTitle', e.target.value)}
                    placeholder="المدير العام / وكيل الوزارة"
                    className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                  />
                </div>

                {/* Watermark Selector */}
                <div>
                  <label className="block text-xs font-bold text-[#4A443D] mb-1">
                    العلامة المائية (Watermark):
                  </label>
                  <select
                    value={currentDoc.watermark || 'لا يوجد'}
                    onChange={(e) => handleChange('watermark', e.target.value)}
                    className="w-full text-xs font-bold px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] cursor-pointer"
                  >
                    <option value="لا يوجد">بدون علامة مائية</option>
                    <option value="مسودة">مسودة (Draft)</option>
                    <option value="سري للغاية">سري للغاية (Confidential)</option>
                    <option value="عاجل وهام">عاجل وهام (Urgent)</option>
                    <option value="معتمد">معتمد رسمياً (Approved)</option>
                    <option value="نسخة طبق الأصل">نسخة طبق الأصل</option>
                  </select>
                </div>

                {/* Stamp & Barcode toggles */}
                <div className="pt-2 border-t border-[#D6CFC7]/50 space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentDoc.showStamp}
                      onChange={(e) => handleChange('showStamp', e.target.checked)}
                      className="w-4 h-4 rounded-md text-[#5D6D5F] border-[#D6CFC7] focus:ring-[#5D6D5F]"
                    />
                    <span className="text-xs font-bold text-[#4A443D]">
                      إظهار الختم الإلكتروني الرسمي أسفل الخطاب
                    </span>
                  </label>

                  {currentDoc.showStamp && (
                    <div className="pr-6 space-y-2">
                      <label className="block text-[11px] font-bold text-[#7A7267]">نص الختم:</label>
                      <input
                        type="text"
                        value={currentDoc.stampText}
                        onChange={(e) => handleChange('stampText', e.target.value)}
                        placeholder="خاتم الاعتماد الرسمي - الإدارة العامة"
                        className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                      />
                    </div>
                  )}

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentDoc.showBarcode}
                      onChange={(e) => handleChange('showBarcode', e.target.checked)}
                      className="w-4 h-4 rounded-md text-[#5D6D5F] border-[#D6CFC7] focus:ring-[#5D6D5F]"
                    />
                    <span className="text-xs font-bold text-[#4A443D]">
                      إظهار باركود / QR التحقق الرقمي للخطاب
                    </span>
                  </label>
                </div>

                {/* CC Recipients */}
                <div className="pt-3 border-t border-[#D6CFC7]/50 space-y-2">
                  <label className="block text-xs font-bold text-[#4A443D]">
                    نسخة مع التحية إلى (الإحالات):
                  </label>
                  <form onSubmit={handleAddCopyTo} className="flex gap-2">
                    <input
                      type="text"
                      value={newCopyRecipient}
                      onChange={(e) => setNewCopyRecipient(e.target.value)}
                      placeholder="مثال: إدارة الشؤون القانونية..."
                      className="flex-1 text-xs px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-2 bg-[#5D6D5F] text-white rounded-xl text-xs font-bold hover:bg-[#4E5C50] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </form>

                  {currentDoc.copiesTo && currentDoc.copiesTo.length > 0 && (
                    <div className="space-y-1 mt-2">
                      {currentDoc.copiesTo.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-lg text-xs"
                        >
                          <span className="text-[#4A443D] font-medium">{item}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCopyTo(idx)}
                            className="text-[#8A4543] hover:opacity-80 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Sub-Tab 4: Attachments */}
            {activeSubTab === 'attachments' && (
              <div className="bg-white rounded-2xl p-5 border border-[#D6CFC7] shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#D6CFC7]/50">
                  <h3 className="text-sm font-bold text-[#4A443D] flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-[#5D6D5F]" />
                    <span>المرفقات والوثائق الورقية الداعمة</span>
                  </h3>
                </div>

                {/* Upload Input */}
                <div className="border-2 border-dashed border-[#D6CFC7] hover:border-[#5D6D5F] bg-[#FAF7F2] rounded-2xl p-6 text-center transition-colors">
                  <Upload className="w-8 h-8 text-[#7A7267] mx-auto mb-2" />
                  <p className="text-xs font-bold text-[#4A443D] mb-1">
                    انقر هنا أو اسحب الملفات لإرفاقها بالخطاب
                  </p>
                  <p className="text-[11px] text-[#7A7267] mb-3">
                    يدعم ملفات PDF، الصور الممسوحة ضوئياً، والمستندات
                  </p>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#EAE4DB] hover:bg-[#D6CFC7] text-[#4A443D] rounded-xl text-xs font-bold cursor-pointer transition-colors">
                    <span>اختيار ملفات من الجهاز</span>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Attachments List */}
                {currentDoc.attachments && currentDoc.attachments.length > 0 ? (
                  <div className="space-y-2">
                    {currentDoc.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between p-3 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <Paperclip className="w-4 h-4 text-[#7A7267]" />
                          <div>
                            <p className="font-bold text-[#4A443D]">{att.name}</p>
                            <p className="text-[10px] text-[#7A7267]">
                              {new Date(att.uploadDate).toLocaleDateString('ar-SA')}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(att.id)}
                          className="text-[#8A4543] hover:opacity-80 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#7A7267] text-center py-4">
                    لا توجد مرفقات ملحقة بهذا الخطاب حالياً
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Right Column / Full Width: Microsoft Word-Style Canvas & Direct Cursor Editor */}
        <div className={`${viewMode === 'split' ? 'lg:col-span-7' : 'lg:col-span-12'} flex flex-col items-center w-full`}>
          {/* MS Word Formatting Toolbar */}
          <div className="w-full bg-white rounded-2xl p-2.5 mb-4 border border-[#D6CFC7] shadow-sm no-print space-y-2">
            {/* Row 1: Word Document Formatting Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A443D]">
              {/* Font Family Selector */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#7A7267] flex items-center gap-1">
                  <Type className="w-3.5 h-3.5 text-[#5D6D5F]" />
                  <span>الخط:</span>
                </span>
                <select
                  value={formatting.fontFamily}
                  onChange={(e) => setFormatting({ ...formatting, fontFamily: e.target.value })}
                  className="text-xs font-bold px-2.5 py-1.5 bg-[#FAF7F2] border border-[#D6CFC7] rounded-lg text-[#4A443D] cursor-pointer"
                >
                  <option value="'Amiri', 'Traditional Arabic', serif">خط أميري رسمي (افتراضي)</option>
                  <option value="'Cairo', sans-serif">خط القاهرة الحديث</option>
                  <option value="'Tajawal', sans-serif">خط تجوال الإداري</option>
                  <option value="'Traditional Arabic', serif">خط نسخي تقليدي</option>
                </select>
              </div>

              {/* Font Size */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-bold text-[#7A7267]">الحجم:</span>
                <select
                  value={formatting.fontSize}
                  onChange={(e) => setFormatting({ ...formatting, fontSize: Number(e.target.value) })}
                  className="text-xs font-bold px-2 py-1.5 bg-[#FAF7F2] border border-[#D6CFC7] rounded-lg text-[#4A443D] cursor-pointer"
                >
                  <option value={15}>15px (صغير)</option>
                  <option value={17}>17px (قياسي A4)</option>
                  <option value={19}>19px (متوسط)</option>
                  <option value={21}>21px (كبير)</option>
                </select>
              </div>

              {/* Text Alignment */}
              <div className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-lg border border-[#D6CFC7]">
                <button
                  type="button"
                  onClick={() => setFormatting({ ...formatting, textAlign: 'justify' })}
                  className={`p-1 rounded-md cursor-pointer transition-colors ${
                    formatting.textAlign === 'justify' ? 'bg-[#5D6D5F] text-white' : 'text-[#7A7267] hover:bg-[#EAE4DB]'
                  }`}
                  title="ضبط النص (Justify)"
                >
                  <AlignJustify className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFormatting({ ...formatting, textAlign: 'right' })}
                  className={`p-1 rounded-md cursor-pointer transition-colors ${
                    formatting.textAlign === 'right' ? 'bg-[#5D6D5F] text-white' : 'text-[#7A7267] hover:bg-[#EAE4DB]'
                  }`}
                  title="محاذاة لليمين"
                >
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFormatting({ ...formatting, textAlign: 'center' })}
                  className={`p-1 rounded-md cursor-pointer transition-colors ${
                    formatting.textAlign === 'center' ? 'bg-[#5D6D5F] text-white' : 'text-[#7A7267] hover:bg-[#EAE4DB]'
                  }`}
                  title="محاذاة للوسط"
                >
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFormatting({ ...formatting, textAlign: 'left' })}
                  className={`p-1 rounded-md cursor-pointer transition-colors ${
                    formatting.textAlign === 'left' ? 'bg-[#5D6D5F] text-white' : 'text-[#7A7267] hover:bg-[#EAE4DB]'
                  }`}
                  title="محاذاة لليسار"
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* White Margins Selector ("الهوامش بيضاء") */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-bold text-[#7A7267]">الهوامش:</span>
                <select
                  value={formatting.marginSize}
                  onChange={(e) => setFormatting({ ...formatting, marginSize: e.target.value as any })}
                  className="text-xs font-bold px-2 py-1.5 bg-[#FAF7F2] border border-[#D6CFC7] rounded-lg text-[#4A443D] cursor-pointer"
                >
                  <option value="normal">هوامش بيضاء قياسية (20mm)</option>
                  <option value="narrow">هوامش بيضاء ضيقة (14mm)</option>
                  <option value="wide">هوامش بيضاء عريضة (26mm)</option>
                </select>
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setZoom((z) => Math.max(0.6, z - 0.05))}
                  className="p-1 rounded-md bg-[#FAF7F2] border border-[#D6CFC7] hover:bg-[#EAE4DB] cursor-pointer text-[#4A443D]"
                  title="تصغير"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono w-9 text-center">{Math.round(zoom * 100)}%</span>
                <button
                  onClick={() => setZoom((z) => Math.min(1.3, z + 0.05))}
                  className="p-1 rounded-md bg-[#FAF7F2] border border-[#D6CFC7] hover:bg-[#EAE4DB] cursor-pointer text-[#4A443D]"
                  title="تكبير"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setZoom(viewMode === 'full_paper' ? 1.05 : 0.95)}
                  className="px-2 py-1 rounded-md bg-[#FAF7F2] border border-[#D6CFC7] text-[10px] font-bold hover:bg-[#EAE4DB] cursor-pointer text-[#4A443D]"
                >
                  ملاءمة
                </button>
              </div>
            </div>

            {/* Row 2: Multi-Page Word Controls Bar */}
            <div className="pt-2 border-t border-[#D6CFC7]/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#5D6D5F] flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" />
                  <span>محرر الوورد التفاعلي المباشر على ورقة A4</span>
                </span>
                <span className="text-[11px] text-[#7A7267] hidden sm:inline">
                  (انقر فوق أي سطر بالورقة لتعديله بمؤشر الكتابة فوراً)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#4A443D] bg-[#FAF7F2] px-2.5 py-1 rounded-md border border-[#D6CFC7]">
                  إجمالي الصفحات: {pages.length}
                </span>
                <button
                  type="button"
                  onClick={handleAddPage}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-[#5D6D5F] hover:bg-[#4E5C50] text-white rounded-lg text-xs font-bold cursor-pointer transition-colors shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ إضافة صفحة ثانية</span>
                </button>
              </div>
            </div>
          </div>

          {/* Paper Canvas */}
          <div className="w-full overflow-x-auto pb-16 flex justify-center">
            <PaperPreview
              doc={currentDoc}
              zoom={zoom}
              editable={true}
              onUpdateDoc={onUpdateDoc}
              formatting={formatting}
              activePageIndex={activePageIdx}
              onSelectPage={(pIdx) => setActivePageIdx(pIdx)}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
