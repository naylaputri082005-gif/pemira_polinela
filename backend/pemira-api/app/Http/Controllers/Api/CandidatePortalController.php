<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CandidateDocument;
use App\Models\CandidatePair;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CandidatePortalController extends Controller
{
    public function profile(Request $request): JsonResponse
    {
        $pair = CandidatePair::with('documents')
            ->where('owner_user_id', $request->user()->id)
            ->first();

        if (! $pair) {
            return response()->json([
                'message' => 'Data pencalonan belum diaktifkan untuk akun ini.',
            ], 404);
        }

        return response()->json([
            'candidate_pair' => $pair,
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $pair = CandidatePair::where('owner_user_id', $request->user()->id)->firstOrFail();

        if (! in_array($pair->registration_status, [
            CandidatePair::STATUS_DRAFT,
            CandidatePair::STATUS_REVISION_REQUIRED,
        ], true)) {
            return response()->json([
                'message' => 'Profil tidak dapat diubah pada status verifikasi saat ini.',
            ], 409);
        }

        $validated = $request->validate([
            'pair_name' => ['nullable', 'string', 'max:140'],
            'president_name' => ['required', 'string', 'max:120'],
            'president_nim' => ['required', 'string', 'max:40'],
            'president_batch' => ['required', 'string', 'max:10'],
            'president_program' => ['required', 'string', 'max:120'],
            'president_department' => ['required', 'string', 'max:120'],
            'vice_president_name' => ['required', 'string', 'max:120'],
            'vice_president_nim' => ['required', 'string', 'max:40'],
            'vice_president_batch' => ['required', 'string', 'max:10'],
            'vice_president_program' => ['required', 'string', 'max:120'],
            'vice_president_department' => ['required', 'string', 'max:120'],
            'vision' => ['required', 'string', 'min:10', 'max:2000'],
            'missions' => ['required', 'array', 'min:1'],
            'missions.*' => ['required', 'string', 'max:500'],
            'work_programs' => ['nullable', 'array'],
            'work_programs.*' => ['required', 'string', 'max:500'],
        ]);

        $pair->update($validated);

        AuditLogger::log(
            'candidate.profile_updated',
            $request->user(),
            CandidatePair::class,
            $pair->id,
            [],
            $request
        );

        return response()->json([
            'message' => 'Profil pasangan calon berhasil diperbarui.',
            'candidate_pair' => $pair->fresh('documents'),
        ]);
    }

    public function uploadPhoto(Request $request): JsonResponse
    {
        $pair = CandidatePair::where('owner_user_id', $request->user()->id)->firstOrFail();

        if (! in_array($pair->registration_status, [
            CandidatePair::STATUS_DRAFT,
            CandidatePair::STATUS_REVISION_REQUIRED,
        ], true)) {
            return response()->json([
                'message' => 'Foto tidak dapat diubah pada status saat ini.',
            ], 409);
        }

        $request->validate([
            'photo' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $file = $request->file('photo');
        $extension = $file->guessExtension() ?: 'jpg';
        $storedPath = $file->storeAs(
            'private/candidates/' . $pair->id,
            'pair-photo-' . Str::uuid() . '.' . $extension,
            'local'
        );

        $pair->update(['photo_path' => $storedPath]);

        AuditLogger::log(
            'candidate.photo_uploaded',
            $request->user(),
            CandidatePair::class,
            $pair->id,
            [],
            $request
        );

        return response()->json([
            'message' => 'Foto pasangan calon berhasil diunggah.',
            'photo_path' => $storedPath,
        ]);
    }

    public function showOwnPhoto(Request $request)
    {
        $pair = CandidatePair::where('owner_user_id', $request->user()->id)->firstOrFail();

        if (! $pair->photo_path || ! Storage::disk('local')->exists($pair->photo_path)) {
            return response()->json(['message' => 'Foto pasangan calon belum diunggah.'], 404);
        }

        return Storage::disk('local')->response($pair->photo_path);
    }

    public function uploadDocument(Request $request): JsonResponse
    {
        $pair = CandidatePair::where('owner_user_id', $request->user()->id)->firstOrFail();

        if (! in_array($pair->registration_status, [
            CandidatePair::STATUS_DRAFT,
            CandidatePair::STATUS_REVISION_REQUIRED,
        ], true)) {
            return response()->json([
                'message' => 'Dokumen tidak dapat diunggah pada status saat ini.',
            ], 409);
        }

        $validated = $request->validate([
            'document_type' => ['required', 'string', 'in:ktm_ketua,ktm_wakil,transkrip,surat_pernyataan,visi_misi_pdf'],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ]);

        $file = $request->file('file');
        $extension = $file->guessExtension() ?: 'pdf';
        $storedPath = $file->storeAs(
            'private/candidate-documents/' . $pair->id,
            $validated['document_type'] . '-' . Str::uuid() . '.' . $extension,
            'local'
        );

        $document = CandidateDocument::create([
            'candidate_pair_id' => $pair->id,
            'document_type' => $validated['document_type'],
            'original_filename' => basename((string) $file->getClientOriginalName()),
            'stored_path' => $storedPath,
            'mime_type' => (string) $file->getMimeType(),
            'file_size' => (int) $file->getSize(),
            'review_status' => 'pending',
        ]);

        AuditLogger::log(
            'candidate.document_uploaded',
            $request->user(),
            CandidateDocument::class,
            $document->id,
            ['document_type' => $validated['document_type']],
            $request
        );

        return response()->json([
            'message' => 'Dokumen persyaratan berhasil diunggah secara aman.',
            'document' => $document,
        ], 201);
    }

    public function downloadOwnDocument(Request $request, int $documentId)
    {
        $pair = CandidatePair::where('owner_user_id', $request->user()->id)->firstOrFail();
        $document = CandidateDocument::where('id', $documentId)
            ->where('candidate_pair_id', $pair->id)
            ->firstOrFail();

        if (! Storage::disk('local')->exists($document->stored_path)) {
            return response()->json(['message' => 'Berkas tidak ditemukan.'], 404);
        }

        return Storage::disk('local')->download($document->stored_path, $document->original_filename);
    }

    public function submit(Request $request): JsonResponse
    {
        $pair = CandidatePair::with('documents')
            ->where('owner_user_id', $request->user()->id)
            ->firstOrFail();

        if (! in_array($pair->registration_status, [
            CandidatePair::STATUS_DRAFT,
            CandidatePair::STATUS_REVISION_REQUIRED,
        ], true)) {
            return response()->json([
                'message' => 'Berkas pendaftaran sudah dikirim sebelumnya.',
            ], 409);
        }

        if (empty($pair->vision) || empty($pair->missions) || $pair->documents->isEmpty()) {
            return response()->json([
                'message' => 'Lengkapi visi, misi, dan minimal satu dokumen persyaratan sebelum mengirim pendaftaran.',
            ], 422);
        }

        $pair->update([
            'registration_status' => CandidatePair::STATUS_SUBMITTED,
        ]);

        AuditLogger::log(
            'candidate.registration_submitted',
            $request->user(),
            CandidatePair::class,
            $pair->id,
            [],
            $request
        );

        return response()->json([
            'message' => 'Berkas pendaftaran berhasil dikirim untuk diverifikasi panitia.',
            'candidate_pair' => $pair->fresh('documents'),
        ]);
    }
}
