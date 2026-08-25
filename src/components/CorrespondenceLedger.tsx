import React, { useState, useMemo } from 'react';
import {
  Correspondence,
  CorrespondenceType,
  CorrespondencePriority,
  CorrespondenceStatus,
} from '../types';
import {
  Search,
  Filter,
  FileSpreadsheet,
  FileText,
  Printer,
  Edit,
  Trash2,
  ExternalLink,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Eye,
  CheckCircle2,
} from 'lucide-react';

interface CorrespondenceLedgerProps {
  items: Correspondence[];
  onSelectDoc: (doc: Correspondence) => void;
  onDeleteDoc: (docId: string) => void;
  onSyncGoogleSheets: () => Promise<void>;
  isSyncingSheets: boolean;
  sheetsUrl?: string;
  onNewLetter: () => void;
}

export const CorrespondenceLedger: React.FC<CorrespondenceLedgerProps> = ({
  items,
  onSelectDoc,
  onDeleteDoc,
  onSyncGoogleSheets,
  isSyncingSheets,
  sheetsUrl,
  onNewLetter,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');

  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        (item.referenceNumber && item.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.subject && item.subject.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.recipientName && item.recipientName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.recipientOrganization && item.recipientOrganization.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.senderDepartment && item.senderDepartment.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesType = filterType === 'all' || item.type === filterType;
      const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
      const matchesPriority = filterPriority === 'all' || item.priority === filterPriority;

      return matchesSearch && matchesType && matchesStatus && matchesPriority;
    });
  }, [items, searchQuery, filterType, filterStatus, filterPriority]);

  const getTypeBadge = (type: CorrespondenceType) => {
    switch (type) {
      case 'outward':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EBF0EC] text-[#425244] border border-[#C5D4C7]">
            <ArrowUpRight className="w-3 h-3 text-[#5D6D5F]" /> صادر رسمي
          </span>
        );
      case 'inward':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF7F2] text-[#4A443D] border border-[#D6CFC7]">
            <ArrowDownLeft className="w-3 h-3 text-[#7A7267]" /> وارد رسمي
          </span>
        );
      case 'internal':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F1EDE7] text-[#4A443D] border border-[#D6CFC7]">
            مذكرة داخلية
          </span>
        );
      case 'circular':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5EFE6] text-[#7A5B35] border border-[#E3D4C2]">
            تعميم إداري
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FAF7F2] text-[#4A443D] border border-[#D6CFC7]">
            {type}
          </span>
        );
    }
  };

  const getStatusBadge = (status: CorrespondenceStatus) => {
    switch (status) {
      case 'approved':
        return <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EBF0EC] text-[#425244]">معتمد</span>;
      case 'sent':
        return <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F1EDE7] text-[#4A443D]">تم التصدير</span>;
      case 'received':
        return <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAE4DB] text-[#4A443D]">تم الاستلام</span>;
      case 'under_review':
        return <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F5EFE6] text-[#7A5B35]">قيد المراجعة</span>;
      case 'archived':
        return <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF7F2] text-[#7A7267] border border-[#D6CFC7]">مؤرشف</span>;
      default:
        return <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F1EDE7] text-[#7A7267]">مسودة</span>;
    }
  };

  const getPriorityBadge = (priority: CorrespondencePriority) => {
    switch (priority) {
      case 'urgent':
      case 'top_urgent':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F7ECEB] text-[#8A4543] border border-[#E8C8C6]">عاجل</span>;
      case 'secret':
      case 'confidential':
        return <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F5EFE6] text-[#7A5B35] border border-[#E3D4C2]">سري</span>;
      default:
        return <span className="text-[10px] text-[#7A7267] font-medium">عادي</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl p-6 border border-[#D6CFC7] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2.5 rounded-xl bg-[#5D6D5F] text-white">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#4A443D]">
                سجل الصادر والوارد العام للمراسلات والخطابات
              </h2>
              <p className="text-xs text-[#7A7267]">
                سجل مركزي ذكي لتوثيق وأرشفة الخطابات الورقية والرقمية وتتبع حالتها
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onSyncGoogleSheets}
            disabled={isSyncingSheets}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#5D6D5F] hover:bg-[#4E5C50] text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
            title="مزامنة وتصدير كامل السجل إلى جدول Google Sheets مركزي"
          >
            {isSyncingSheets ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-4 h-4" />
            )}
            <span>مزامنة مع Google Sheets</span>
          </button>

          {sheetsUrl && (
            <a
              href={sheetsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3.5 py-2.5 bg-[#FAF7F2] hover:bg-[#EAE4DB] text-[#4A443D] border border-[#D6CFC7] rounded-xl text-xs font-bold transition-all"
            >
              <span>فتح السجل في Google Sheets</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          <button
            onClick={onNewLetter}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#4A443D] hover:bg-[#38332E] text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إنشاء خطاب جديد</span>
          </button>
        </div>
      </div>

      {/* Filters & Search Box */}
      <div className="bg-white rounded-2xl p-4 border border-[#D6CFC7] shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search bar */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#7A7267] absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="البحث بالرقم الإشاري، الموضوع، الجهة، أو الشخص..."
              className="w-full text-xs pr-10 pl-4 py-2.5 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl focus:bg-white focus:border-[#5D6D5F] focus:outline-hidden transition-all text-[#4A443D]"
            />
          </div>

          {/* Type filter */}
          <div className="md:col-span-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2.5 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] cursor-pointer"
            >
              <option value="all">كافة الأنواع (صادر/وارد)</option>
              <option value="outward">صادر رسمي</option>
              <option value="inward">وارد رسمي</option>
              <option value="internal">مذكرة داخلية</option>
              <option value="circular">تعميم إداري</option>
              <option value="decision">قرار إداري</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="md:col-span-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2.5 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] cursor-pointer"
            >
              <option value="all">كافة الحالات</option>
              <option value="draft">مسودة</option>
              <option value="under_review">قيد المراجعة</option>
              <option value="approved">معتمد</option>
              <option value="sent">تم التصدير</option>
              <option value="received">تم الاستلام</option>
              <option value="archived">مؤرشف</option>
            </select>
          </div>

          {/* Priority filter */}
          <div className="md:col-span-2">
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="w-full text-xs font-semibold px-3 py-2.5 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] cursor-pointer"
            >
              <option value="all">كافة الأولويات</option>
              <option value="normal">عادي</option>
              <option value="urgent">عاجل</option>
              <option value="top_urgent">عاجل جداً</option>
              <option value="confidential">سري</option>
              <option value="secret">سري للغاية</option>
            </select>
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-xs text-[#7A7267] pt-2 border-t border-[#D6CFC7]/50">
          <span>
            عرض <strong>{filteredItems.length}</strong> من أصل <strong>{items.length}</strong> معاملة ومراسلة
          </span>
          {(searchQuery || filterType !== 'all' || filterStatus !== 'all' || filterPriority !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterType('all');
                setFilterStatus('all');
                setFilterPriority('all');
              }}
              className="text-[#5D6D5F] font-bold hover:underline cursor-pointer"
            >
              إعادة ضبط الفلاتر
            </button>
          )}
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-[#D6CFC7] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-[#F1EDE7] border-b border-[#D6CFC7] text-[#4A443D] text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">الرقم الإشاري</th>
                <th className="py-3.5 px-4">النوع</th>
                <th className="py-3.5 px-4">الموضوع</th>
                <th className="py-3.5 px-4">الجهة والمستلم</th>
                <th className="py-3.5 px-4">التاريخ</th>
                <th className="py-3.5 px-4">الأولوية</th>
                <th className="py-3.5 px-4">الحالة</th>
                <th className="py-3.5 px-4 text-center">Google Docs</th>
                <th className="py-3.5 px-4 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6CFC7]/40 text-xs">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[#FAF7F2] transition-colors group cursor-pointer"
                    onClick={() => onSelectDoc(item)}
                  >
                    {/* Ref Number */}
                    <td className="py-3.5 px-4 font-mono font-bold text-[#4A443D] whitespace-nowrap">
                      {item.referenceNumber || '---'}
                    </td>

                    {/* Type */}
                    <td className="py-3.5 px-4 whitespace-nowrap">{getTypeBadge(item.type)}</td>

                    {/* Subject */}
                    <td className="py-3.5 px-4 font-bold text-[#4A443D] max-w-xs truncate">
                      {item.subject || item.title || 'بدون موضوع'}
                    </td>

                    {/* Recipient */}
                    <td className="py-3.5 px-4 text-[#4A443D] max-w-xs truncate">
                      <div className="font-semibold text-[#4A443D]">
                        {item.recipientName || '---'}
                      </div>
                      <div className="text-[11px] text-[#7A7267]">
                        {item.recipientOrganization || ''}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-[#7A7267] whitespace-nowrap font-sans">
                      <div>{item.dateHijri || '---'}</div>
                      <div className="text-[10px] text-[#8C8379]">{item.dateGregorian || ''}</div>
                    </td>

                    {/* Priority */}
                    <td className="py-3.5 px-4 whitespace-nowrap">{getPriorityBadge(item.priority)}</td>

                    {/* Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">{getStatusBadge(item.status)}</td>

                    {/* Docs Link */}
                    <td
                      className="py-3.5 px-4 text-center whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.googleDocsUrl ? (
                        <a
                          href={item.googleDocsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#5D6D5F] hover:underline font-bold bg-[#FAF7F2] border border-[#D6CFC7] px-2.5 py-1 rounded-lg transition-colors"
                        >
                          <span>عرض المستند</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-[#8C8379]">غير مرتبط</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td
                      className="py-3.5 px-4 text-center whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectDoc(item)}
                          className="p-1.5 rounded-lg text-[#7A7267] hover:text-[#4A443D] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                          title="فتح في المحرر"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectDoc(item);
                            setTimeout(() => window.print(), 200);
                          }}
                          className="p-1.5 rounded-lg text-[#7A7267] hover:text-[#4A443D] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                          title="طباعة ورقية"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDoc(item.id)}
                          className="p-1.5 rounded-lg text-[#8C8379] hover:text-[#8A4543] hover:bg-[#F7ECEB] transition-colors cursor-pointer"
                          title="حذف المراسلة من السجل"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-[#7A7267] space-y-2">
                    <FileText className="w-8 h-8 text-[#D6CFC7] mx-auto mb-2" />
                    <p className="font-semibold text-sm">لا توجد مراسلات مطابقة لمعايير البحث</p>
                    <p className="text-xs text-[#7A7267]">
                      يمكنك إنشاء خطاب جديد أو استيراد أحد القوالب الجاهزة
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
