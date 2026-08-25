export type CorrespondenceType = 'outward' | 'inward' | 'internal' | 'circular' | 'decision';
export type CorrespondencePriority = 'normal' | 'urgent' | 'top_urgent' | 'confidential' | 'secret';
export type CorrespondenceStatus = 'draft' | 'under_review' | 'approved' | 'sent' | 'received' | 'archived';

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl?: string;
  driveFileId?: string;
  driveUrl?: string;
  uploadDate: string;
}

export interface Correspondence {
  id: string;
  referenceNumber: string; // الرقم الإشاري / رقم القيد
  title: string; // عنوان المراسلة الداخلي
  subject: string; // الموضوع
  type: CorrespondenceType;
  priority: CorrespondencePriority;
  status: CorrespondenceStatus;
  
  // تواريخ
  dateHijri: string;
  dateGregorian: string;
  
  // الجهات
  senderOrganization: string;
  senderDepartment: string;
  senderName: string;
  senderTitle: string;
  
  recipientOrganization: string;
  recipientDepartment?: string;
  recipientTitle: string; // المكرم / سعادة / معالي
  recipientName: string;
  
  // محتوى الخطاب
  openingGreeting: string; // التحية الافتتاحية: السلام عليكم ورحمة الله وبركاته، وبعد:
  body: string; // متن الخطاب
  bodyPages?: string[]; // صفحات الخطاب المتعددة (للخطابات التي تتجاوز صفحة واحدة)
  closingGreeting: string; // التحية الختامية: وتفضلوا بقبول وافر التحية والتقدير،،،
  
  // توقيع واعتماد
  signatoryName: string;
  signatoryTitle: string;
  signatoryDepartment?: string;
  
  // خيارات ورقية وتوثيق
  watermark?: string; // مسودة / سري / عاجل / معتمد / لا يوجد
  showBarcode: boolean;
  showStamp: boolean;
  stampText: string;
  stampDepartment?: string;
  
  // ترويسة وتذييل
  headerLogo?: string;
  headerSubtitle?: string;
  footerContact?: string;
  
  // مرفقات وإحالات
  attachments: Attachment[];
  copiesTo: string[]; // نسخ مع التحية (الإحالات)
  notes?: string; // ملاحظات سرية داخلية
  tags: string[];
  
  // روابط Google Workspace
  googleDocsId?: string;
  googleDocsUrl?: string;
  googleDriveFileId?: string;
  googleDriveUrl?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface CorrespondenceTemplate {
  id: string;
  title: string;
  category: 'formal_letters' | 'internal_memos' | 'circulars' | 'certificates' | 'authorizations' | 'administrative';
  description: string;
  defaultSubject: string;
  defaultOpeningGreeting: string;
  defaultBody: string;
  defaultBodyPages?: string[];
  defaultClosingGreeting: string;
  defaultRecipientTitle: string;
  defaultRecipientName?: string;
  defaultPriority: CorrespondencePriority;
  defaultType: CorrespondenceType;
  watermark?: string;
  isSystem?: boolean;
}

export interface WorkspaceSyncState {
  isLoggedIn: boolean;
  userEmail?: string;
  userName?: string;
  userPhoto?: string;
  lastSyncDate?: string;
  sheetsLedgerId?: string;
  sheetsLedgerUrl?: string;
  driveFolderId?: string;
  driveFolderUrl?: string;
  formsId?: string;
  formsUrl?: string;
}
