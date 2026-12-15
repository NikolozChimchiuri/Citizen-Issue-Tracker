export type IssueStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";
export type IssuePriority = "LOW" | "MEDIUM" | "CRITICAL";

export interface CommentItem {
  id: number;
  author: string;
  text: string;
  createdAt: string;
}

export interface Issue {
  id: number;
  title: string;
  description: string;
  district: string;
  category: string;
  priority: IssuePriority;
  status: IssueStatus;
  imageUrl?: string;
  upvotes: number;
  createdAt: string;
  comments?: CommentItem[];
}

export const DISTRICTS = [
  "დიდი დიღომი",
  "საბურთალო",
  "ვაკე",
  "გლდანი",
  "ნაძალადევი",
  "ისანი",
  "სამგორი",
  "მთაწმინდა",
];

export const CATEGORIES = [
  "საგზაო ინფრასტრუქტურა",
  "გარე განათება",
  "გამწვანება და სკვერები",
  "წყალმომარაგება / სანიაღვრე",
  "დასუფთავება",
  "საზოგადოებრივი ტრანსპორტი",
];

export const PRIORITY_CONFIG: Record<IssuePriority, { label: string; badge: string }> = {
  LOW: {
    label: "დაბალი",
    badge: "bg-stone-100 text-stone-600 border-stone-200",
  },
  MEDIUM: {
    label: "საშუალო",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  CRITICAL: {
    label: "კრიტიკული",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export const STATUS_CONFIG: Record<IssueStatus, { label: string; badge: string; dot: string }> = {
  OPEN: {
    label: "ახალი",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
  },
  IN_PROGRESS: {
    label: "მუშავდება",
    badge: "bg-sky-50 text-sky-800 border-sky-200",
    dot: "bg-sky-500",
  },
  RESOLVED: {
    label: "მოგვარებული",
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
  },
};

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
export const API_URL = `${BASE_URL}/api/issues`;