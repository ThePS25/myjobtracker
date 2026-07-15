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

export const ACTIVITY_TYPE = [
  "created",
  "status_changed",
  "resume_updated",
  "interview_added",
  "interview_updated",
  "note_added",
  "note_updated",
  "document_added",
  "offer_received",
  "follow_up_updated",
  "updated",
] as const;
export type ActivityType = (typeof ACTIVITY_TYPE)[number];

export const INTERVIEW_RESULT = [
  "Pending",
  "Passed",
  "Failed",
  "No Show",
  "Cancelled",
] as const;
export type InterviewResult = (typeof INTERVIEW_RESULT)[number];
