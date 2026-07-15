export const APPLICATION_STATUS = [
  "Wishlist",
  "Preparing",
  "Applied",
  "OA",
  "Interview",
  "Final Round",
  "HR",
  "Offer",
  "Rejected",
  "Ghosted",
  "Withdrawn",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUS)[number];

export const PRIORITY = ["Low", "Medium", "High"] as const;
export type Priority = (typeof PRIORITY)[number];

export const WORK_MODE = ["Remote", "Hybrid", "Onsite"] as const;
export type WorkMode = (typeof WORK_MODE)[number];

export const EMPLOYMENT_TYPE = ["Full Time", "Internship", "Contract"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPE)[number];

export const APPLICATION_SOURCE = [
  "LinkedIn",
  "Careers Page",
  "Wellfound",
  "Referral",
  "Naukri",
  "Instahyre",
  "Other",
] as const;
export type ApplicationSource = (typeof APPLICATION_SOURCE)[number];

export const DOCUMENT_TYPE = [
  "Resume",
  "Cover Letter",
  "Offer Letter",
  "Other",
] as const;
export type DocumentType = (typeof DOCUMENT_TYPE)[number];

export const INTERVIEW_RESULT = [
  "Pending",
  "Passed",
  "Failed",
  "No Show",
  "Cancelled",
] as const;
export type InterviewResult = (typeof INTERVIEW_RESULT)[number];

export interface Note {
  _id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Links {
  jobLink?: string;
  careersPage?: string;
  recruiterLinkedIn?: string;
  referralLinkedIn?: string;
  glassdoor?: string;
}

export interface ResumeTracking {
  resumeVersion?: string;
  coverLetterVersion?: string;
  portfolioLink?: string;
  github?: string;
  linkedIn?: string;
}

export interface RecruiterEmbed {
  name?: string;
  linkedIn?: string;
  email?: string;
  notes?: string;
}

export interface ReferralEmbed {
  name?: string;
  linkedIn?: string;
  referralRequested?: boolean;
  referralCompleted?: boolean;
  notes?: string;
}

export interface Interview {
  _id: string;
  applicationId: string;
  roundName: string;
  date?: string;
  time?: string;
  interviewer?: string;
  feedback?: string;
  questionsAsked?: string;
  result: InterviewResult;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentFile {
  _id: string;
  applicationId: string;
  type: DocumentType;
  originalName: string;
  mimeType: string;
  size: number;
  gridFsFileId: string;
  createdAt: string;
}

export interface Reminder {
  _id: string;
  applicationId: string | { _id: string; companyName: string; role: string; status?: string };
  nextFollowUpDate?: string;
  lastContactedDate?: string;
  notes?: string;
}

export interface Activity {
  _id: string;
  applicationId: string;
  type: string;
  message: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface Application {
  _id: string;
  companyName: string;
  companyLogo?: string;
  website?: string;
  role: string;
  jobId?: string;
  location?: string;
  workMode?: WorkMode;
  employmentType?: EmploymentType;
  experienceRequired?: string;
  salaryRange?: string;
  expectedSalary?: string;
  applicationDate?: string;
  applicationSource?: ApplicationSource;
  priority: Priority;
  status: ApplicationStatus;
  jobDescription?: string;
  links: Links;
  resume: ResumeTracking;
  recruiter: RecruiterEmbed;
  referral: ReferralEmbed;
  notes: Note[];
  createdAt: string;
  updatedAt: string;
  interviews?: Interview[];
  documents?: DocumentFile[];
  reminder?: Reminder | null;
  activities?: Activity[];
}

export interface DashboardData {
  cards: {
    total: number;
    wishlist: number;
    applied: number;
    oaPending: number;
    interviews: number;
    offers: number;
    rejections: number;
    ghosted: number;
  };
  statusCounts: Record<string, number>;
  recentApplications: Application[];
  upcomingInterviews: Array<
    Interview & {
      applicationId: { _id: string; companyName: string; role: string };
    }
  >;
  upcomingFollowUps: Reminder[];
  overdueFollowUps: Reminder[];
}

export interface AnalyticsData {
  applicationsThisMonth: number;
  bySource: Array<{ source: string; count: number }>;
  byStatus: Array<{ status: string; count: number }>;
  interviewConversionRate: number;
  offerConversionRate: number;
  totals: {
    appliedLike: number;
    interviews: number;
    offers: number;
  };
}

export interface PaginatedApplications {
  items: Application[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
