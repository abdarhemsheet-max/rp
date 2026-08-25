import React from 'react';
import { Correspondence } from '../types';
import { ShieldCheck, QrCode, Plus, Trash2, FileText, CornerDownLeft } from 'lucide-react';

export interface DocumentFormatting {
  fontFamily: string;
  fontSize: number; // in px, e.g. 17
  lineHeight: number; // e.g. 1.8
  textAlign: 'justify' | 'right' | 'center' | 'left';
  marginSize: 'normal' | 'narrow' | 'wide';
}

export const DEFAULT_FORMATTING: DocumentFormatting = {
  fontFamily: "'Amiri', 'Traditional Arabic', serif",
  fontSize: 17,
  lineHeight: 1.9,
  textAlign: 'justify',
  marginSize: 'normal',
};

interface PaperPreviewProps {
  doc: Correspondence;
  zoom?: number;
  editable?: boolean;
  onUpdateDoc?: (updated: Correspondence) => void;
  formatting?: DocumentFormatting;
  activePageIndex?: number;
  onSelectPage?: (pageIdx: number) => void;
}

export const PaperPreview: React.FC<PaperPreviewProps> = ({
  doc,
  zoom = 1,
  editable = false,
  onUpdateDoc,
  formatting = DEFAULT_FORMATTING,
  activePageIndex = 0,
  onSelectPage,
}) => {
  // Normalize pages list
  const pages: string[] = React.useMemo(() => {
    if (doc.bodyPages && doc.bodyPages.length > 0) {
      return doc.bodyPages;
    }
    if (doc.body && doc.body.includes('--- PAGE_BREAK ---')) {
      return doc.body.split('--- PAGE_BREAK ---').map((p) => p.trim());
    }
    return [doc.body || ''];
  }, [doc.bodyPages, doc.body]);

  const totalPages = pages.length;

  // Margin padding based on settings
  const paddingStyle = React.useMemo(() => {
    switch (formatting.marginSize) {
      case 'narrow':
        return '14mm 14mm';
      case 'wide':
        return '26mm 22mm';
      case 'normal':
      default:
        return '20mm 18mm';
    }
  }, [formatting.marginSize]);

  // Helper to handle field change
  const handleFieldChange = (field: keyof Correspondence, value: any) => {
    if (!onUpdateDoc) return;
    onUpdateDoc({
      ...doc,
      [field]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  // Helper to update specific page text
  const handlePageTextChange = (pageIdx: number, newText: string) => {
    if (!onUpdateDoc) return;
    const updatedPages = [...pages];
    updatedPages[pageIdx] = newText;
    const combinedBody = updatedPages.join('\n\n--- PAGE_BREAK ---\n\n');
    onUpdateDoc({
      ...doc,
      body: combinedBody,
      bodyPages: updatedPages,
      updatedAt: new Date().toISOString(),
    });
  };

  // Helper to add a new blank continuation page
  const handleAddNewPage = () => {
    if (!onUpdateDoc) return;
    const updatedPages = [...pages, ''];
    const combinedBody = updatedPages.join('\n\n--- PAGE_BREAK ---\n\n');
    onUpdateDoc({
      ...doc,
      body: combinedBody,
      bodyPages: updatedPages,
      updatedAt: new Date().toISOString(),
    });
  };

  // Helper to delete a page
  const handleDeletePage = (pageIdx: number) => {
    if (!onUpdateDoc || pages.length <= 1) return;
    const updatedPages = pages.filter((_, idx) => idx !== pageIdx);
    const combinedBody = updatedPages.join('\n\n--- PAGE_BREAK ---\n\n');
    onUpdateDoc({
      ...doc,
      body: combinedBody,
      bodyPages: updatedPages,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="flex flex-col items-center gap-8 w-full transition-transform duration-200"
      style={{
        transform: `scale(${zoom})`,
        transformOrigin: 'top center',
      }}
    >
      {pages.map((pageContent, pageIndex) => {
        const isFirstPage = pageIndex === 0;
        const isLastPage = pageIndex === totalPages - 1;
        const pageNumber = pageIndex + 1;

        return (
          <div
            key={pageIndex}
            onClick={() => onSelectPage && onSelectPage(pageIndex)}
            className={`print-sheet paper-a4 bg-white text-[#2B2723] shadow-2xl rounded-sm border border-[#D6CFC7] relative flex flex-col justify-between mx-auto transition-all ${
              editable ? 'hover:ring-2 hover:ring-[#5D6D5F]/30' : ''
            }`}
            style={{
              padding: paddingStyle,
              minHeight: '297mm',
              width: '210mm',
              fontFamily: formatting.fontFamily,
              backgroundColor: '#FFFFFF', // Pure crisp white paper margins & background
            }}
          >
            {/* Watermark */}
            {doc.watermark && doc.watermark !== 'لا يوجد' && (
              <div className="absolute top-1/2 left-1/2 watermark-overlay text-7xl font-extrabold text-[#D6CFC7]/40 uppercase tracking-widest pointer-events-none z-0 border-4 border-[#D6CFC7]/40 px-12 py-4 rounded-3xl">
                {doc.watermark}
              </div>
            )}

            {/* Page Action Badge in preview (no-print) */}
            {editable && totalPages > 1 && (
              <div className="absolute -top-3 left-4 bg-[#5D6D5F] text-white text-[11px] font-bold px-3 py-0.5 rounded-full shadow-sm flex items-center gap-2 no-print z-20">
                <span>صفحة {pageNumber} من {totalPages}</span>
                {totalPages > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePage(pageIndex);
                    }}
                    title="حذف هذه الصفحة"
                    className="hover:text-red-200 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* Main Page Layout Container */}
            <div className="relative z-10 flex flex-col h-full justify-between">
              <div>
                {/* 1. Header: Full Official Letterhead on Page 1, Continuation Header on Page 2+ */}
                {isFirstPage ? (
                  <header className="border-b-2 border-[#4A443D] pb-4 mb-5">
                    <div className="grid grid-cols-3 items-center">
                      {/* Right: Sender Info (Direct Editable with Caret/Cursor) */}
                      <div className="text-right space-y-1">
                        {editable ? (
                          <>
                            <input
                              type="text"
                              value={doc.senderOrganization || ''}
                              onChange={(e) => handleFieldChange('senderOrganization', e.target.value)}
                              placeholder="المملكة العربية السعودية"
                              className="w-full text-base font-bold text-[#2B2723] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F]/40 focus:border-[#5D6D5F] focus:outline-hidden px-1 py-0.5 transition-colors cursor-text"
                              title="انقر للتعديل بمؤشر الكتابة"
                            />
                            <input
                              type="text"
                              value={doc.senderDepartment || ''}
                              onChange={(e) => handleFieldChange('senderDepartment', e.target.value)}
                              placeholder="الإدارة العامة للشؤون الإدارية"
                              className="w-full text-xs font-semibold text-[#4A443D] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F]/40 focus:border-[#5D6D5F] focus:outline-hidden px-1 py-0.5 transition-colors cursor-text"
                            />
                            <input
                              type="text"
                              value={doc.headerSubtitle || ''}
                              onChange={(e) => handleFieldChange('headerSubtitle', e.target.value)}
                              placeholder="قسم الاتصالات الإدارية والصادر والوارد"
                              className="w-full text-[11px] text-[#7A7267] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F]/40 focus:border-[#5D6D5F] focus:outline-hidden px-1 py-0.5 transition-colors cursor-text"
                            />
                          </>
                        ) : (
                          <>
                            <h1 className="text-base font-bold text-[#2B2723]">
                              {doc.senderOrganization || 'المملكة العربية السعودية'}
                            </h1>
                            <p className="text-xs font-semibold text-[#4A443D]">
                              {doc.senderDepartment || 'الإدارة العامة للشؤون الإدارية'}
                            </p>
                            <p className="text-[11px] text-[#7A7267]">
                              {doc.headerSubtitle || 'قسم الاتصالات الإدارية والصادر والوارد'}
                            </p>
                          </>
                        )}
                      </div>

                      {/* Center: Logo / Emblem & Basmalah */}
                      <div className="text-center flex flex-col items-center justify-center">
                        {doc.headerLogo ? (
                          <img
                            src={doc.headerLogo}
                            alt="شعار المنشأة"
                            className="h-14 w-auto object-contain mb-1"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-full border-2 border-[#4A443D] flex items-center justify-center bg-white mb-1 shadow-2xs">
                            <span className="text-xs font-bold text-[#4A443D] text-center leading-tight">
                              شعار<br />رسمي
                            </span>
                          </div>
                        )}
                        <span className="text-sm font-bold text-[#4A443D] font-amiri">
                          بسم الله الرحمن الرحيم
                        </span>
                      </div>

                      {/* Left: Reference Number & Date Box (Crisp White Background) */}
                      <div className="text-left flex flex-col items-end">
                        <div className="border border-[#D6CFC7] rounded-lg p-2.5 bg-white text-[11px] space-y-1.5 w-48 font-sans text-[#4A443D] shadow-2xs">
                          <div className="flex justify-between items-center gap-1">
                            <span className="text-[#7A7267] font-medium shrink-0">الرقم:</span>
                            {editable ? (
                              <input
                                type="text"
                                value={doc.referenceNumber || ''}
                                onChange={(e) => handleFieldChange('referenceNumber', e.target.value)}
                                className="font-bold font-mono text-[#2B2723] text-right text-xs bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden w-full"
                              />
                            ) : (
                              <span className="font-bold font-mono text-[#2B2723]">{doc.referenceNumber || '---'}</span>
                            )}
                          </div>
                          <div className="flex justify-between items-center gap-1">
                            <span className="text-[#7A7267] font-medium shrink-0">التاريخ:</span>
                            {editable ? (
                              <input
                                type="text"
                                value={doc.dateHijri || ''}
                                onChange={(e) => handleFieldChange('dateHijri', e.target.value)}
                                className="font-semibold text-[#2B2723] text-right text-[11px] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden w-full"
                              />
                            ) : (
                              <span className="font-semibold text-[#2B2723]">{doc.dateHijri || '---'}</span>
                            )}
                          </div>
                          <div className="flex justify-between items-center gap-1 text-[10px] text-[#7A7267]">
                            <span className="text-[#8C8379] shrink-0">الموافق:</span>
                            {editable ? (
                              <input
                                type="text"
                                value={doc.dateGregorian || ''}
                                onChange={(e) => handleFieldChange('dateGregorian', e.target.value)}
                                className="text-[#7A7267] text-right text-[10px] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden w-full"
                              />
                            ) : (
                              <span>{doc.dateGregorian || '---'}</span>
                            )}
                          </div>
                          <div className="flex justify-between items-center text-[10px] pt-1 border-t border-[#D6CFC7]/60">
                            <span className="text-[#8C8379]">المرفقات:</span>
                            <span className="font-medium text-[#4A443D]">
                              {doc.attachments && doc.attachments.length > 0 ? `${doc.attachments.length} مرفق` : 'لا يوجد'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </header>
                ) : (
                  /* Continuation Header for Page 2+ */
                  <header className="border-b border-[#D6CFC7] pb-3 mb-5">
                    <div className="flex items-center justify-between text-xs text-[#4A443D]">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#2B2723]">{doc.senderOrganization || 'المملكة العربية السعودية'}</span>
                        <span className="text-[#7A7267]">• تابع خطاب بشأن:</span>
                        <span className="font-bold truncate max-w-xs">{doc.subject || 'بدون موضوع'}</span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] font-mono text-[#7A7267]">
                        <span>رقم: {doc.referenceNumber || '---'}</span>
                        <span>تاريخ: {doc.dateHijri || '---'}</span>
                        <span className="font-sans font-bold text-[#5D6D5F]">صفحة {pageNumber} من {totalPages}</span>
                      </div>
                    </div>
                  </header>
                )}

                {/* Priority Banner if urgent */}
                {isFirstPage && (doc.priority === 'urgent' || doc.priority === 'top_urgent' || doc.priority === 'secret') && (
                  <div className="flex justify-start mb-4">
                    <span className="inline-block px-3 py-1 text-xs font-bold rounded-md bg-[#F7ECEB] text-[#8A4543] border border-[#E8C8C6]">
                      {doc.priority === 'urgent' && 'عـاجـل'}
                      {doc.priority === 'top_urgent' && 'عـاجـل جـداً ومـهـم'}
                      {doc.priority === 'secret' && 'سـري ومـكـتـوم'}
                    </span>
                  </div>
                )}

                {/* 2. Recipient Section (Page 1 Only) */}
                {isFirstPage && (
                  <div className="mb-4">
                    <div className="text-base font-bold text-[#2B2723] space-y-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        {editable ? (
                          <>
                            <input
                              type="text"
                              value={doc.recipientTitle || ''}
                              onChange={(e) => handleFieldChange('recipientTitle', e.target.value)}
                              placeholder="سعادة /"
                              className="w-24 text-[#4A443D] font-bold bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden"
                            />
                            <input
                              type="text"
                              value={doc.recipientName || ''}
                              onChange={(e) => handleFieldChange('recipientName', e.target.value)}
                              placeholder="مدير عام الشؤون الإدارية والمالية"
                              className="flex-1 min-w-[200px] text-lg font-extrabold text-[#2B2723] underline decoration-[#D6CFC7] underline-offset-4 bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden cursor-text"
                            />
                            <span className="text-[#4A443D] font-semibold mr-auto">المحترم / حفظه الله</span>
                          </>
                        ) : (
                          <>
                            <span className="text-[#4A443D]">{doc.recipientTitle || 'سعادة /'}</span>
                            <span className="text-[#2B2723] font-extrabold text-lg underline decoration-[#D6CFC7] underline-offset-4">
                              {doc.recipientName || 'مدير عام الشؤون الإدارية'}
                            </span>
                            <span className="text-[#4A443D] font-semibold mr-auto">المحترم / حفظه الله</span>
                          </>
                        )}
                      </div>

                      {editable ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={doc.recipientOrganization || ''}
                            onChange={(e) => handleFieldChange('recipientOrganization', e.target.value)}
                            placeholder="اسم الجهة أو الوزارة أو الشركة الموجه إليها..."
                            className="w-full text-xs font-semibold text-[#4A443D] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden px-1"
                          />
                        </div>
                      ) : (
                        doc.recipientOrganization && (
                          <p className="text-sm font-semibold text-[#4A443D] pr-2">
                            {doc.recipientOrganization}
                            {doc.recipientDepartment ? ` - ${doc.recipientDepartment}` : ''}
                          </p>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* 3. Opening Greeting (Page 1 Only) */}
                {isFirstPage && (
                  <div className="mb-4 text-center">
                    {editable ? (
                      <input
                        type="text"
                        value={doc.openingGreeting || ''}
                        onChange={(e) => handleFieldChange('openingGreeting', e.target.value)}
                        placeholder="السلام عليكم ورحمة الله وبركاته،،، وبعد:"
                        className="w-full text-center text-sm font-bold text-[#4A443D] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden py-1 cursor-text"
                      />
                    ) : (
                      <p className="text-sm font-bold text-[#4A443D]">
                        {doc.openingGreeting || 'السلام عليكم ورحمة الله وبركاته،،، وبعد:'}
                      </p>
                    )}
                  </div>
                )}

                {/* 4. Subject Line (Page 1 Only) */}
                {isFirstPage && (
                  <div className="mb-5 bg-white border border-[#4A443D] px-4 py-2.5 rounded-lg text-center font-bold text-[#2B2723] text-sm shadow-2xs">
                    {editable ? (
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-[#4A443D] shrink-0">الموضوع:</span>
                        <input
                          type="text"
                          value={doc.subject || ''}
                          onChange={(e) => handleFieldChange('subject', e.target.value)}
                          placeholder="اكتب موضوع الخطاب الرسمي هنا..."
                          className="w-full text-center font-extrabold text-[#2B2723] text-sm bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden cursor-text"
                        />
                      </div>
                    ) : (
                      <div>
                        الموضوع: <span className="text-[#4A443D] font-extrabold">{doc.subject || 'بدون موضوع'}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* 5. Letter Body for This Page (Direct Cursor Editable) */}
                <div className="mb-6 leading-relaxed">
                  {editable ? (
                    <div className="relative group">
                      <textarea
                        rows={isFirstPage && isLastPage ? 11 : isFirstPage ? 14 : isLastPage ? 12 : 16}
                        value={pageContent}
                        onChange={(e) => handlePageTextChange(pageIndex, e.target.value)}
                        placeholder={`(انقر هنا لكتابة نص الخطاب في الصفحة ${pageNumber} بمؤشر الوورد المباشر...)`}
                        className="w-full bg-transparent resize-none border border-transparent hover:border-dashed hover:border-[#D6CFC7] focus:border-[#5D6D5F]/50 focus:outline-hidden p-2 rounded-lg text-[#2B2723] placeholder:text-[#8C8379] transition-all cursor-text"
                        style={{
                          fontSize: `${formatting.fontSize}px`,
                          lineHeight: formatting.lineHeight,
                          textAlign: formatting.textAlign,
                          fontFamily: formatting.fontFamily,
                        }}
                      />
                      <div className="text-[10px] text-[#8C8379] flex justify-between items-center px-2 py-0.5 no-print opacity-0 group-hover:opacity-100 transition-opacity">
                        <span>محرر ورقة A4 التفاعلي • يدعم التحرير المباشر بالمؤشر</span>
                        <span>{pageContent.length} حرف</span>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="text-[#2B2723] space-y-3 font-normal"
                      style={{
                        fontSize: `${formatting.fontSize}px`,
                        lineHeight: formatting.lineHeight,
                        textAlign: formatting.textAlign,
                        fontFamily: formatting.fontFamily,
                      }}
                    >
                      {pageContent ? (
                        pageContent.split('\n').map((paragraph, idx) => (
                          <p key={idx} className="indent-6 leading-8">
                            {paragraph}
                          </p>
                        ))
                      ) : (
                        <p className="text-[#8C8379] italic text-center py-8">
                          (لا يوجد نص مضاف في الصفحة {pageNumber}...)
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* 6. Closing Greeting (Last Page Only) */}
                {isLastPage && (
                  <div className="mb-6 text-center">
                    {editable ? (
                      <input
                        type="text"
                        value={doc.closingGreeting || ''}
                        onChange={(e) => handleFieldChange('closingGreeting', e.target.value)}
                        placeholder="وتفضلوا بقبول خالص التحية والتقدير،،،"
                        className="w-full text-center text-sm font-bold text-[#4A443D] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden py-1 cursor-text"
                      />
                    ) : (
                      <p className="text-sm font-bold text-[#4A443D]">
                        {doc.closingGreeting || 'وتفضلوا بقبول خالص التحية والتقدير والامتنان،،،'}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Section: Signatories, Stamps, CCs on Last Page, or Continuation notice on earlier pages */}
              <div>
                {isLastPage ? (
                  <>
                    {/* 7. Signatory & Official Stamp Block */}
                    <div className="grid grid-cols-2 items-end mb-4 pt-2">
                      {/* Left: Barcode / QR validation */}
                      <div className="flex flex-col items-start gap-2">
                        {doc.showBarcode && (
                          <div className="flex items-center gap-2 border border-[#D6CFC7] rounded-md p-1.5 bg-white shadow-2xs">
                            <QrCode className="w-9 h-9 text-[#4A443D]" />
                            <div className="text-[9px] text-[#7A7267] font-mono">
                              <div>رمز التحقق الرقمي</div>
                              <div className="font-bold text-[#4A443D]">{doc.referenceNumber || 'DOC-VERIFIED'}</div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right: Signatory & Stamp */}
                      <div className="text-center flex flex-col items-center justify-center space-y-1">
                        {editable ? (
                          <>
                            <input
                              type="text"
                              value={doc.signatoryTitle || ''}
                              onChange={(e) => handleFieldChange('signatoryTitle', e.target.value)}
                              placeholder="المفوض بالتوقيع / وكيل الوزارة"
                              className="w-full text-center text-xs font-bold text-[#7A7267] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden"
                            />
                            <input
                              type="text"
                              value={doc.signatoryName || ''}
                              onChange={(e) => handleFieldChange('signatoryName', e.target.value)}
                              placeholder="اسم المسؤول المفوض"
                              className="w-full text-center text-base font-extrabold text-[#2B2723] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden cursor-text"
                            />
                            <input
                              type="text"
                              value={doc.signatoryDepartment || ''}
                              onChange={(e) => handleFieldChange('signatoryDepartment', e.target.value)}
                              placeholder="الإدارة العامة للشؤون الإدارية"
                              className="w-full text-center text-xs text-[#7A7267] font-medium bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden"
                            />
                          </>
                        ) : (
                          <>
                            <p className="text-xs font-bold text-[#7A7267]">{doc.signatoryTitle || 'المفوض بالتوقيع'}</p>
                            <p className="text-base font-extrabold text-[#2B2723]">{doc.signatoryName || 'اسم المسؤول'}</p>
                            {doc.signatoryDepartment && (
                              <p className="text-xs text-[#7A7267] font-medium">{doc.signatoryDepartment}</p>
                            )}
                          </>
                        )}

                        {/* Official Stamp Simulation */}
                        {doc.showStamp && (
                          <div className="relative mt-2">
                            <div className="w-24 h-24 rounded-full border-2 border-dashed border-[#5D6D5F]/80 flex flex-col items-center justify-center text-center p-1 bg-white text-[#425244] transform rotate-[-6deg] shadow-xs">
                              <ShieldCheck className="w-4 h-4 text-[#5D6D5F] mb-0.5" />
                              <span className="text-[9px] font-bold leading-tight">
                                {doc.stampText || 'خاتم الاعتماد الرسمي'}
                              </span>
                              <span className="text-[8px] text-[#5D6D5F] font-mono mt-0.5">
                                {doc.referenceNumber || 'معتمد'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 8. Copies To (الإحالات) & Attachments list */}
                    <div className="pt-3 border-t border-[#D6CFC7] text-[11px] text-[#7A7267] grid grid-cols-2 gap-4">
                      <div>
                        {doc.copiesTo && doc.copiesTo.length > 0 && (
                          <div>
                            <span className="font-bold text-[#4A443D]">نسخة مع التحية إلى:</span>
                            <ul className="list-disc list-inside space-y-0.5 mt-0.5 pr-2">
                              {doc.copiesTo.map((copy, index) => (
                                <li key={index} className="text-[#4A443D]">{copy}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div className="text-left space-y-0.5">
                        {doc.attachments && doc.attachments.length > 0 && (
                          <div>
                            <span className="font-bold text-[#4A443D]">قائمة المرفقات:</span>
                            <p className="text-[#7A7267]">
                              {doc.attachments.map((a) => a.name).join('، ')}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-left text-xs font-bold text-[#5D6D5F] py-2 flex items-center justify-end gap-1 border-t border-dashed border-[#D6CFC7]">
                    <span>يتبع في الصفحة التالية...</span>
                    <CornerDownLeft className="w-3.5 h-3.5" />
                  </div>
                )}

                {/* 9. Official Footer */}
                <footer className="mt-3 pt-2 border-t border-[#D6CFC7]/60 text-[10px] text-[#8C8379] flex justify-between items-center font-sans">
                  {editable ? (
                    <input
                      type="text"
                      value={doc.footerContact || ''}
                      onChange={(e) => handleFieldChange('footerContact', e.target.value)}
                      placeholder="المملكة العربية السعودية - نظام إدارة المراسلات والأرشيف الرقمي"
                      className="w-4/5 text-[10px] text-[#8C8379] bg-transparent border-b border-dashed border-transparent hover:border-[#5D6D5F] focus:border-[#5D6D5F] focus:outline-hidden"
                    />
                  ) : (
                    <span>{doc.footerContact || 'المملكة العربية السعودية - نظام إدارة المراسلات والأرشيف الرقمي'}</span>
                  )}
                  <span className="font-bold font-mono">صفحة {pageNumber} من {totalPages}</span>
                </footer>
              </div>
            </div>
          </div>
        );
      })}

      {/* Add New Page Button (no-print) */}
      {editable && (
        <div className="w-full flex justify-center no-print pt-2">
          <button
            type="button"
            onClick={handleAddNewPage}
            className="inline-flex items-center gap-2 px-6 py-3 bg-white hover:bg-[#FAF7F2] text-[#5D6D5F] border-2 border-dashed border-[#5D6D5F] rounded-2xl text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ إضافة صفحة ثانية / صفحة متابعة جديدة (Page {totalPages + 1})</span>
          </button>
        </div>
      )}
    </div>
  );
};
