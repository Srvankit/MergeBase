-- Aggregate only. Run via a private authorized read-only operations session.
\set ON_ERROR_STOP on
BEGIN READ ONLY;
SET LOCAL statement_timeout='3s';
SELECT count(*) FILTER (WHERE delivered_at IS NULL) AS waiting,
       count(*) FILTER (WHERE parked) AS parked,
       EXTRACT(EPOCH FROM now()-min(created_at) FILTER (WHERE delivered_at IS NULL)) AS oldest_seconds
FROM mergebase.outbox;
SELECT count(*) FILTER (WHERE disputed_issue IS NOT NULL) AS quarantined,
       count(*) FILTER (WHERE lease_until < now()) AS expired_leases,
       count(*) FILTER (WHERE attempts>1) AS retried
FROM mergebase.webhook_receipt;
SELECT (SELECT count(*) FROM mergebase.funding WHERE state='unknown') AS uncertain_funding,
       (SELECT count(*) FROM mergebase.payout WHERE state='unknown') AS uncertain_payouts,
       (SELECT count(*) FROM (SELECT journal_id FROM mergebase.posting GROUP BY journal_id
         HAVING sum(signed_minor)<>0 OR count(*)<>2) AS anomalies) AS imbalanced;
COMMIT;
