// Utility helpers for Arabic dates, reference numbers, and printing

export function getTodayHijriAndGregorian(): { hijri: string; gregorian: string } {
  const now = new Date();
  
  // Gregorian Arabic string
  const gregorian = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(now);

  // Hijri Arabic string
  let hijri = '';
  try {
    hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(now);
  } catch {
    hijri = new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).format(now) + ' هـ';
  }

  return { hijri, gregorian };
}

export function generateReferenceNumber(type: 'outward' | 'inward' | 'internal' | 'circular' | 'decision'): string {
  const prefixMap = {
    outward: 'صاد/٢٠٢٦/',
    inward: 'وار/٢٠٢٦/',
    internal: 'مذك/٢٠٢٦/',
    circular: 'تعم/٢٠٢٦/',
    decision: 'قرار/٢٠٢٦/',
  };

  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `${prefixMap[type] || 'مرس/'}${randomNum}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 بايت';
  const k = 1024;
  const sizes = ['بايت', 'ك.ب', 'م.ب', 'ج.ب'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
