export function normalizeId(value) {
  if (typeof value !== 'string' || value.length > 64) return null;
  const id = value.trim().toUpperCase();
  return /^DEMO-\d{4}-\d{3}$/.test(id) ? id : null;
}

export function lookupCertificate(records, value) {
  const id = normalizeId(value);
  if (!id) return { status: 400, body: { error: 'Enter a complete ID, such as DEMO-2026-001.' } };
  const certificate = records.find(record => record.id === id);
  if (!certificate) return { status: 404, body: { error: 'Certificate not found', id } };
  return { status: 200, body: { certificate } };
}
