export type StageStatus = "completed" | "active" | "upcoming";

export interface ElectionStage {
  id: string;
  order: number;
  title: string;
  periodLabel: string;
  startAt: string;
  endAt: string;
  description: string;
  status: StageStatus;
}

export interface CountdownConfig {
  targetLabel: string;
  targetDescription: string;
  targetIsoDate: string;
  sourceStatus: "mock-ready-for-api" | "api-synced";
  votingPortalUrl: string;
  isVotingOpen: boolean;
}

export interface CandidatePairSummary {
  id: string;
  ballotNumber: number;
  pairName: string;
  presidentName: string;
  presidentBatch: string;
  presidentProgram: string;
  presidentDepartment: string;
  presidentPhotoUrl: string;
  vicePresidentName: string;
  vicePresidentBatch: string;
  vicePresidentProgram: string;
  vicePresidentDepartment: string;
  vicePresidentPhotoUrl: string;
  tagline: string;
  vision: string;
  missions: string[];
  accentColor: string;
}

export interface DepartmentCandidateGroup {
  id: string;
  departmentName: string;
  candidates: CandidatePairSummary[];
}

export type AnnouncementCategory =
  | "Jadwal"
  | "Kandidat"
  | "Teknis Voting"
  | "Hasil";

export interface AnnouncementItem {
  id: string;
  slug: string;
  title: string;
  category: AnnouncementCategory;
  publishedAt: string;
  publishedBy: string;
  summary: string;
  content: string[];
  isPinned?: boolean;
}

export interface DocumentationItem {
  id: string;
  title: string;
  category: "Sosialisasi" | "Pendaftaran" | "Debat & Uji Publik" | "Persiapan Teknis";
  dateLabel: string;
  location: string;
  description: string;
  photoCount: number;
  coverImageUrl: string;
  galleryImages: string[];
  themeTone: "navy" | "blue" | "gold" | "teal";
}

export interface ElectionArchiveItem {
  year: string;
  title: string;
  turnoutRate: string;
  totalVoters: number;
  summary: string;
}

export interface ComplaintSubmission {
  reporterName: string;
  nim: string;
  email: string;
  category: "Teknis Voting" | "Verifikasi DPT" | "Pelanggaran Kampanye" | "Aspirasi Umum";
  subject: string;
  message: string;
  isAnonymous: boolean;
}

export interface CandidateVoteResult {
  candidatePairId: string;
  ballotNumber: number;
  pairName: string;
  presidentName: string;
  vicePresidentName: string;
  votes: number;
  percentage: number;
}

export interface ElectionResultsPayload {
  isPublished: boolean;
  publishedAt: string | null;
  officialNote: string;
  scheduledAnnouncementLabel: string;
  totalRegisteredVoters: number;
  totalVotesCast: number;
  validVotes: number;
  turnoutPercentage: number;
  candidates: CandidateVoteResult[];
}
