export interface CandidateUser {
  id: number;
  name: string;
  email: string;
  nim_or_nip: string | null;
  role: string;
  role_name: string;
}

export type RegistrationStatus =
  | "draft"
  | "submitted"
  | "revision_required"
  | "verified"
  | "approved"
  | "rejected";

export type DocumentType =
  | "ktm_ketua"
  | "ktm_wakil"
  | "transkrip"
  | "surat_pernyataan"
  | "visi_misi_pdf";

export interface CandidateDocumentRecord {
  id: number;
  candidate_pair_id: number;
  document_type: DocumentType;
  original_filename: string;
  mime_type: string;
  file_size: number;
  review_status: string;
  review_note: string | null;
  created_at: string;
}

export interface CandidatePairDetail {
  id: number;
  election_id: number;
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
  registration_status: RegistrationStatus;
  verification_notes: string | null;
  verified_at: string | null;
  approved_at: string | null;
  documents: CandidateDocumentRecord[];
}
