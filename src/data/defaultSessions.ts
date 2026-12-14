import type { SessionCategory, WorkshopSession } from '../types/wallet';

export const SESSION_CATEGORIES: SessionCategory[] = [
  'Technology',
  'Finance',
  'Entrepreneurship',
  'Design & Creativity',
  'Marketing',
  'Personal Development',
];

export const CATEGORY_IMAGES: Record<SessionCategory, string> = {
  Technology: '/assets/../src/assets/images/session_technology_1797242325402.jpg',
  Finance: '/src/assets/images/session_finance_1797242324753.jpg',
  Entrepreneurship: '/src/assets/images/session_entrepreneurship_1797242324317.jpg',
  'Design & Creativity': '/src/assets/images/session_design_1797242326574.jpg',
  Marketing: '/src/assets/images/session_marketing_1797242327524.jpg',
  'Personal Development': '/src/assets/images/session_personal_dev_1797242328209.jpg',
};

export function getCategoryImage(category: SessionCategory): string {
  switch (category) {
    case 'Technology':
      return '/src/assets/images/session_technology_1797242325402.jpg';
    case 'Finance':
      return '/src/assets/images/session_finance_1797242324753.jpg';
    case 'Entrepreneurship':
      return '/src/assets/images/session_entrepreneurship_1797242324317.jpg';
    case 'Design & Creativity':
      return '/src/assets/images/session_design_1797242326574.jpg';
    case 'Marketing':
      return '/src/assets/images/session_marketing_1797242327524.jpg';
    case 'Personal Development':
      return '/src/assets/images/session_personal_dev_1797242328209.jpg';
  }
}

export const DEFAULT_SESSIONS: WorkshopSession[] = [
  {
    id: 'SES-TECH-101',
    title: 'Applied AI Systems & Architecture Lab',
    shortDescription:
      'Hands-on engineering workshop covering deterministic agent workflows, latency budgets, and structured tool orchestration.',
    fullDescription:
      'An intensive technical workshop designed for builders shipping production AI workflows. We walk through evaluation harnesses, structured JSON outputs, streaming UX patterns, and deterministic state guards with live architectural critiques.',
    instructorName: 'Arjun Deshmukh',
    instructorRole: 'Principal Systems Architect',
    instructorBio:
      '11+ years designing low-latency distributed developer platforms and applied AI pipelines across fintech and infrastructure teams.',
    category: 'Technology',
    date: 'Dec 18, 2026',
    time: '04:00 PM IST',
    duration: '90 mins',
    totalSeats: 18,
    availableSeats: 6,
    creditCost: 4,
    imageUrl: '/src/assets/images/session_technology_1797242325402.jpg',
    bookingConditions: [
      'One active seat per wallet account.',
      'Bring a laptop with Node.js 20+ installed.',
      'Full credit refund available anytime prior to session start.',
    ],
    cancellationPolicy: '100% credit refund for upcoming sessions cancelled before start time.',
  },
  {
    id: 'SES-FIN-102',
    title: 'Quantitative Treasury & Risk Modeling',
    shortDescription:
      'Learn structured cashflow forecasting, ledger reconciliation principles, and modern digital asset risk controls.',
    fullDescription:
      'Explore practical portfolio sensitivity analysis and double-entry ledger hygiene. Participants build a clean deterministic cashflow model and stress-test allocation decisions under realistic liquidity constraints.',
    instructorName: 'Meera Kulkarni',
    instructorRole: 'VP Quantitative Strategy',
    instructorBio:
      'Former treasury strategist specializing in algorithmic risk frameworks, institutional asset allocation, and capital preservation.',
    category: 'Finance',
    date: 'Dec 19, 2026',
    time: '11:30 AM IST',
    duration: '75 mins',
    totalSeats: 20,
    availableSeats: 9,
    creditCost: 3,
    imageUrl: '/src/assets/images/session_finance_1797242324753.jpg',
    bookingConditions: [
      'Credits are deducted atomically upon booking confirmation.',
      'Digital workbook included upon seat confirmation.',
      'Eligible for full refund before the scheduled seminar date.',
    ],
    cancellationPolicy: '100% credit refund for upcoming sessions cancelled before start time.',
  },
  {
    id: 'SES-ENT-103',
    title: 'Zero-to-One Founder Roundtable',
    shortDescription:
      'Intimate critique on early product positioning, customer discovery interviews, and pricing architecture.',
    fullDescription:
      'Sit at the founder table to dissect real go-to-market memos, customer discovery transcripts, and unit economics. Walk away with an actionable 30-day validation roadmap tailored to your venture.',
    instructorName: 'Rohan Malhotra',
    instructorRole: 'Managing Partner, Seed Studio',
    instructorBio:
      'Two-time technical founder and early-stage advisor who has mentored 40+ B2B and fintech teams from prototype to Series A.',
    category: 'Entrepreneurship',
    date: 'Dec 20, 2026',
    time: '05:30 PM IST',
    duration: '90 mins',
    totalSeats: 12,
    availableSeats: 4,
    creditCost: 5,
    imageUrl: '/src/assets/images/session_entrepreneurship_1797242324317.jpg',
    bookingConditions: [
      'Strictly capped at 12 participants for roundtable depth.',
      'Prepare a 2-minute product problem statement.',
      'Full refund processed automatically upon cancellation.',
    ],
    cancellationPolicy: '100% credit refund for upcoming sessions cancelled before start time.',
  },
  {
    id: 'SES-DES-104',
    title: 'Editorial Typography & Interface Craft',
    shortDescription:
      'Master serif-sans pairings, spatial rhythm, tabular hierarchy, and motion restraint for modern web products.',
    fullDescription:
      'A studio critique focused on elevating digital products from generic templates to memorable editorial software. Topics include optical sizing, grid tension, contrast discipline, and scroll choreography.',
    instructorName: 'Ananya Rao',
    instructorRole: 'Staff Design Director',
    instructorBio:
      'Design systems lead crafting publication-grade interfaces, kinetic typography tools, and minimalist consumer fintech apps.',
    category: 'Design & Creativity',
    date: 'Dec 21, 2026',
    time: '03:00 PM IST',
    duration: '60 mins',
    totalSeats: 16,
    availableSeats: 7,
    creditCost: 2,
    imageUrl: '/src/assets/images/session_design_1797242326574.jpg',
    bookingConditions: [
      'Open to product designers and frontend engineers.',
      'Duplicate bookings for the same session are prevented.',
      'Full refund on cancellation prior to session commencement.',
    ],
    cancellationPolicy: '100% credit refund for upcoming sessions cancelled before start time.',
  },
  {
    id: 'SES-MKT-105',
    title: 'Narrative Positioning & Category Launch',
    shortDescription:
      'Craft unmistakable product narratives, landing page arguments, and organic distribution loops without fluff.',
    fullDescription:
      'Learn how category-defining startups structure launch narratives that convert high-intent readers. Includes live teardowns of homepage value propositions and editorial launch announcements.',
    instructorName: 'Kabir Sen',
    instructorRole: 'Head of Brand Narrative',
    instructorBio:
      'Brand strategist behind multiple developer and productivity launches, focusing on editorial clarity over paid ad noise.',
    category: 'Marketing',
    date: 'Dec 22, 2026',
    time: '06:00 PM IST',
    duration: '60 mins',
    totalSeats: 24,
    availableSeats: 11,
    creditCost: 2,
    imageUrl: '/src/assets/images/session_marketing_1797242327524.jpg',
    bookingConditions: [
      'Bring one product page or launch draft for optional critique.',
      'Seats are reserved immediately upon credit deduction.',
      'Cancel anytime before start time for an instant credit refund.',
    ],
    cancellationPolicy: '100% credit refund for upcoming sessions cancelled before start time.',
  },
  {
    id: 'SES-PER-106',
    title: 'Deep Focus & Executive Cadence',
    shortDescription:
      'Build sustainable weekly planning systems, cognitive energy blocks, and calm decision-making rituals.',
    fullDescription:
      'A guided session in designing distraction-resistant work weeks. Establish measurable focus blocks, quarterly reflection templates, and low-friction review habits that compound over months.',
    instructorName: 'Dr. Kavita Nair',
    instructorRole: 'Cognitive Performance Coach',
    instructorBio:
      'Organizational psychologist advising engineering leaders and researchers on sustained deep work and cognitive longevity.',
    category: 'Personal Development',
    date: 'Dec 23, 2026',
    time: '10:00 AM IST',
    duration: '45 mins',
    totalSeats: 15,
    availableSeats: 8,
    creditCost: 1,
    imageUrl: '/src/assets/images/session_personal_dev_1797242328209.jpg',
    bookingConditions: [
      'Entry-level 1-credit introductory session.',
      'Interactive reflection template shared during the workshop.',
      'Instant full refund if cancelled before session start.',
    ],
    cancellationPolicy: '100% credit refund for upcoming sessions cancelled before start time.',
  },
];
