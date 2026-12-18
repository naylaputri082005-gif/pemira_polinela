<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CandidateDocument;
use App\Models\CandidatePair;
use App\Models\CommitteeReport;
use App\Models\Complaint;
use App\Models\Documentation;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CommitteeController extends Controller
{
    public function dashboard(): JsonResponse
    {
        return response()->json([
            'stats' => [
                'pending_verifications' => CandidatePair::whereIn('registration_status', [
                    CandidatePair::STATUS_SUBMITTED,
                    CandidatePair::STATUS_REVISION_REQUIRED,
                ])->count(),
                'verified_candidates' => CandidatePair::where('registration_status', CandidatePair::STATUS_VERIFIED)->count(),
                'open_complaints' => Complaint::whereIn('status', ['open', 'in_review'])->count(),
                'published_documentations' => Documentation::where('is_published', true)->count(),
            ],
            'tasks' => [
                'Periksa kelengkapan berkas bakal pasangan calon yang berstatus submitted.',
                'Tindak lanjuti laporan dan pengaduan mahasiswa yang masuk.',
                'Unggah dan kelola dokumentasi kegiatan resmi PEMIRA.',
                'Kirim laporan progres operasional kepada Admin.',
            ],
        ]);
    }

    public function candidates(): JsonResponse
    {
        return response()->json([
            'candidates' => CandidatePair::with('documents')->latest()->get(),
        ]);
    }

    public function showCandidate(int $id): JsonResponse
    {
        return response()->json([
            'candidate' => CandidatePair::with('documents')->findOrFail($id),
        ]);
    }

    public function showCandidatePhoto(int $id)
    {
        $pair = CandidatePair::findOrFail($id);

        if (! $pair->photo_path || ! Storage::disk('local')->exists($pair->photo_path)) {
            return response()->json(['message' => 'Foto pasangan calon belum diunggah.'], 404);
        }

        return Storage::disk('local')->response($pair->photo_path);
    }

    public function downloadDocument(int $documentId)
    {
        $document = CandidateDocument::findOrFail($documentId);

        if (! Storage::disk('local')->exists($document->stored_path)) {
            return response()->json(['message' => 'Berkas tidak ditemukan.'], 404);
        }

        return Storage::disk('local')->download($document->stored_path, $document->original_filename);
    }

    public function verifyCandidate(Request $request, int $id): JsonResponse
    {
        $pair = CandidatePair::findOrFail($id);

        $validated = $request->validate([
            'decision' => ['required', 'string', 'in:verified,revision_required'],
            'verification_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        if ($validated['decision'] === CandidatePair::STATUS_REVISION_REQUIRED && empty(trim((string) ($validated['verification_notes'] ?? '')))) {
            return response()->json([
                'message' => 'Catatan kekurangan berkas wajib diisi saat meminta perbaikan.',
            ], 422);
        }

        $pair->update([
            'registration_status' => $validated['decision'],
            'verification_notes' => $validated['verification_notes'] ?? null,
            'verified_by' => $request->user()->id,
            'verified_at' => now(),
        ]);

        AuditLogger::log(
            'committee.candidate_verified',
            $request->user(),
            CandidatePair::class,
            $pair->id,
            ['decision' => $validated['decision']],
            $request
        );

        return response()->json([
            'message' => 'Status verifikasi kandidat berhasil diperbarui.',
            'candidate' => $pair->fresh('documents'),
        ]);
    }

    public function complaints(): JsonResponse
    {
        return response()->json([
            'complaints' => Complaint::latest()->get(),
        ]);
    }

    public function updateComplaint(Request $request, int $id): JsonResponse
    {
        $complaint = Complaint::findOrFail($id);

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:open,in_review,resolved,rejected'],
            'resolution_note' => ['nullable', 'string', 'max:2000'],
        ]);

        $complaint->update([
            'status' => $validated['status'],
            'resolution_note' => $validated['resolution_note'] ?? $complaint->resolution_note,
            'handled_by' => $request->user()->id,
            'handled_at' => now(),
        ]);

        AuditLogger::log(
            'committee.complaint_updated',
            $request->user(),
            Complaint::class,
            $complaint->id,
            ['status' => $validated['status']],
            $request
        );

        return response()->json([
            'message' => 'Status pengaduan berhasil diperbarui.',
            'complaint' => $complaint->fresh(),
        ]);
    }

    public function documentations(): JsonResponse
    {
        return response()->json([
            'documentations' => Documentation::latest()->get(),
        ]);
    }

    public function storeDocumentation(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'in:Sosialisasi,Pendaftaran,Persiapan Teknis,Debat & Uji Publik'],
            'date_label' => ['required', 'string', 'max:60'],
            'location' => ['required', 'string', 'max:160'],
            'description' => ['required', 'string', 'max:2000'],
            'photo_count' => ['nullable', 'integer', 'min:0'],
            'is_published' => ['sometimes', 'boolean'],
        ]);

        $doc = Documentation::create([
            ...$validated,
            'photo_count' => $validated['photo_count'] ?? 0,
            'created_by' => $request->user()->id,
            'is_published' => $validated['is_published'] ?? true,
        ]);

        AuditLogger::log(
            'committee.documentation_created',
            $request->user(),
            Documentation::class,
            $doc->id,
            [],
            $request
        );

        return response()->json([
            'message' => 'Dokumentasi kegiatan berhasil ditambahkan.',
            'documentation' => $doc,
        ], 201);
    }

    public function reports(Request $request): JsonResponse
    {
        return response()->json([
            'reports' => CommitteeReport::where('author_id', $request->user()->id)->latest()->get(),
        ]);
    }

    public function storeReport(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'string', 'max:60'],
            'summary' => ['required', 'string', 'min:10', 'max:3000'],
        ]);

        $report = CommitteeReport::create([
            'author_id' => $request->user()->id,
            'title' => $validated['title'],
            'category' => $validated['category'],
            'summary' => $validated['summary'],
            'status' => 'submitted',
        ]);

        AuditLogger::log(
            'committee.report_submitted',
            $request->user(),
            CommitteeReport::class,
            $report->id,
            [],
            $request
        );

        return response()->json([
            'message' => 'Laporan kegiatan berhasil dikirim ke Admin.',
            'report' => $report,
        ], 201);
    }
}
