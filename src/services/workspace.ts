import { Correspondence, Attachment } from '../types';

export interface DriveFolderInfo {
  id: string;
  name: string;
  webViewLink: string;
}

export interface DriveFileInfo {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  webViewLink?: string;
  iconLink?: string;
}

// -------------------------------------------------------------
// 1. Google Docs Integration (تصدير وتوليد الخطابات في Google Docs)
// -------------------------------------------------------------
export async function exportCorrespondenceToGoogleDocs(
  doc: Correspondence,
  token: string
): Promise<{ docId: string; url: string }> {
  // Step A: Create blank Google Doc
  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: `${doc.referenceNumber || 'خطاب'} - ${doc.subject || 'مراسلة رسمية'}`,
    }),
  });

  if (!createRes.ok) {
    const err = await createRes.json().catch(() => ({}));
    throw new Error(err.error?.message || 'فشل إنشاء مستند Google Docs');
  }

  const newDoc = await createRes.json();
  const documentId = newDoc.documentId;

  // Step B: Format content with official Arabic administrative layout
  const headerMeta = `${doc.senderOrganization || 'المملكة العربية السعودية'}\n${doc.senderDepartment || 'الإدارة العامة'}\n\n`;
  const referenceInfo = `الرقم الإشاري: ${doc.referenceNumber || '---'}\nالتاريخ الهجري: ${doc.dateHijri || '---'}\nالتاريخ الميلادي: ${doc.dateGregorian || '---'}\nالمرفقات: ${doc.attachments?.length > 0 ? `${doc.attachments.length} مرفق` : 'لا يوجد'}\nالأولوية: ${doc.priority}\n\n`;
  const basmalah = `بسم الله الرحمن الرحيم\n\n`;
  const recipientBlock = `إلى: ${doc.recipientTitle || 'المكرم'} / ${doc.recipientName || '---'}\nالجهة: ${doc.recipientOrganization || '---'}\n\n`;
  const subjectLine = `الموضوع: ${doc.subject || '---'}\n\n`;
  const openingGreeting = `${doc.openingGreeting || 'السلام عليكم ورحمة الله وبركاته، وبعد:'}\n\n`;
  const letterBody = `${doc.body || ''}\n\n`;
  const closingGreeting = `${doc.closingGreeting || 'وتفضلوا بقبول فائق التحية والتقدير،،،'}\n\n`;
  const signatureBlock = `${doc.signatoryTitle || 'المفوض بالتوقيع'}\n${doc.signatoryName || '---'}\n${doc.signatoryDepartment ? `(${doc.signatoryDepartment})` : ''}\n\n`;
  const copiesBlock = doc.copiesTo && doc.copiesTo.length > 0 ? `نسخة مع التحية إلى:\n${doc.copiesTo.map((c) => `- ${c}`).join('\n')}\n` : '';

  const fullText = headerMeta + referenceInfo + basmalah + recipientBlock + subjectLine + openingGreeting + letterBody + closingGreeting + signatureBlock + copiesBlock;

  // Batch update to insert text
  const updateRes = await fetch(`https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: [
        {
          insertText: {
            location: { index: 1 },
            text: fullText,
          },
        },
      ],
    }),
  });

  if (!updateRes.ok) {
    console.warn('Could not batch update doc text formatting, using created doc as is.');
  }

  const url = `https://docs.google.com/document/d/${documentId}/edit`;
  return { docId: documentId, url };
}

// -------------------------------------------------------------
// 2. Google Sheets Integration (سجل الصادر والوارد العام)
// -------------------------------------------------------------
export async function syncCorrespondenceToGoogleSheets(
  items: Correspondence[],
  token: string,
  existingSpreadsheetId?: string
): Promise<{ spreadsheetId: string; url: string }> {
  let spreadsheetId = existingSpreadsheetId;

  // If no spreadsheet ID exists, create a new one
  if (!spreadsheetId) {
    const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title: 'سجل الصادر والوارد العام - منظومة المراسلات والخطابات الرسمية',
          locale: 'ar_SA',
          autoRecalc: 'ON_CHANGE',
        },
        sheets: [
          {
            properties: {
              title: 'سجل المراسلات',
              rightToLeft: true,
              gridProperties: {
                frozenRowCount: 1,
              },
            },
          },
        ],
      }),
    });

    if (!createRes.ok) {
      const err = await createRes.json().catch(() => ({}));
      throw new Error(err.error?.message || 'فشل إنشاء جدول Google Sheets للسجل');
    }

    const created = await createRes.json();
    spreadsheetId = created.spreadsheetId;

    // Add Header row
    const headers = [
      ['الرقم الإشاري', 'نوع المراسلة', 'الموضوع', 'المرسل / الإدارة', 'الجهة الموجه إليها', 'التاريخ الهجري', 'التاريخ الميلادي', 'درجة الأولوية', 'الحالة', 'المسؤول الموقع', 'رابط المستند Google Docs', 'تاريخ الإدراج'],
    ];

    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A1:L1?valueInputOption=USER_ENTERED`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: headers }),
    });
  }

  // Map rows
  const typeMap: Record<string, string> = {
    outward: 'صادر رسمي',
    inward: 'وارد رسمي',
    internal: 'مذكرة داخلية',
    circular: 'تعميم إداري',
    decision: 'قرار إداري',
  };

  const priorityMap: Record<string, string> = {
    normal: 'عادي',
    urgent: 'عاجل',
    top_urgent: 'عاجل جداً وسري',
    confidential: 'سري',
    secret: 'سري للغاية',
  };

  const statusMap: Record<string, string> = {
    draft: 'مسودة',
    under_review: 'قيد المراجعة',
    approved: 'معتمد',
    sent: 'تم التصدير',
    received: 'تم الاستلام',
    archived: 'مؤرشف',
  };

  const rows = items.map((item) => [
    item.referenceNumber || '---',
    typeMap[item.type] || item.type,
    item.subject || item.title || '---',
    `${item.senderDepartment || ''} - ${item.senderName || ''}`,
    `${item.recipientTitle || ''} / ${item.recipientName || ''} (${item.recipientOrganization || ''})`,
    item.dateHijri || '---',
    item.dateGregorian || '---',
    priorityMap[item.priority] || item.priority,
    statusMap[item.status] || item.status,
    item.signatoryName || '---',
    item.googleDocsUrl || 'لم ينشأ بعد',
    new Date(item.createdAt || Date.now()).toLocaleDateString('ar-SA'),
  ]);

  // Update rows in spreadsheet (Overwrite whole ledger content from row 2)
  if (rows.length > 0) {
    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A2:L${rows.length + 2}?valueInputOption=USER_ENTERED`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    });
  }

  const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
  return { spreadsheetId: spreadsheetId!, url };
}

// -------------------------------------------------------------
// 3. Google Drive Integration (الأرشيف والحفظ والمجلدات)
// -------------------------------------------------------------
export async function getOrCreateArchiveFolder(token: string): Promise<DriveFolderInfo> {
  const folderName = 'أرشيف المراسلات والخطابات الرسمية';

  // Search if folder exists
  const query = encodeURIComponent(`mimeType='application/vnd.google-apps.folder' and name='${folderName}' and trashed=false`);
  const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,webViewLink)`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (searchRes.ok) {
    const data = await searchRes.json();
    if (data.files && data.files.length > 0) {
      return {
        id: data.files[0].id,
        name: data.files[0].name,
        webViewLink: data.files[0].webViewLink || `https://drive.google.com/drive/folders/${data.files[0].id}`,
      };
    }
  }

  // Create folder
  const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      description: 'مجلد الأرشيف الرقمي الموحد للخطابات والمراسلات الصادرة والواردة والمستندات الورقية',
    }),
  });

  if (!createRes.ok) {
    throw new Error('فشل إنشاء مجلد الأرشيف في Google Drive');
  }

  const createdFolder = await createRes.json();
  return {
    id: createdFolder.id,
    name: folderName,
    webViewLink: `https://drive.google.com/drive/folders/${createdFolder.id}`,
  };
}

export async function uploadLetterOrAttachmentToDrive(
  token: string,
  fileMeta: { name: string; mimeType: string; contentBlob: Blob; description?: string; folderId?: string }
): Promise<{ id: string; name: string; webViewLink: string }> {
  // Use multipart upload to upload metadata + file content in one call
  const metadata = {
    name: fileMeta.name,
    mimeType: fileMeta.mimeType,
    description: fileMeta.description || 'مستند مراسلة رسمية',
    parents: fileMeta.folderId ? [fileMeta.folderId] : undefined,
  };

  const boundary = 'foo_bar_baz_boundary_' + Date.now();
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const metadataPart = `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}`;
  const fileHeader = `\r\n--${boundary}\r\nContent-Type: ${fileMeta.mimeType}\r\n\r\n`;

  const metaBlob = new Blob([metadataPart, fileHeader], { type: 'text/plain' });
  const closeBlob = new Blob([closeDelimiter], { type: 'text/plain' });

  const multipartBody = new Blob([metaBlob, fileMeta.contentBlob, closeBlob], {
    type: `multipart/related; boundary=${boundary}`,
  });

  const uploadRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: multipartBody,
  });

  if (!uploadRes.ok) {
    const err = await uploadRes.json().catch(() => ({}));
    throw new Error(err.error?.message || 'فشل رفع المستند إلى Google Drive');
  }

  const result = await uploadRes.json();
  return {
    id: result.id,
    name: result.name,
    webViewLink: result.webViewLink || `https://drive.google.com/file/d/${result.id}/view`,
  };
}

export async function listFilesInDriveFolder(token: string, folderId: string): Promise<DriveFileInfo[]> {
  const query = encodeURIComponent(`'${folderId}' in parents and trashed=false`);
  const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,mimeType,size,createdTime,webViewLink,iconLink)&orderBy=createdTime desc`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    return [];
  }

  const data = await res.json();
  return data.files || [];
}

// -------------------------------------------------------------
// 4. Google Forms Integration (إنشاء نموذج طلب خطاب / معاملة)
// -------------------------------------------------------------
export async function createCorrespondenceRequestForm(
  token: string
): Promise<{ formId: string; editUrl: string; responderUrl: string }> {
  // Step 1: Create Form
  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: 'نموذج طلب إصدار خطاب ومراسلة رسمية',
        documentTitle: 'نموذج طلب إصدار خطاب رسمي',
      },
    }),
  });

  if (!createRes.ok) {
    const err = await createRes.json().catch(() => ({}));
    throw new Error(err.error?.message || 'فشل إنشاء نموذج Google Forms');
  }

  const createdForm = await createRes.json();
  const formId = createdForm.formId;

  // Step 2: Add essential form fields
  const requests = [
    {
      createItem: {
        item: {
          title: 'اسم مقدم الطلب والإدارة',
          description: 'يرجى كتابة الاسم الثلاثي والقسم التابع له',
          questionItem: {
            question: {
              required: true,
              textQuestion: { paragraph: false },
            },
          },
        },
        location: { index: 0 },
      },
    },
    {
      createItem: {
        item: {
          title: 'نوع الخطاب أو المعاملة المطلوبة',
          questionItem: {
            question: {
              required: true,
              choiceQuestion: {
                type: 'RADIO',
                options: [
                  { value: 'خطاب رسمي لجهة حكومية/خارجية' },
                  { value: 'مذكرة داخلية / تعميم' },
                  { value: 'شهادة خبرة / إفادة عمل' },
                  { value: 'خطاب طلب مالي / ميزانية' },
                  { value: 'تفويض وتوكيل إداري' },
                  { value: 'أخرى' },
                ],
              },
            },
          },
        },
        location: { index: 1 },
      },
    },
    {
      createItem: {
        item: {
          title: 'الجهة والمكرم الموجه إليه الخطاب',
          description: 'مثال: وزارة التجارة - سعادة وكيل الوزارة',
          questionItem: {
            question: {
              required: true,
              textQuestion: { paragraph: false },
            },
          },
        },
        location: { index: 2 },
      },
    },
    {
      createItem: {
        item: {
          title: 'موضوع الخطاب بالتفصيل',
          questionItem: {
            question: {
              required: true,
              textQuestion: { paragraph: true },
            },
          },
        },
        location: { index: 3 },
      },
    },
    {
      createItem: {
        item: {
          title: 'درجة الاستعجال والأهمية',
          questionItem: {
            question: {
              required: true,
              choiceQuestion: {
                type: 'RADIO',
                options: [{ value: 'عادي' }, { value: 'عاجل' }, { value: 'عاجل جداً' }, { value: 'سري' }],
              },
            },
          },
        },
        location: { index: 4 },
      },
    },
  ];

  await fetch(`https://forms.googleapis.com/v1/forms/${formId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ requests }),
  });

  const editUrl = `https://docs.google.com/forms/d/${formId}/edit`;
  const responderUrl = createdForm.responderUri || `https://docs.google.com/forms/d/e/${formId}/viewform`;

  return { formId, editUrl, responderUrl };
}
