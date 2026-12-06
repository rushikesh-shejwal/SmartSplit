import {
  Bell,
  Gift,
  PieChart,
  ScanLine,
  ShieldCheck,
  Users,
} from "lucide-react";

export const FEATURES = [
  {
    title: "AI Receipt Scanner",
    badge: "Our Innovation",
    Icon: ScanLine,
    bg: "bg-emerald-100",
    color: "text-emerald-700",
    description:
      "Upload any bill photo—Gemini AI auto-fills merchant, amount, date, and category.",
  },
  {
    title: "SmartCoins & Vouchers",
    badge: "Our Innovation",
    Icon: Gift,
    bg: "bg-amber-100",
    color: "text-amber-700",
    description:
      "Earn coins for verified receipts (+25) and settlements (+20) to unlock brand vouchers.",
  },
  {
    title: "Duplicate-Bill Check",
    badge: "Anti-Cheat",
    Icon: ShieldCheck,
    bg: "bg-teal-100",
    color: "text-teal-700",
    description:
      "SHA-256 hashing and receipt fingerprinting block users from scanning the same bill twice.",
  },
  {
    title: "Group & 1-on-1 Splits",
    Icon: Users,
    bg: "bg-green-100",
    color: "text-green-600",
    description:
      "Create groups for roommates or trips and split equally, by percentage, or exact amounts.",
  },
  {
    title: "Expense Analytics",
    Icon: PieChart,
    bg: "bg-green-100",
    color: "text-green-600",
    description:
      "Visualize monthly spending charts and receive AI-generated insights on shared costs.",
  },
  {
    title: "Real-time Reminders",
    Icon: Bell,
    bg: "bg-amber-100",
    color: "text-amber-600",
    description:
      "Balances sync live across friends with automated email reminders for pending debts.",
  },
];

export const STEPS = [
  {
    label: "1",
    title: "Scan or Add Bill",
    description:
      "Upload a receipt photo for Gemini AI auto-fill, or enter an expense manually.",
  },
  {
    label: "2",
    title: "Split with Friends",
    description:
      "Choose equal, percentage, or exact splits across your group or contacts.",
  },
  {
    label: "3",
    title: "Settle Up Fast",
    description:
      "Track exact balances in real time and record repayments with zero confusion.",
  },
  {
    label: "4",
    title: "Earn & Redeem",
    description:
      "Collect SmartCoins for verified bills and settlements, then unlock vouchers.",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "Scanning mess bills takes 10 seconds, and SmartCoins keep everyone logging expenses.",
    name: "Rushikesh",
    role: "BE CS • Team Member",
  },
  {
    quote:
      "Duplicate bill hashing ensures nobody can scan the same receipt twice for bonus coins.",
    name: "Yogesh",
    role: "BE CS • Team Member",
  },
  {
    quote:
      "Earning +20 SmartCoins on settlements actually motivates friends to pay back on time.",
    name: "Akshay",
    role: "BE CS • Team Member",
  },
  {
    quote:
      "Live balance updates and instant vouchers make college group trips completely stress-free.",
    name: "Sakshi",
    role: "BE CS • Team Member",
  },
];
