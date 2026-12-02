import certificates from '../../../data/certificates.json';
import { lookupCertificate } from '../../../lib/lookup.mjs';

export async function GET(request) {
  const result = lookupCertificate(certificates, new URL(request.url).searchParams.get('id'));
  return Response.json(result.body, { status: result.status, headers: { 'Cache-Control': 'no-store' } });
}
