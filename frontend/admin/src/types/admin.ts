export interface AdminUser {
  id: number;
  name: string;
  email: string;
  nim_or_nip: string | null;
  role: string;
  role_name: string;
  permissions: string[];
}

export interface ElectionConfig {
  id: number;
  title: string;
  period_label: string;
  theme_title: string;
  voting_start_at: string | null;
  voting_end_at: string | null;
  is_voting_open: boolean;
  is_voting_currently_open?: boolean;
  is_results_published: boolean;
  results_published_at: string | null;
  scheduled_announcement_at: string | null;
  official_note: string | null;
}

export interface DashboardSummary {
  total_eligible_voters: number;
  total_voted: number;
  turnout_percentage: number;
  total_committee_accounts: number;
  total_candidate_pairs: number;
  open_complaints: number;
}

export interface VoterAccount {
  id: number;
  name: string;
  email: string;
  nim_or_nip: string | null;
  department: string | null;
  study_program: string | null;
  batch_year: string | null;
  is_active: boolean;
  voter_profiles?: Array<{
    id: number;
    election_id: number;
    is_eligible: boolean;
    has_voted: boolean;
    voted_at: string | null;
    participation_receipt: string | null;
  }>;
}

export interface CommitteeAccount {
  id: number;
  name: string;
  email: string;
  nim_or_nip: string | null;
  is_active: boolean;
  last_login_at: string | null;
}

export interface CandidatePairRecord {
  id: number;
  scope: "bem" | "jurusan";
  department_name: string | null;
  ballot_number: number | null;
  pair_name: string | null;
  president_name: string;
  vice_president_name: string;
  registration_status: string;
  verification_notes: string | null;
  owner?: {
    id: number;
    name: string;
    email: string;
    nim_or_nip: string | null;
  };
  documents?: Array<{
    id: number;
    document_type: string;
    original_filename: string;
    review_status: string;
  }>;
}

export interface ElectionStageRecord {
  id: number;
  order_number: number;
  title: string;
  period_label: string;
  start_at: string | null;
  end_at: string | null;
  description: string | null;
  status: "completed" | "active" | "upcoming";
}

export interface AnnouncementRecord {
  id: number;
  title: string;
  slug: string;
  category: string;
  summary: string;
  content: string[];
  published_by_name: string;
  is_pinned: boolean;
  is_published: boolean;
  published_at: string | null;
}

export interface ComplaintRecord {
  id: number;
  ticket_code: string;
  reporter_name: string | null;
  nim: string | null;
  email: string;
  category: string;
  subject: string;
  message: string;
  is_anonymous: boolean;
  status: string;
  resolution_note: string | null;
  created_at: string;
}

export interface CommitteeReportRecord {
  id: number;
  title: string;
  category: string;
  summary: string;
  status: string;
  created_at: string;
  author?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface ResultsOverviewPayload {
  is_results_published: boolean;
  results_published_at: string | null;
  total_eligible_voters: number;
  total_votes_cast: number;
  turnout_percentage: number;
  candidates: Array<{
    id: number;
    scope: string;
    department_name: string | null;
    ballot_number: number | null;
    pair_name: string | null;
    president_name: string;
    vice_president_name: string;
    votes: number;
    percentage: number;
  }>;
}

export interface AuditLogRecord {
  id: number;
  actor_id: number | null;
  actor_role: string | null;
  action: string;
  target_type: string | null;
  target_id: number | null;
  metadata: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
  actor?: {
    id: number;
    name: string;
    email: string;
  } | null;
}

export interface RoleRecord {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  permissions: Array<{
    id: number;
    slug: string;
    name: string;
  }>;
}
