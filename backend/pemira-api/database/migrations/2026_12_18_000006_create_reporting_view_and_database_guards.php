<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up()
    {
        $driver = DB::getDriverName();

        DB::unprepared('DROP VIEW IF EXISTS v_rekap_suara_paslon');
        DB::unprepared("
            CREATE VIEW v_rekap_suara_paslon AS
            SELECT
                e.id AS election_id,
                e.period_label,
                e.is_results_published,
                cp.id AS candidate_pair_id,
                cp.scope,
                cp.department_name,
                cp.ballot_number,
                cp.pair_name,
                cp.president_name,
                cp.vice_president_name,
                COUNT(b.id) AS total_votes
            FROM candidate_pairs cp
            INNER JOIN elections e ON e.id = cp.election_id
            LEFT JOIN ballots b
                ON b.candidate_pair_id = cp.id
                AND b.election_id = cp.election_id
            WHERE cp.registration_status = 'approved'
            GROUP BY
                e.id,
                e.period_label,
                e.is_results_published,
                cp.id,
                cp.scope,
                cp.department_name,
                cp.ballot_number,
                cp.pair_name,
                cp.president_name,
                cp.vice_president_name
        ");

        if ($driver === 'mysql') {
            DB::unprepared('DROP TRIGGER IF EXISTS trg_voter_profiles_prevent_revote');
            DB::unprepared("
                CREATE TRIGGER trg_voter_profiles_prevent_revote
                BEFORE UPDATE ON voter_profiles
                FOR EACH ROW
                BEGIN
                    IF OLD.has_voted = 1 AND NEW.has_voted = 0 THEN
                        SIGNAL SQLSTATE '45000'
                            SET MESSAGE_TEXT = 'Integritas voting: status has_voted tidak boleh direset setelah memilih.';
                    END IF;
                END
            ");

            DB::unprepared('DROP PROCEDURE IF EXISTS sp_ringkasan_partisipasi');
            DB::unprepared('
                CREATE PROCEDURE sp_ringkasan_partisipasi(IN p_election_id BIGINT UNSIGNED)
                BEGIN
                    SELECT
                        e.id AS election_id,
                        e.period_label,
                        COUNT(vp.id) AS total_dpt,
                        SUM(CASE WHEN vp.is_eligible = 1 THEN 1 ELSE 0 END) AS total_eligible,
                        SUM(CASE WHEN vp.has_voted = 1 THEN 1 ELSE 0 END) AS total_voted,
                        ROUND(
                            CASE
                                WHEN SUM(CASE WHEN vp.is_eligible = 1 THEN 1 ELSE 0 END) > 0
                                THEN (SUM(CASE WHEN vp.has_voted = 1 THEN 1 ELSE 0 END) * 100.0)
                                     / SUM(CASE WHEN vp.is_eligible = 1 THEN 1 ELSE 0 END)
                                ELSE 0
                            END,
                            2
                        ) AS turnout_percentage
                    FROM elections e
                    LEFT JOIN voter_profiles vp ON vp.election_id = e.id
                    WHERE e.id = p_election_id
                    GROUP BY e.id, e.period_label;
                END
            ');
        } elseif ($driver === 'sqlite') {
            DB::unprepared('DROP TRIGGER IF EXISTS trg_voter_profiles_prevent_revote');
            DB::unprepared("
                CREATE TRIGGER trg_voter_profiles_prevent_revote
                BEFORE UPDATE ON voter_profiles
                FOR EACH ROW
                WHEN OLD.has_voted = 1 AND NEW.has_voted = 0
                BEGIN
                    SELECT RAISE(ABORT, 'Integritas voting: status has_voted tidak boleh direset setelah memilih.');
                END;
            ");
        }
    }

    public function down()
    {
        $driver = DB::getDriverName();

        if ($driver === 'mysql') {
            DB::unprepared('DROP PROCEDURE IF EXISTS sp_ringkasan_partisipasi');
        }

        DB::unprepared('DROP TRIGGER IF EXISTS trg_voter_profiles_prevent_revote');
        DB::unprepared('DROP VIEW IF EXISTS v_rekap_suara_paslon');
    }
};
