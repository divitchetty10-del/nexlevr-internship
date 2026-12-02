export const DOMAINS = ['Web Development', 'UI/UX Design', 'AI & Automation', 'Digital Marketing', 'Content Creation'];
export const STATUSES = ['New', 'Reviewing', 'Shortlisted', 'Not selected'];
export function validateApplication(input) {
  if (!input || typeof input !== 'object') throw new Error('Please complete the application form.');
  const clean = {};
  for (const key of ['name', 'email', 'domain', 'portfolio', 'motivation', 'company']) clean[key] = typeof input[key] === 'string' ? input[key].trim() : '';
  if (clean.company) throw new Error('Unable to submit this application.');
  if (clean.name.length < 2 || clean.name.length > 100) throw new Error('Enter a name between 2 and 100 characters.');
  clean.email = clean.email.toLowerCase();
  if (clean.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) throw new Error('Enter a valid email address.');
  if (!DOMAINS.includes(clean.domain)) throw new Error('Choose an internship domain.');
  if (clean.motivation.length < 20 || clean.motivation.length > 2000) throw new Error('Tell us about yourself in 20–2,000 characters.');
  if (clean.portfolio) {
    try { const url = new URL(clean.portfolio); if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || clean.portfolio.length > 500) throw new Error(); }
    catch { throw new Error('Use a complete http:// or https:// portfolio link.'); }
  }
  if (input.consent !== true) throw new Error('Please agree to share your application for review.');
  return clean;
}
