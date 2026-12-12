export interface ServiceInfo {
  /** Short name from plan.md 1.3; also the gateway path segment (plan.md 1.10). */
  name: string;
  title: string;
  description: string;
}

export const SERVICES: ServiceInfo[] = [
  { name: "company-membership", title: "Company & Membership", description: "Companies, memberships, invite codes" },
  { name: "challenge", title: "Challenge", description: "Challenges, goals, budgets" },
  { name: "participation", title: "Participation", description: "Completing challenges" },
  { name: "donation-impact", title: "Donation & Impact", description: "Donations and impact" },
];
