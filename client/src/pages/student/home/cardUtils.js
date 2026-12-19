/**
 * Pure helpers to normalize Identity Card and Library Card view models
 * from live portal props without embedding static mock records.
 */

export function getInitialsFromName(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) {
    return 'S';
  }
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

export function buildIdentityCardModel({ profile, header, identityCard } = {}) {
  const safeProfile = profile || {};
  const safeHeader = header || {};
  const safeCard = identityCard || {};

  const holderName = safeCard.holderName || safeProfile.name || 'Student';
  const cardNumber = safeCard.cardNumber || safeProfile.rollNumber || 'ID-PENDING';
  const department = safeCard.department || safeProfile.department || '';
  const yearLabel = safeCard.yearLabel || safeProfile.yearLabel || '';
  const email = safeCard.email || safeProfile.email || '';

  return {
    cardTitle: safeCard.cardTitle || 'Student Identity Card',
    institutionName: safeCard.institutionName || 'College Portal',
    holderName,
    initials: safeProfile.initials || getInitialsFromName(holderName),
    avatarUrl: safeCard.avatarUrl || safeProfile.avatarUrl || '',
    cardNumber,
    department,
    yearLabel,
    semester: safeCard.semester || safeHeader.semester || '',
    email,
    bloodGroup: safeCard.bloodGroup || '',
    validThru: safeCard.validThru || '',
    issuedOn: safeCard.issuedOn || '',
    status: safeCard.status || 'Active',
  };
}

export function buildLibraryCardModel({ profile, libraryCard, libraryItems } = {}) {
  const safeProfile = profile || {};
  const safeCard = libraryCard || {};
  const items = Array.isArray(libraryItems) ? libraryItems : [];

  const holderName = safeCard.holderName || safeProfile.name || 'Student';
  const activeLoans =
    typeof safeCard.activeLoans === 'number' ? safeCard.activeLoans : items.length;
  const maxLoans =
    typeof safeCard.maxLoans === 'number' && safeCard.maxLoans > 0
      ? safeCard.maxLoans
      : 5;

  return {
    cardTitle: safeCard.cardTitle || 'Central Library Pass',
    institutionName: safeCard.institutionName || 'College Portal Library',
    holderName,
    department: safeCard.department || safeProfile.department || '',
    cardNumber:
      safeCard.cardNumber ||
      (safeProfile.rollNumber ? `LIB-${safeProfile.rollNumber}` : 'LIB-PENDING'),
    memberTier: safeCard.memberTier || 'Standard Student',
    activeLoans,
    maxLoans,
    validThru: safeCard.validThru || '',
    status: safeCard.status || 'Active',
  };
}

/**
 * Generates deterministic visual barcode segments from a card number string.
 * Returns array of { x, width } positioned cleanly inside a 180x36 viewBox.
 */
export function generateBarcodeBars(code) {
  const text = String(code || 'CARD').trim() || 'CARD';
  const bars = [];
  let cursor = 2;

  for (let i = 0; i < 28 && cursor < 176; i += 1) {
    const charCode = text.charCodeAt(i % text.length);
    const width = ((charCode + i * 7) % 3) + 1.4;
    const gap = ((charCode + i * 3) % 3) + 2;
    if (cursor + width > 178) {
      break;
    }
    bars.push({
      x: Number(cursor.toFixed(1)),
      width: Number(width.toFixed(1)),
    });
    cursor += width + gap;
  }

  return bars;
}
