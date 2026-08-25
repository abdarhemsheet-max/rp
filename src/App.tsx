import React, { useState, useEffect } from 'react';
import {
  Correspondence,
  CorrespondenceTemplate,
  WorkspaceSyncState,
} from './types';
import { INITIAL_CORRESPONDENCE_LIST } from './data/initialData';
import { DEFAULT_TEMPLATES } from './data/defaultTemplates';
import { Navbar } from './components/Navbar';
import { CorrespondenceEditor } from './components/CorrespondenceEditor';
import { CorrespondenceLedger } from './components/CorrespondenceLedger';
import { TemplateLibrary } from './components/TemplateLibrary';
import { DriveVault } from './components/DriveVault';
import { FormsManager } from './components/FormsManager';
import { ConfirmationModal } from './components/ConfirmationModal';
import {
  initAuth,
  googleSignIn,
  logout,
  getAccessToken,
} from './services/auth';
import {
  exportCorrespondenceToGoogleDocs,
  syncCorrespondenceToGoogleSheets,
  getOrCreateArchiveFolder,
  uploadLetterOrAttachmentToDrive,
  listFilesInDriveFolder,
  createCorrespondenceRequestForm,
  DriveFileInfo,
  DriveFolderInfo,
} from './services/workspace';
import { generateReferenceNumber, getTodayHijriAndGregorian } from './utils/helpers';
import confetti from 'canvas-confetti';

const STORAGE_KEY_DOCS = 'OFFICIAL_CORRESPONDENCE_ITEMS_V1';
const STORAGE_KEY_TEMPLATES = 'OFFICIAL_CORRESPONDENCE_TEMPLATES_V1';
const STORAGE_KEY_WORKSPACE_META = 'OFFICIAL_WORKSPACE_META_V1';

export default function App() {
  // 1. Correspondence & Template State
  const [correspondences, setCorrespondences] = useState<Correspondence[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_DOCS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved docs', e);
      }
    }
    return INITIAL_CORRESPONDENCE_LIST;
  });

  const [templates, setTemplates] = useState<CorrespondenceTemplate[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_TEMPLATES);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved templates', e);
      }
    }
    return DEFAULT_TEMPLATES;
  });

  // 2. Active Letter in Editor
  const [currentDoc, setCurrentDoc] = useState<Correspondence>(() => {
    return correspondences[0] || INITIAL_CORRESPONDENCE_LIST[0];
  });

  // 3. Navigation Tab
  const [activeTab, setActiveTab] = useState<'editor' | 'ledger' | 'templates' | 'drive' | 'forms'>('editor');

  // 4. Google Workspace Sync State
  const [workspaceState, setWorkspaceState] = useState<WorkspaceSyncState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_WORKSPACE_META);
    if (saved) {
      try {
        return { ...JSON.parse(saved), isLoggedIn: false };
      } catch (e) {}
    }
    return { isLoggedIn: false };
  });

  // 5. Drive Vault & Async States
  const [driveFolder, setDriveFolder] = useState<DriveFolderInfo | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFileInfo[]>([]);
  const [isLoadingDriveFiles, setIsLoadingDriveFiles] = useState(false);
  const [isUploadingDrive, setIsUploadingDrive] = useState(false);
  const [isSavingDrive, setIsSavingDrive] = useState(false);
  const [isExportingDocs, setIsExportingDocs] = useState(false);
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [isCreatingForm, setIsCreatingForm] = useState(false);

  // 6. Confirmation Modal State for Destructive Operations
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // 7. Notification Toast
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Save documents to localStorage on changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DOCS, JSON.stringify(correspondences));
  }, [correspondences]);

  // Save templates to localStorage on changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(templates));
  }, [templates]);

  // Save workspace metadata
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_WORKSPACE_META, JSON.stringify(workspaceState));
  }, [workspaceState]);

  // Init Auth listener on load
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setWorkspaceState((prev) => ({
          ...prev,
          isLoggedIn: true,
          userEmail: user.email || '',
          userName: user.displayName || 'مستخدم Google',
          userPhoto: user.photoURL || '',
        }));
        loadDriveVaultData(token);
      },
      () => {
        setWorkspaceState((prev) => ({ ...prev, isLoggedIn: false }));
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch Drive folder & files
  const loadDriveVaultData = async (token?: string) => {
    try {
      const accessToken = token || (await getAccessToken());
      if (!accessToken) return;

      setIsLoadingDriveFiles(true);
      const folder = await getOrCreateArchiveFolder(accessToken);
      setDriveFolder(folder);
      setWorkspaceState((prev) => ({
        ...prev,
        driveFolderId: folder.id,
        driveFolderUrl: folder.webViewLink,
      }));

      const files = await listFilesInDriveFolder(accessToken, folder.id);
      setDriveFiles(files);
    } catch (err) {
      console.error('Error loading Drive folder:', err);
    } finally {
      setIsLoadingDriveFiles(false);
    }
  };

  // Google Sign In
  const handleGoogleSignIn = async () => {
    try {
      const res = await googleSignIn();
      if (res) {
        setWorkspaceState((prev) => ({
          ...prev,
          isLoggedIn: true,
          userEmail: res.user.email || '',
          userName: res.user.displayName || 'مستخدم Google',
          userPhoto: res.user.photoURL || '',
        }));
        showToast('تم تسجيل الدخول وربط Google Workspace بنجاح!', 'success');
        confetti({ particleCount: 40, spread: 60 });
        loadDriveVaultData(res.accessToken);
      }
    } catch (err: any) {
      showToast(err.message || 'فشل تسجيل الدخول باستخدام Google', 'error');
    }
  };

  // Google Logout
  const handleGoogleLogout = async () => {
    await logout();
    setWorkspaceState((prev) => ({ ...prev, isLoggedIn: false }));
    setDriveFolder(null);
    setDriveFiles([]);
    showToast('تم تسجيل الخروج من Google Workspace', 'info');
  };

  // Create brand new blank letter
  const handleCreateNewLetter = () => {
    const { hijri, gregorian } = getTodayHijriAndGregorian();
    const newDoc: Correspondence = {
      id: 'cor-' + Date.now(),
      referenceNumber: generateReferenceNumber('outward'),
      title: 'خطاب رسمي جديد',
      subject: '',
      type: 'outward',
      priority: 'normal',
      status: 'draft',
      dateHijri: hijri,
      dateGregorian: gregorian,
      senderOrganization: 'المملكة العربية السعودية',
      senderDepartment: 'الإدارة العامة للشؤون الإدارية',
      senderName: workspaceState.userName || 'المفوض بالتوقيع',
      senderTitle: 'المدير التنفيذي',
      recipientOrganization: '',
      recipientTitle: 'سعادة /',
      recipientName: '',
      openingGreeting: 'السلام عليكم ورحمة الله وبركاته،،، وبعد:',
      body: '',
      closingGreeting: 'وتفضلوا بقبول خالص التحية والتقدير والامتنان،،،',
      signatoryName: workspaceState.userName || 'اسم المسؤول',
      signatoryTitle: 'المفوض بالتوقيع',
      watermark: 'لا يوجد',
      showBarcode: true,
      showStamp: true,
      stampText: 'خاتم الاعتماد الرسمي',
      attachments: [],
      copiesTo: [],
      tags: ['صادر'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setCurrentDoc(newDoc);
    setCorrespondences((prev) => [newDoc, ...prev]);
    setActiveTab('editor');
    showToast('تم إنشاء مسودة خطاب جديد بنجاح', 'success');
  };

  // Update current document in list
  const handleUpdateDoc = (updated: Correspondence) => {
    setCurrentDoc(updated);
    setCorrespondences((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  // Save to ledger feedback
  const handleSaveToLedger = (docToSave: Correspondence) => {
    handleUpdateDoc(docToSave);
    showToast('تم حفظ وتحديث بيانات الخطاب في السجل العام بنجاح', 'success');
    confetti({ particleCount: 30, spread: 50 });
  };

  // Delete correspondence with mandatory confirmation
  const handleDeleteDoc = (docId: string) => {
    const docToDelete = correspondences.find((c) => c.id === docId);
    setConfirmModal({
      isOpen: true,
      title: 'حذف المراسلة من السجل',
      message: `هل أنت متأكد من رغبتك في حذف المراسلة "${docToDelete?.subject || docToDelete?.referenceNumber || 'هذا الخطاب'}"؟ لا يمكن التراجع عن هذا الإجراء.`,
      onConfirm: () => {
        setCorrespondences((prev) => prev.filter((c) => c.id !== docId));
        if (currentDoc.id === docId) {
          const remaining = correspondences.filter((c) => c.id !== docId);
          if (remaining.length > 0) setCurrentDoc(remaining[0]);
        }
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        showToast('تم حذف المراسلة من السجل بنجاح', 'info');
      },
    });
  };

  // Export to Google Docs
  const handleExportGoogleDocs = async (doc: Correspondence) => {
    let token = await getAccessToken();
    if (!token) {
      await handleGoogleSignIn();
      token = await getAccessToken();
      if (!token) return;
    }

    try {
      setIsExportingDocs(true);
      const result = await exportCorrespondenceToGoogleDocs(doc, token);
      const updated = {
        ...doc,
        googleDocsId: result.docId,
        googleDocsUrl: result.url,
      };
      handleUpdateDoc(updated);
      showToast('تم تصدير وتوليد الخطاب في Google Docs بنجاح!', 'success');
      confetti({ particleCount: 40, spread: 60 });
    } catch (err: any) {
      showToast(err.message || 'فشل التصدير إلى Google Docs', 'error');
    } finally {
      setIsExportingDocs(false);
    }
  };

  // Save/Archive Letter to Google Drive
  const handleSaveToGoogleDrive = async (doc: Correspondence) => {
    let token = await getAccessToken();
    if (!token) {
      await handleGoogleSignIn();
      token = await getAccessToken();
      if (!token) return;
    }

    try {
      setIsSavingDrive(true);
      const folder = driveFolder || (await getOrCreateArchiveFolder(token));
      setDriveFolder(folder);

      // Create a formatted text/HTML representation blob
      const contentText = `
المملكة العربية السعودية
${doc.senderOrganization} - ${doc.senderDepartment}
الرقم الإشاري: ${doc.referenceNumber} | التاريخ: ${doc.dateHijri} (${doc.dateGregorian})
==================================================

بسم الله الرحمن الرحيم

إلى: ${doc.recipientTitle} / ${doc.recipientName}
الجهة: ${doc.recipientOrganization}

الموضوع: ${doc.subject}

${doc.openingGreeting}

${doc.body}

${doc.closingGreeting}

${doc.signatoryTitle}: ${doc.signatoryName}
==================================================
`;
      const blob = new Blob([contentText], { type: 'text/plain;charset=utf-8' });
      const filename = `${doc.referenceNumber.replace(/[\/\\]/g, '_')}_${doc.subject.substring(0, 30)}.txt`;

      const uploadResult = await uploadLetterOrAttachmentToDrive(token, {
        name: filename,
        mimeType: 'text/plain',
        contentBlob: blob,
        description: `خطاب رسمي - ${doc.subject}`,
        folderId: folder.id,
      });

      const updated = {
        ...doc,
        googleDriveFileId: uploadResult.id,
        googleDriveUrl: uploadResult.webViewLink,
      };
      handleUpdateDoc(updated);
      loadDriveVaultData(token);
      showToast('تم حفظ وأرشفة الخطاب في مجلد Google Drive بنجاح!', 'success');
      confetti({ particleCount: 40, spread: 60 });
    } catch (err: any) {
      showToast(err.message || 'فشل الحفظ في Google Drive', 'error');
    } finally {
      setIsSavingDrive(false);
    }
  };

  // Upload custom file/scan to Google Drive
  const handleUploadFileToDrive = async (file: File) => {
    let token = await getAccessToken();
    if (!token) {
      await handleGoogleSignIn();
      token = await getAccessToken();
      if (!token) return;
    }

    try {
      setIsUploadingDrive(true);
      const folder = driveFolder || (await getOrCreateArchiveFolder(token));
      setDriveFolder(folder);

      await uploadLetterOrAttachmentToDrive(token, {
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        contentBlob: file,
        folderId: folder.id,
      });

      await loadDriveVaultData(token);
      showToast(`تم رفع المستند "${file.name}" إلى مجلد الأرشيف في Drive`, 'success');
    } finally {
      setIsUploadingDrive(false);
    }
  };

  // Sync entire ledger to Google Sheets
  const handleSyncGoogleSheets = async () => {
    let token = await getAccessToken();
    if (!token) {
      await handleGoogleSignIn();
      token = await getAccessToken();
      if (!token) return;
    }

    try {
      setIsSyncingSheets(true);
      const result = await syncCorrespondenceToGoogleSheets(
        correspondences,
        token,
        workspaceState.sheetsLedgerId
      );

      setWorkspaceState((prev) => ({
        ...prev,
        sheetsLedgerId: result.spreadsheetId,
        sheetsLedgerUrl: result.url,
        lastSyncDate: new Date().toISOString(),
      }));

      showToast('تمت مزامنة كامل سجل الصادر والوارد مع Google Sheets بنجاح!', 'success');
      confetti({ particleCount: 50, spread: 70 });
    } catch (err: any) {
      showToast(err.message || 'فشل مزامنة السجل مع Google Sheets', 'error');
    } finally {
      setIsSyncingSheets(false);
    }
  };

  // Create Google Forms request intake form
  const handleCreateRequestForm = async () => {
    let token = await getAccessToken();
    if (!token) {
      await handleGoogleSignIn();
      token = await getAccessToken();
      if (!token) return;
    }

    try {
      setIsCreatingForm(true);
      const result = await createCorrespondenceRequestForm(token);
      setWorkspaceState((prev) => ({
        ...prev,
        formsId: result.formId,
        formsUrl: result.responderUrl,
      }));
      showToast('تم إنشاء نموذج طلب الخطابات في Google Forms بنجاح!', 'success');
      confetti({ particleCount: 45, spread: 65 });
    } catch (err: any) {
      showToast(err.message || 'فشل إنشاء نموذج Google Forms', 'error');
    } finally {
      setIsCreatingForm(false);
    }
  };

  // Use a template from library
  const handleUseTemplate = (tpl: CorrespondenceTemplate) => {
    const { hijri, gregorian } = getTodayHijriAndGregorian();
    const newDocFromTpl: Correspondence = {
      id: 'cor-' + Date.now(),
      referenceNumber: generateReferenceNumber(tpl.defaultType),
      title: tpl.title,
      subject: tpl.defaultSubject,
      type: tpl.defaultType,
      priority: tpl.defaultPriority,
      status: 'draft',
      dateHijri: hijri,
      dateGregorian: gregorian,
      senderOrganization: 'المملكة العربية السعودية',
      senderDepartment: 'الإدارة العامة للشؤون الإدارية',
      senderName: workspaceState.userName || 'المفوض بالتوقيع',
      senderTitle: 'المدير التنفيذي',
      recipientOrganization: '',
      recipientTitle: tpl.defaultRecipientTitle,
      recipientName: tpl.defaultRecipientName || '',
      openingGreeting: tpl.defaultOpeningGreeting,
      body: tpl.defaultBody,
      closingGreeting: tpl.defaultClosingGreeting,
      signatoryName: workspaceState.userName || 'اسم المسؤول',
      signatoryTitle: 'المفوض بالتوقيع',
      watermark: tpl.watermark || 'لا يوجد',
      showBarcode: true,
      showStamp: true,
      stampText: 'خاتم الاعتماد الرسمي',
      attachments: [],
      copiesTo: [],
      tags: [tpl.category],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setCurrentDoc(newDocFromTpl);
    setCorrespondences((prev) => [newDocFromTpl, ...prev]);
    setActiveTab('editor');
    showToast(`تم فتح قالب "${tpl.title}" في المحرر بنجاح`, 'success');
  };

  // Convert incoming form request into a draft letter in editor
  const handleConvertRequestToLetter = (req: {
    applicant: string;
    type: string;
    recipient: string;
    subject: string;
    priority: string;
  }) => {
    const { hijri, gregorian } = getTodayHijriAndGregorian();
    const mappedType: Correspondence['type'] = req.type.includes('مذكرة')
      ? 'internal'
      : req.type.includes('تعميم')
      ? 'circular'
      : 'outward';

    const newDoc: Correspondence = {
      id: 'cor-' + Date.now(),
      referenceNumber: generateReferenceNumber(mappedType),
      title: req.subject,
      subject: req.subject,
      type: mappedType,
      priority: req.priority === 'عاجل' ? 'urgent' : 'normal',
      status: 'draft',
      dateHijri: hijri,
      dateGregorian: gregorian,
      senderOrganization: 'المملكة العربية السعودية',
      senderDepartment: req.applicant.split('-')[1]?.trim() || 'الإدارة العامة',
      senderName: workspaceState.userName || 'المفوض بالتوقيع',
      senderTitle: 'المدير التنفيذي',
      recipientOrganization: req.recipient.split('-')[0]?.trim() || req.recipient,
      recipientTitle: 'سعادة /',
      recipientName: req.recipient.split('-')[1]?.trim() || req.recipient,
      openingGreeting: 'السلام عليكم ورحمة الله وبركاته،،، وبعد:',
      body: `إشارة إلى الطلب المقدم من ${req.applicant} بخصوص ${req.subject}؛

يرجى التكرم بالاطلاع واتخاذ اللازم وفق اللوائح المعتمدة.`,
      closingGreeting: 'وتفضلوا بقبول خالص التحية والتقدير،،،',
      signatoryName: workspaceState.userName || 'اسم المسؤول',
      signatoryTitle: 'المفوض بالتوقيع',
      watermark: 'لا يوجد',
      showBarcode: true,
      showStamp: true,
      stampText: 'خاتم الاعتماد الرسمي',
      attachments: [],
      copiesTo: [req.applicant],
      tags: ['طلب نموذج'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setCurrentDoc(newDoc);
    setCorrespondences((prev) => [newDoc, ...prev]);
    setActiveTab('editor');
    showToast('تم تحويل الطلب إلى مسودة خطاب في المحرر بنجاح!', 'success');
  };

  // Stats calculation
  const stats = {
    total: correspondences.length,
    outward: correspondences.filter((c) => c.type === 'outward').length,
    inward: correspondences.filter((c) => c.type === 'inward').length,
    drafts: correspondences.filter((c) => c.status === 'draft').length,
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#4A443D] flex flex-col selection:bg-[#5D6D5F] selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 left-6 z-50 px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-3 text-xs font-bold animate-in fade-in slide-in-from-bottom-3 duration-200 no-print ${
            toastMessage.type === 'success'
              ? 'bg-[#5D6D5F] text-white border-[#4E5C50]'
              : toastMessage.type === 'error'
              ? 'bg-[#8A4543] text-white border-[#743A38]'
              : 'bg-[#4A443D] text-white border-[#38332E]'
          }`}
        >
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Main Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        workspaceState={workspaceState}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleLogout={handleGoogleLogout}
        onNewLetter={handleCreateNewLetter}
        stats={stats}
      />

      {/* Main Tab Views */}
      <main className="flex-1">
        {activeTab === 'editor' && (
          <CorrespondenceEditor
            currentDoc={currentDoc}
            onUpdateDoc={handleUpdateDoc}
            onSaveToLedger={handleSaveToLedger}
            onExportGoogleDocs={handleExportGoogleDocs}
            onSaveToGoogleDrive={handleSaveToGoogleDrive}
            isExportingDocs={isExportingDocs}
            isSavingDrive={isSavingDrive}
            isLoggedInWorkspace={workspaceState.isLoggedIn}
            onGoogleSignIn={handleGoogleSignIn}
          />
        )}

        {activeTab === 'ledger' && (
          <CorrespondenceLedger
            items={correspondences}
            onSelectDoc={(doc) => {
              setCurrentDoc(doc);
              setActiveTab('editor');
            }}
            onDeleteDoc={handleDeleteDoc}
            onSyncGoogleSheets={handleSyncGoogleSheets}
            isSyncingSheets={isSyncingSheets}
            sheetsUrl={workspaceState.sheetsLedgerUrl}
            onNewLetter={handleCreateNewLetter}
          />
        )}

        {activeTab === 'templates' && (
          <TemplateLibrary
            templates={templates}
            onUseTemplate={handleUseTemplate}
            onCreateCustomTemplate={(newTpl) => {
              setTemplates((prev) => [newTpl, ...prev]);
              showToast('تمت إضافة القالب الجديد بنجاح!', 'success');
            }}
            onDeleteCustomTemplate={(tplId) => {
              setConfirmModal({
                isOpen: true,
                title: 'حذف القالب المخصص',
                message: 'هل أنت متأكد من حذف هذا القالب؟',
                onConfirm: () => {
                  setTemplates((prev) => prev.filter((t) => t.id !== tplId));
                  setConfirmModal((prev) => ({ ...prev, isOpen: false }));
                  showToast('تم حذف القالب المخصص', 'info');
                },
              });
            }}
          />
        )}

        {activeTab === 'drive' && (
          <DriveVault
            folderInfo={driveFolder}
            files={driveFiles}
            isLoadingFiles={isLoadingDriveFiles}
            onRefreshFiles={() => loadDriveVaultData()}
            onUploadFile={handleUploadFileToDrive}
            isUploading={isUploadingDrive}
            isLoggedInWorkspace={workspaceState.isLoggedIn}
            onGoogleSignIn={handleGoogleSignIn}
            onAttachFileToActiveLetter={(file) => {
              const newAtt = {
                id: 'att-drive-' + Date.now(),
                name: file.name,
                size: Number(file.size || 0),
                type: file.mimeType,
                driveFileId: file.id,
                driveUrl: file.webViewLink,
                uploadDate: new Date().toISOString(),
              };
              handleUpdateDoc({
                ...currentDoc,
                attachments: [...(currentDoc.attachments || []), newAtt],
              });
              setActiveTab('editor');
              showToast(`تم إرفاق الملف "${file.name}" بالخطاب المفتوح في المحرر`, 'success');
            }}
          />
        )}

        {activeTab === 'forms' && (
          <FormsManager
            formsId={workspaceState.formsId}
            formsEditUrl={workspaceState.formsId ? `https://docs.google.com/forms/d/${workspaceState.formsId}/edit` : undefined}
            formsResponderUrl={workspaceState.formsUrl}
            onCreateForm={handleCreateRequestForm}
            isCreatingForm={isCreatingForm}
            isLoggedInWorkspace={workspaceState.isLoggedIn}
            onGoogleSignIn={handleGoogleSignIn}
            onConvertRequestToLetter={handleConvertRequestToLetter}
          />
        )}
      </main>
    </div>
  );
}
