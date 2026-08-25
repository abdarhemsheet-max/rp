import React, { useState } from 'react';
import { CorrespondenceTemplate } from '../types';
import {
  Layers,
  Search,
  Plus,
  ArrowRight,
  FileText,
  BookmarkCheck,
  CheckCircle,
  Copy,
  Trash2,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface TemplateLibraryProps {
  templates: CorrespondenceTemplate[];
  onUseTemplate: (template: CorrespondenceTemplate) => void;
  onCreateCustomTemplate: (template: CorrespondenceTemplate) => void;
  onDeleteCustomTemplate: (templateId: string) => void;
}

export const TemplateLibrary: React.FC<TemplateLibraryProps> = ({
  templates,
  onUseTemplate,
  onCreateCustomTemplate,
  onDeleteCustomTemplate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [previewTemplate, setPreviewTemplate] = useState<CorrespondenceTemplate | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  // New Template Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CorrespondenceTemplate['category']>('formal_letters');
  const [newDescription, setNewDescription] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newRecipientTitle, setNewRecipientTitle] = useState('سعادة /');
  const [newBody, setNewBody] = useState('');

  const categories = [
    { id: 'all', name: 'كافة القوالب المعتادة' },
    { id: 'formal_letters', name: 'خطابات رسمية وحكومية' },
    { id: 'internal_memos', name: 'مذكرات داخلية' },
    { id: 'circulars', name: 'تعاميم إدارية' },
    { id: 'certificates', name: 'شهادات وإفادات' },
    { id: 'authorizations', name: 'توكيلات وتفويض' },
    { id: 'administrative', name: 'طلبات وقرارات إدارية' },
  ];

  const filteredTemplates = templates.filter((tpl) => {
    const matchesCategory = selectedCategory === 'all' || tpl.category === selectedCategory;
    const matchesSearch =
      !searchQuery ||
      tpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.defaultSubject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSubject.trim() || !newBody.trim()) return;

    const newTpl: CorrespondenceTemplate = {
      id: 'custom-' + Date.now(),
      title: newTitle.trim(),
      category: newCategory,
      description: newDescription.trim() || 'قالب مخصص تم إنشاؤه بواسطة المستخدم',
      defaultSubject: newSubject.trim(),
      defaultOpeningGreeting: 'السلام عليكم ورحمة الله وبركاته،،، وبعد:',
      defaultBody: newBody.trim(),
      defaultClosingGreeting: 'وتفضلوا بقبول خالص التحية والتقدير والامتنان،،،',
      defaultRecipientTitle: newRecipientTitle.trim() || 'سعادة /',
      defaultPriority: 'normal',
      defaultType: 'outward',
      isSystem: false,
    };

    onCreateCustomTemplate(newTpl);
    setIsCreatingNew(false);
    setNewTitle('');
    setNewDescription('');
    setNewSubject('');
    setNewBody('');
    confetti({ particleCount: 30, spread: 60 });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-[#D6CFC7] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#5D6D5F] text-white">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#4A443D]">
              بنك القوالب والنماذج المعتادة للخطابات
            </h2>
            <p className="text-xs text-[#7A7267]">
              مكتبة متكاملة من الصياغات الإدارية الرسمية الجاهزة للتعبئة والطباعة الفورية
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsCreatingNew(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#5D6D5F] hover:bg-[#4E5C50] text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء قالب مخصص جديد</span>
        </button>
      </div>

      {/* Category Pills & Search */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#5D6D5F] text-white shadow-xs'
                  : 'bg-white text-[#7A7267] border border-[#D6CFC7] hover:bg-[#FAF7F2] hover:text-[#4A443D]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#7A7267] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في أسماء وعناوين القوالب وموضوعاتها..."
            className="w-full text-xs pr-10 pl-4 py-2.5 bg-white border border-[#D6CFC7] rounded-xl focus:border-[#5D6D5F] focus:outline-hidden text-[#4A443D]"
          />
        </div>
      </div>

      {/* Grid of Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTemplates.map((tpl) => (
          <div
            key={tpl.id}
            className="bg-white rounded-2xl p-5 border border-[#D6CFC7] shadow-xs hover:shadow-md hover:border-[#5D6D5F] transition-all flex flex-col justify-between group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-[#FAF7F2] text-[#5D6D5F] group-hover:bg-[#5D6D5F] group-hover:text-white transition-colors border border-[#D6CFC7]">
                    <FileText className="w-4 h-4" />
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F1EDE7] text-[#4A443D]">
                    {categories.find((c) => c.id === tpl.category)?.name || 'قالب عام'}
                  </span>
                </div>
                {!tpl.isSystem && (
                  <button
                    onClick={() => onDeleteCustomTemplate(tpl.id)}
                    className="text-[#8C8379] hover:text-[#8A4543] p-1 transition-colors cursor-pointer"
                    title="حذف القالب المخصص"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#4A443D] group-hover:text-[#2B2723] transition-colors">
                  {tpl.title}
                </h3>
                <p className="text-xs text-[#7A7267] mt-1 line-clamp-2 leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              <div className="bg-[#FAF7F2] border border-[#D6CFC7]/60 rounded-xl p-2.5 text-xs text-[#4A443D] space-y-1">
                <div className="font-semibold text-[#4A443D] truncate">
                  الموضوع: <span className="font-normal text-[#7A7267]">{tpl.defaultSubject}</span>
                </div>
                <div className="text-[11px] text-[#7A7267] truncate">
                  الموجه إليه: {tpl.defaultRecipientTitle}
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-[#D6CFC7]/50 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPreviewTemplate(tpl)}
                className="text-xs font-bold text-[#7A7267] hover:text-[#4A443D] px-3 py-1.5 rounded-lg hover:bg-[#FAF7F2] transition-colors cursor-pointer"
              >
                معاينة النص
              </button>

              <button
                type="button"
                onClick={() => onUseTemplate(tpl)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#5D6D5F] hover:bg-[#4E5C50] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <span>استخدام القالب</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2723]/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#D6CFC7] max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#D6CFC7]/50">
              <h3 className="text-base font-bold text-[#4A443D] flex items-center gap-2">
                <BookmarkCheck className="w-5 h-5 text-[#5D6D5F]" />
                <span>معاينة القالب: {previewTemplate.title}</span>
              </h3>
              <button
                onClick={() => setPreviewTemplate(null)}
                className="text-[#7A7267] hover:text-[#4A443D] text-sm font-bold cursor-pointer"
              >
                إغلاق
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 bg-[#FAF7F2] rounded-xl text-[#4A443D] border border-[#D6CFC7]/60">
                <strong>الموضوع الافتراضي:</strong> {previewTemplate.defaultSubject}
              </div>
              <div className="p-2.5 bg-[#FAF7F2] rounded-xl text-[#4A443D] border border-[#D6CFC7]/60">
                <strong>جهة التوجيه:</strong> {previewTemplate.defaultRecipientTitle}
              </div>
            </div>

            <div className="bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl p-4 text-[#2B2723] font-amiri text-base leading-relaxed whitespace-pre-line">
              <p className="font-bold text-sm font-sans mb-2 text-[#4A443D]">
                {previewTemplate.defaultOpeningGreeting}
              </p>
              <p>{previewTemplate.defaultBody}</p>
              <p className="font-bold text-sm font-sans mt-3 text-[#4A443D]">
                {previewTemplate.defaultClosingGreeting}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#D6CFC7]/50">
              <button
                onClick={() => setPreviewTemplate(null)}
                className="px-4 py-2 text-xs font-bold text-[#7A7267] hover:bg-[#FAF7F2] rounded-xl cursor-pointer"
              >
                إلغاء
              </button>
              <button
                onClick={() => {
                  onUseTemplate(previewTemplate);
                  setPreviewTemplate(null);
                }}
                className="px-5 py-2 text-xs font-bold text-white bg-[#5D6D5F] hover:bg-[#4E5C50] rounded-xl shadow-xs cursor-pointer"
              >
                استخدام هذا القالب في المحرر
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Custom Template Modal */}
      {isCreatingNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2723]/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#D6CFC7] max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#D6CFC7]/50">
              <h3 className="text-base font-bold text-[#4A443D] flex items-center gap-2">
                <Plus className="w-5 h-5 text-[#5D6D5F]" />
                <span>إضافة قالب مراسلة معتاد جديد</span>
              </h3>
              <button
                onClick={() => setIsCreatingNew(false)}
                className="text-[#7A7267] hover:text-[#4A443D] text-sm font-bold cursor-pointer"
              >
                إغلاق
              </button>
            </div>

            <form onSubmit={handleSaveCustom} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#4A443D] mb-1">
                  عنوان القالب: <span className="text-[#8A4543]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="مثال: خطاب طلب تمديد فترة عقد صيانة"
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] focus:bg-white focus:border-[#5D6D5F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#4A443D] mb-1">التصنيف:</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] cursor-pointer"
                  >
                    <option value="formal_letters">خطابات رسمية وحكومية</option>
                    <option value="internal_memos">مذكرات داخلية</option>
                    <option value="circulars">تعاميم إدارية</option>
                    <option value="certificates">شهادات وإفادات</option>
                    <option value="authorizations">توكيلات وتفويض</option>
                    <option value="administrative">طلبات وقرارات إدارية</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#4A443D] mb-1">صفة الموجه إليه الافتراضية:</label>
                  <input
                    type="text"
                    value={newRecipientTitle}
                    onChange={(e) => setNewRecipientTitle(e.target.value)}
                    placeholder="سعادة / مدير عام الإدارة الموقر"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] focus:bg-white focus:border-[#5D6D5F]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#4A443D] mb-1">
                  الموضوع الافتراضي: <span className="text-[#8A4543]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="بشأن طلب الموافقة على..."
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] focus:bg-white focus:border-[#5D6D5F]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#4A443D] mb-1">وصف مختصر للقالب:</label>
                <input
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="يستخدم لمخاطبة الشركات الشريكة..."
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] focus:bg-white focus:border-[#5D6D5F]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#4A443D] mb-1">
                  نص ومتن القالب: <span className="text-[#8A4543]">*</span>
                </label>
                <textarea
                  rows={6}
                  required
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="اكتب هنا الصيغة الإدارية للقالب مع وضع نقاط أو أقواس (...) لأماكن تعبئة البيانات..."
                  className="w-full font-amiri text-base px-3 py-2.5 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl text-[#4A443D] focus:bg-white focus:border-[#5D6D5F]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#D6CFC7]/50">
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(false)}
                  className="px-4 py-2 font-bold text-[#7A7267] hover:bg-[#FAF7F2] rounded-xl cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-[#5D6D5F] hover:bg-[#4E5C50] rounded-xl shadow-xs cursor-pointer"
                >
                  حفظ القالب في المكتبة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
