export interface VoterUser {
  id: number;
  name: string;
  email: string;
  nim_or_nip: string | null;
  department: string | null;
  study_program: string | null;
  batch_year: string | null;
  role: string;
  role_name: string;
}

export interface VotingStatusPayload {
  election: {
    id: number;
    title: string;
    period_label: string;
    voting_start_at: string | null;
    voting_end_at: string | null;
  } | null;
  is_voting_open: boolean;
  is_eligible: boolean;
  has_voted: boolean;
  voted_at: string | null;
  participation_receipt: string | null;
  message?: string;
}

export interface VotingCandidateItem {
  id: number;
  ballot_number: number;
  pair_name: string | null;
  president_name: string;
  president_program: string | null;
  president_batch: string | null;
  president_department: string | null;
  vice_president_name: string;
  vice_president_program: string | null;
  vice_president_batch: string | null;
  vice_president_department: string | null;
  photo_path: string | null;
  photo_version?: number | null;
  vision: string | null;
  missions: string[];
  work_programs: string[];
}

export interface CastBallotResponse {
  message: string;
  has_voted: boolean;
  voted_at: string;
  participation_receipt: string;
}
