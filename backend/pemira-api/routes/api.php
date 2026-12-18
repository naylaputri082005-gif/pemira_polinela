<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CandidatePortalController;
use App\Http\Controllers\Api\CommitteeController;
use App\Http\Controllers\Api\PublicController;
use App\Http\Controllers\Api\VotingController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| PEMIRA POLINELA REST API Routes
|--------------------------------------------------------------------------
*/

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'pemira-api',
        'version' => '1.0.0',
    ]);
});

// Authentication
Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:auth-login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

// Website Informasi (Publik tanpa login)
Route::prefix('public')->group(function () {
    Route::get('/overview', [PublicController::class, 'overview']);
    Route::get('/countdown', [PublicController::class, 'countdown']);
    Route::get('/stages', [PublicController::class, 'stages']);
    Route::get('/candidates', [PublicController::class, 'candidates']);
    Route::get('/candidates/{id}/photo', [PublicController::class, 'candidatePhoto']);
    Route::get('/announcements', [PublicController::class, 'announcements']);
    Route::get('/documentations', [PublicController::class, 'documentations']);
    Route::get('/results', [PublicController::class, 'results']);
    Route::post('/complaints', [PublicController::class, 'storeComplaint'])->middleware('throttle:public-complaints');
});

// Website Voting (Khusus Mahasiswa Pemilih)
Route::prefix('voting')->middleware(['auth:sanctum', 'role:voter'])->group(function () {
    Route::get('/status', [VotingController::class, 'status']);
    Route::get('/candidates', [VotingController::class, 'candidates']);
    Route::get('/candidates/{id}/photo', [VotingController::class, 'candidatePhoto']);
    Route::post('/cast', [VotingController::class, 'cast'])->middleware('throttle:voting-cast');
});

// Website Pendaftaran Kandidat (Khusus Akun Kandidat Undangan/Aktif)
Route::prefix('candidate')->middleware(['auth:sanctum', 'role:candidate'])->group(function () {
    Route::get('/profile', [CandidatePortalController::class, 'profile']);
    Route::put('/profile', [CandidatePortalController::class, 'updateProfile']);
    Route::get('/photo', [CandidatePortalController::class, 'showOwnPhoto']);
    Route::post('/photo', [CandidatePortalController::class, 'uploadPhoto']);
    Route::post('/documents', [CandidatePortalController::class, 'uploadDocument']);
    Route::get('/documents/{documentId}/download', [CandidatePortalController::class, 'downloadOwnDocument']);
    Route::post('/submit', [CandidatePortalController::class, 'submit']);
});

// Website Panitia (Operasional & Verifikasi)
Route::prefix('committee')->middleware(['auth:sanctum', 'role:committee'])->group(function () {
    Route::get('/dashboard', [CommitteeController::class, 'dashboard']);
    Route::get('/candidates', [CommitteeController::class, 'candidates']);
    Route::get('/candidates/{id}', [CommitteeController::class, 'showCandidate']);
    Route::get('/candidates/{id}/photo', [CommitteeController::class, 'showCandidatePhoto']);
    Route::get('/documents/{documentId}/download', [CommitteeController::class, 'downloadDocument']);
    Route::post('/candidates/{id}/verify', [CommitteeController::class, 'verifyCandidate']);
    Route::get('/complaints', [CommitteeController::class, 'complaints']);
    Route::patch('/complaints/{id}', [CommitteeController::class, 'updateComplaint']);
    Route::get('/documentations', [CommitteeController::class, 'documentations']);
    Route::post('/documentations', [CommitteeController::class, 'storeDocumentation']);
    Route::get('/reports', [CommitteeController::class, 'reports']);
    Route::post('/reports', [CommitteeController::class, 'storeReport']);
});

// Website Admin (Pusat Kendali Sistem)
Route::prefix('admin')->middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/dashboard', [AdminController::class, 'dashboard']);
    Route::get('/voters', [AdminController::class, 'voters']);
    Route::post('/voters', [AdminController::class, 'storeVoter']);
    Route::patch('/voters/{id}', [AdminController::class, 'updateVoter']);
    Route::get('/committee', [AdminController::class, 'committeeUsers']);
    Route::post('/committee', [AdminController::class, 'storeCommitteeUser']);
    Route::post('/candidate-accounts', [AdminController::class, 'storeCandidateAccount']);
    Route::get('/candidates', [AdminController::class, 'candidates']);
    Route::post('/candidates/{id}/approve', [AdminController::class, 'approveCandidate']);
    Route::get('/stages', [AdminController::class, 'stages']);
    Route::patch('/stages/{id}', [AdminController::class, 'updateStage']);
    Route::patch('/election-settings', [AdminController::class, 'updateElectionSettings']);
    Route::get('/results', [AdminController::class, 'resultsOverview']);
    Route::post('/results/publish', [AdminController::class, 'publishResults']);
    Route::get('/announcements', [AdminController::class, 'announcements']);
    Route::post('/announcements', [AdminController::class, 'storeAnnouncement']);
    Route::get('/complaints', [AdminController::class, 'complaints']);
    Route::get('/committee-reports', [AdminController::class, 'committeeReports']);
    Route::get('/audit-logs', [AdminController::class, 'auditLogs']);
    Route::get('/roles', [AdminController::class, 'roles']);
});
