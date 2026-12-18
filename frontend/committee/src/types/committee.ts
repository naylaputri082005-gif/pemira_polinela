export interface CommitteeUser {
  id: number;
  name: string;
  email: string;
  nim_or_nip: string | null;
  role: string;
  role_name: string;
}

export interface CommitteeDashboardPayload {
  stats: {
    pending_verifications: number;
    verified_candidates: number;
    open_complaints: number;
    published_documentations: number;
  };
  tasks: string[];
}

export interface CandidateDocumentItem {
  id: number;
  document_type: string;
  original_filename: string;
  mime_type: string;
  file_size: number;
  review_status: string;
}

export interface CandidateReviewItem {
  id: number;
  scope: "bem" | "jurusan";
  department_name: string | null;
  ballot_number: number | null;
  pair_name: string | null;
  president_name: string;
  president_nim: string | null;
  president_batch: string | null;
  president_program: string | null;
  president_department: string | null;
  vice_president_name: string;
  vice_president_nim: string | null;
  vice_president_batch: string | null;
  vice_president_program: string | null;
  vice_president_department: string | null;
  photo_path: string | null;
  vision: string | null;
  missions: string[] | null;
  work_programs: string[] | null;
  registration_status: string;
  verification_notes: string | null;
  documents: CandidateDocumentItem[];
}

export interface ComplaintItem {
  id: number;
  ticket_code: string;
  reporter_name: string | null;
  nim: string | null;
  email: string;
  category: string;
  subject: string;
  message: string;
  is_anonymous: boolean;
  status: "open" | "in_review" | "resolved" | "rejected";
  resolution_note: string | null;
  created_at: string;
}

export interface DocumentationRecord {
  id: number;
  title: string;
  category: string;
  date_label: string;
  location: string;
  description: string;
  photo_count: number;
  is_published: boolean;
}

export interface CommitteeReportItem {
  id: number;
  title: string;
  category: string;
  summary: string;
  status: string;
  created_at: string;
}

export interface PublicOverviewMonitoring {
  election: {
    id: number;
    title: string;
    period_label: string;
    is_voting_open: boolean;
    is_results_published: boolean;
  } | null;
  stages: Array<{
    id: number;
    order_number: number;
    title: string;
    period_label: string;
    status: "completed" | "active" | "upcoming";
  }>;
}
