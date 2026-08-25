import React, { useState } from 'react';
import {
  ClipboardList,
  Plus,
  ExternalLink,
  RefreshCw,
  Copy,
  Check,
  Send,
  FileCheck,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface FormsManagerProps {
  formsId?: string;
  formsEditUrl?: string;
  formsResponderUrl?: string;
  onCreateForm: () => Promise<void>;
  isCreatingForm: boolean;
  isLoggedInWorkspace: boolean;
  onGoogleSignIn: () => void;
  onConvertRequestToLetter: (requestData: {
    applicant: string;
    type: string;
    recipient: string;
    subject: string;
    priority: string;
  }) => void;
}

export const FormsManager: React.FC<FormsManagerProps> = ({
  formsId,
  formsEditUrl,
  formsResponderUrl,
  onCreateForm,
  isCreatingForm,
  isLoggedInWorkspace,
  onGoogleSignIn,
  onConvertRequestToLetter,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  // Sample incoming request items simulation
  const [sampleRequests, setSampleRequests] = useState([
    {
      id: 'req-1',
      applicant: 'سالم عبدالله الشهري - إدارة المبيعات',
      type: 'خطاب رسمي لجهة حكومية/خارجية',
      recipient: 'وزارة الاستثمار - سعادة وكيل الوزارة',
      subject: 'طلب ترخيص توسعة الفروع الإقليمية للشركة لعام ٢٠٢٦',
      priority: 'عاجل',
      date: 'اليوم، ٠٩:٣٠ ص',
      status: 'new',
    },
    {
      id: 'req-2',
      applicant: 'أحمد محمود القحطاني - الشؤون القانونية',
      type: 'شهادة خبرة / إفادة عمل',
      recipient: 'إلى من يهمه الأمر',
      subject: 'طلب إفادة عمل رسمية لتقديمها للبنك لفتح حساب تمويلي',
      priority: 'عادي',
      date: 'أمس، ٠٢:١٥ م',
      status: 'new',
    },
  ]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-[#D6CFC7] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#5D6D5F] text-white">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#4A443D]">
              نماذج طلب الخطابات والمراسلات (Google Forms)
            </h2>
            <p className="text-xs text-[#7A7267]">
              استقبال طلبات المعاملات والخطابات الرسمية من الموظفين والأقسام تلقائياً عبر نماذج Google
            </p>
          </div>
        </div>

        {formsResponderUrl ? (
          <div className="flex items-center gap-2">
            <a
              href={formsResponderUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#FAF7F2] text-[#4A443D] border border-[#D6CFC7] hover:bg-[#EAE4DB] rounded-xl text-xs sm:text-sm font-bold transition-all"
            >
              <span>فتح نموذج التعبئة للجمهور</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            {formsEditUrl && (
              <a
                href={formsEditUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#FAF7F2] text-[#7A7267] hover:text-[#4A443D] hover:bg-[#EAE4DB] border border-[#D6CFC7] rounded-xl text-xs font-bold transition-all"
              >
                <span>تعديل في Forms</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        ) : (
          <button
            onClick={onCreateForm}
            disabled={isCreatingForm || !isLoggedInWorkspace}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#5D6D5F] hover:bg-[#4E5C50] disabled:opacity-50 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer"
          >
            {isCreatingForm ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>إنشاء نموذج طلب جديد في Google Forms</span>
          </button>
        )}
      </div>

      {!isLoggedInWorkspace ? (
        <div className="bg-[#FAF7F2] border border-[#D6CFC7] rounded-2xl p-8 text-center space-y-4 max-w-xl mx-auto">
          <ClipboardList className="w-12 h-12 text-[#7A5B35] mx-auto" />
          <div>
            <h3 className="text-base font-bold text-[#4A443D]">
              يرجى ربط حساب Google Workspace لتفعيل نماذج Google Forms
            </h3>
            <p className="text-xs text-[#7A7267] mt-1 leading-relaxed">
              يتيح لك هذا الربط توليد نموذج إلكتروني رسمي جاهز لمشاركته مع منسوبي المنشأة لتلقي طلبات الخطابات وصياغتها بضغطة زر.
            </p>
          </div>
          <button
            onClick={onGoogleSignIn}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#5D6D5F] hover:bg-[#4E5C50] text-white rounded-xl text-xs sm:text-sm font-bold shadow-xs cursor-pointer transition-all"
          >
            <span>تسجيل الدخول وربط Google Forms</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Settings & Shareable link (4 Cols) */}
          <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-[#D6CFC7] shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-[#D6CFC7]/50">
              <Send className="w-4 h-4 text-[#5D6D5F]" />
              <h3 className="text-sm font-bold text-[#4A443D]">
                رابط مشاركة النموذج الرسمي
              </h3>
            </div>

            {formsResponderUrl ? (
              <div className="space-y-3 text-xs">
                <p className="text-[#7A7267] leading-relaxed">
                  شارك هذا الرابط مع منسوبي الإدارات أو الموظفين لطلب إصدار خطابات ومعاملات رسمية:
                </p>

                <div className="flex items-center gap-1.5 p-2 bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl">
                  <input
                    type="text"
                    readOnly
                    value={formsResponderUrl}
                    className="flex-1 bg-transparent text-[11px] font-mono text-[#4A443D] outline-hidden overflow-ellipsis"
                  />
                  <button
                    onClick={() => copyToClipboard(formsResponderUrl)}
                    className="p-1.5 rounded-lg bg-white border border-[#D6CFC7] hover:bg-[#FAF7F2] text-[#4A443D] shrink-0 cursor-pointer"
                    title="نسخ الرابط"
                  >
                    {copiedLink ? <Check className="w-4 h-4 text-[#5D6D5F]" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="bg-[#FAF7F2] border border-[#D6CFC7] rounded-xl p-3 text-[11px] text-[#4A443D] space-y-1">
                  <span className="font-bold block text-[#5D6D5F]">الحقول المتضمنة بالنموذج:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-[#7A7267]">
                    <li>اسم مقدم الطلب والإدارة التابع لها</li>
                    <li>نوع المعاملة والخطاب</li>
                    <li>الجهة والمكرم الموجه إليه</li>
                    <li>موضوع وتفاصيل الخطاب</li>
                    <li>درجة الاستعجال والأهمية</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 space-y-3">
                <p className="text-xs text-[#7A7267]">
                  لم يتم إنشاء نموذج Google Forms بعد. اضغط على الزر أدناه لتوليد النموذج فوراً.
                </p>
                <button
                  onClick={onCreateForm}
                  disabled={isCreatingForm}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#5D6D5F] hover:bg-[#4E5C50] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>توليد النموذج الآن</span>
                </button>
              </div>
            )}
          </div>

          {/* Incoming Requests Queue (8 Cols) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#D6CFC7] shadow-xs overflow-hidden">
            <div className="p-4 border-b border-[#D6CFC7] flex items-center justify-between bg-[#F1EDE7]">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-[#4A443D]" />
                <h3 className="text-sm font-bold text-[#4A443D]">
                  طلبات الخطابات الواردة عبر النموذج ({sampleRequests.length})
                </h3>
              </div>
            </div>

            <div className="divide-y divide-[#D6CFC7]/40 text-xs">
              {sampleRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF7F2] transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#4A443D] text-sm">{req.subject}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F1EDE7] text-[#4A443D]">
                        {req.type}
                      </span>
                      {req.priority === 'عاجل' && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#F7ECEB] text-[#8A4543] border border-[#E8C8C6]">
                          عاجل
                        </span>
                      )}
                    </div>
                    <div className="text-[#7A7267]">
                      مقدم الطلب: <strong className="text-[#4A443D]">{req.applicant}</strong>
                    </div>
                    <div className="text-[11px] text-[#7A7267]">
                      الموجه إليه: {req.recipient} • {req.date}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onConvertRequestToLetter({
                        applicant: req.applicant,
                        type: req.type,
                        recipient: req.recipient,
                        subject: req.subject,
                        priority: req.priority,
                      });
                      confetti({ particleCount: 30, spread: 60 });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#5D6D5F] hover:bg-[#4E5C50] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
                  >
                    <span>تحويل إلى خطاب في المحرر</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
