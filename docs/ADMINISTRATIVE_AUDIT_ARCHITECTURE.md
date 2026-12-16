# Administrative audit · F09

The development adapter appends one event per accepted command to mergebase.admin.v1. The event sequence doubles as authorization history. There is no mutable copy of settlements, disputes or contributions. Each event has a sequential local ID, actor, action, area, target, before and after states, selected reason, time and policy version. Financial events include minor units, currency and evidence references. The event ID correlates the resulting projection. No free-form evidence, passwords or challenge codes enter the audit.

Authenticated attempts against a known detail without authorization or confirmation can produce a denial. Pre-authentication, stale snapshots and unknown targets fail before writes. This is a command history. It cannot provide comprehensive security telemetry. Activity reuses the history. No UI deletes or edits events. Policies compare workflow v2 and administrative preview scope without applying changes.

Malformed sessions fail closed. Invalid audit history blocks mutation. Restore a known-good demonstration snapshot or use an isolated fresh browser profile. The local log is bounded and editable outside the application. Concurrent tabs can still race. Production needs server timestamps, durable append-only storage, audit read permissions, independent integrity verification, retention policy, atomic compare-and-set, idempotency and separate session security logs.

## Failure handling

The adapter revalidates the prospective history and checks storage after writing. Throwing and silently ignored writes cannot report an authorized result. A concurrent change detected before confirmation invalidates the read. Escape dismisses confirmation without a write. These checks cannot guarantee rollback, durable delivery or isolation across concurrent writers.
