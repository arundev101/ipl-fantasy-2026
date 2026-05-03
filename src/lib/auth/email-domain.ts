const ALLOWED_DOMAINS = ["gmail.com", "yahoo.com"];

export function isAllowedEmailDomain(email: string): boolean {
  const parts = email.trim().toLowerCase().split("@");
  if (parts.length !== 2) return false;
  return ALLOWED_DOMAINS.includes(parts[1]);
}

export function allowedDomainsText(): string {
  return ALLOWED_DOMAINS.map((d) => `@${d}`).join(" or ");
}
