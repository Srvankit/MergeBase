# B08 final independent engineering audit

## A. Executive summary

The controlled simulator separates authorization, confirmation, accounting and activation. Decision 8 also preserves possible obligations that contradict a definitive failure. No money moves. An unresolved discrepancy can remain indefinitely.

## B. Repository integrity

Started on feature/b08-funding-activation at 8612ecc9c926e51e006a6d5c1bf1c2d7c7a31e40, even with upstream. Checked the 26 [listed ancestors](B08_IMPLEMENTATION_REPORT.md#b-repository-integrity) with merge-base. Preserved backup/f15-recovery at 79d9b493b90f5a422bd9cff6bf6aaa668a49774d and the approved stale local main at a794a1dad277a00d46a20993d374904cb012b155. Original implementation contained 17 modifications and nine additions. Audit adds the forward migration, populated upgrade rehearsal and this report.

## C. Canonical architecture

32/53 canonical tables after funding, bounty, ledger_account, journal and posting. No additional discrepancy table. Five existing F17 operations bring coverage to 39/73 mapped, 36 with success paths, two B02 restrictions and one partial B03 operation. No new contract, dependency or frontend change.

## D. Decisions

Reconciled [D1–D8](FUNDING_ACTIVATION_ARCHITECTURE.md) against issue coordination, holds, journal structure, push-only evidence, independent drafts, projections, conditional authorization and immutable quarantine respectively. No additional financial authority follows from these decisions.

## E. BA01–BA90 register

The combined register below records passing local review criteria. Each row references the implementation and verification evidence by section, function or test group. Review criteria include structural inspection and are counted separately from test cases.

## F. Original requirements

The [implementation matrices](B08_IMPLEMENTATION_REPORT.md) supply the individual FA01–FA64, S01–S90 and D801–D840 rule and test mappings. Rechecked the mapped paths with V0018 replacing the four finance functions, the clean package and the full native run. All 64 modules accounted for, 89 original scenarios passed, 40 original decision checks satisfied. S80 alone remains deferred under D5 because no authoritative submission-to-draft link exists. D830–832 still require preservation. No implicit consumption by title or sponsor.

## G. Additional verification

AV01–AV60 and D841–D870 are included below. For D8, read the issue gate in M together with evidence O and interleavings R–U.

| Rule | Reviewed criterion | Verification |
| --- | --- | --- |
| BA01 | Repository identity and branch integrity. | B/X · Git refs, paths |
| BA02 | Previous milestone ancestry. | B/X · Git refs, paths |
| BA03 | F15 recovery checkpoint. | B/X · Git refs, paths |
| BA04 | Changed-file scope. | B/X · Git refs, paths |
| BA05 | Canonical architecture reconciliation. | C/D · F17 inventory, ArchitectureTest |
| BA06 | Approved decision reconciliation. | C/D · F17 inventory, ArchitectureTest |
| BA07 | Cross-domain boundary preservation. | C/D · F17 inventory, ArchitectureTest |
| BA08 | Production simulation isolation. | C/D · F17 inventory, ArchitectureTest |
| BA09 | Canonical table inventory. | C/D · F17 inventory, ArchitectureTest |
| BA10 | Forward migration integrity. | H · verify-native, verify.sql, finance-upgrade, fundingBoundaries |
| BA11 | Historical migration checksum preservation. | H · verify-native, verify.sql, finance-upgrade, fundingBoundaries |
| BA12 | Fresh database installation. | H · verify-native, verify.sql, finance-upgrade, fundingBoundaries |
| BA13 | Upgrade from finalized B07. | H · verify-native, verify.sql, finance-upgrade, fundingBoundaries |
| BA14 | Repeat migration. | H · verify-native, verify.sql, finance-upgrade, fundingBoundaries |
| BA15 | Referential integrity. | H · verify-native, verify.sql, finance-upgrade, fundingBoundaries |
| BA16 | Financial uniqueness constraints. | H · verify-native, verify.sql, finance-upgrade, fundingBoundaries |
| BA17 | Runtime database privileges. | H · verify-native, verify.sql, finance-upgrade, fundingBoundaries |
| BA18 | Historical evidence immutability. | H · verify-native, verify.sql, finance-upgrade, fundingBoundaries |
| BA19 | Sponsor identity. | I · finance_begin, fundingAuthorization |
| BA20 | Current Funder eligibility. | I · finance_begin, fundingAuthorization |
| BA21 | Proposal ownership. | I · finance_begin, fundingAuthorization |
| BA22 | Immutable specification association. | I · finance_begin, fundingAuthorization |
| BA23 | Conditional authorization semantics. | I · finance_begin, fundingAuthorization |
| BA24 | Explicit funding confirmation. | I · finance_begin, fundingAuthorization |
| BA25 | Current governance recomputation. | J · finance_guard, fundingDecisionGuards, fundingAuthorityLoss |
| BA26 | Independent Maintainer consent. | J · finance_guard, fundingDecisionGuards, fundingAuthorityLoss |
| BA27 | Authority continuity. | J · finance_guard, fundingDecisionGuards, fundingAuthorityLoss |
| BA28 | Evidence freshness and uncertainty. | J · finance_guard, fundingDecisionGuards, fundingAuthorityLoss |
| BA29 | Repository and installation eligibility. | J · finance_guard, fundingDecisionGuards, fundingAuthorityLoss |
| BA30 | Issue eligibility. | J · finance_guard, fundingDecisionGuards, fundingAuthorityLoss |
| BA31 | Funding intent identity. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA32 | Funding lifecycle transitions. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA33 | Specification-level funding uniqueness. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA34 | Issue-level funding coordination. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA35 | Competing sponsor isolation. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA36 | Concurrent funding initiation. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA37 | Pending funding behavior. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA38 | Unknown funding behavior. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA39 | Definitive failure behavior. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA40 | Confirmed funding behavior. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA41 | Funding replay authorization. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| BA42 | Durable provider operation correlation. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA43 | Typed provider boundary. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA44 | Simulation configuration isolation. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA45 | Authenticated delivery boundary. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA46 | Provider event validation. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA47 | Durable event deduplication. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA48 | Conflicting evidence handling. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA49 | Amount and currency verification. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA50 | Delayed delivery behavior. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA51 | Unknown outcome reconciliation. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA52 | Provider unavailability. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA53 | Accepted event durability. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA54 | Reconciliation recovery. | N/O · SimulatedProviderTest, finance_delivery, delayedConfirmationQuarantine |
| BA55 | Ledger account architecture. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA56 | Journal identity. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA57 | Posting identity. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA58 | Integer minor-unit arithmetic. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA59 | Journal balance enforcement. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA60 | Currency consistency. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA61 | Committed journal immutability. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA62 | Committed posting immutability. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA63 | Gross funding accounting. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA64 | Unallocated financial obligations. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA65 | Deferred fee allocation. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA66 | Bounty obligation allocation. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA67 | Duplicate accounting prevention. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA68 | Accounting transaction rollback. | K/P/Q · finance_complete, finance_balance, independentFinancialReconciliation, fundingBoundaries |
| BA69 | Activation prerequisite revalidation. | R/S · finance_step, fundingRaceAndRecovery, existingObligations |
| BA70 | Active and paused bounty exclusivity. | R/S · finance_step, fundingRaceAndRecovery, existingObligations |
| BA71 | Transactional bounty activation. | R/S · finance_step, fundingRaceAndRecovery, existingObligations |
| BA72 | Atomic allocation and activation. | R/S · finance_step, fundingRaceAndRecovery, existingObligations |
| BA73 | Temporary governance uncertainty. | R/S · finance_step, fundingRaceAndRecovery, existingObligations |
| BA74 | Material authority interruption. | R/S · finance_step, fundingRaceAndRecovery, existingObligations |
| BA75 | Confirmed funding operational holds. | R/S · finance_step, fundingRaceAndRecovery, existingObligations |
| BA76 | Activation recovery. | R/S · finance_step, fundingRaceAndRecovery, existingObligations |
| BA77 | Draft preservation. | R/S · finance_step, fundingRaceAndRecovery, existingObligations |
| BA78 | Financial obligation preservation. | R/S · finance_step, fundingRaceAndRecovery, existingObligations |
| BA79 | Canonical API contract compatibility. | T · finance_read, fundingAuthorization, fundingBoundaries |
| BA80 | Financial projection ownership. | T · finance_read, fundingAuthorization, fundingBoundaries |
| BA81 | Participant confidentiality. | T · finance_read, fundingAuthorization, fundingBoundaries |
| BA82 | Transaction history pagination. | T · finance_read, fundingAuthorization, fundingBoundaries |
| BA83 | B01 idempotency integration. | U · finance_audit, quarantineOrdering, delayedConfirmationQuarantine |
| BA84 | Audit attribution. | U · finance_audit, quarantineOrdering, delayedConfirmationQuarantine |
| BA85 | Transactional outbox consistency. | U · finance_audit, quarantineOrdering, delayedConfirmationQuarantine |
| BA86 | Concurrency and lock ordering. | U · finance_audit, quarantineOrdering, delayedConfirmationQuarantine |
| BA87 | Controlled restart and recovery. | U · finance_audit, quarantineOrdering, delayedConfirmationQuarantine |
| BA88 | Complete regression verification. | W/X/Y/Z · execution and inventory |
| BA89 | Documentation and B09 readiness. | W/X/Y/Z · execution and inventory |
| BA90 | Final acceptance and repository qualification. | W/X/Y/Z · execution and inventory |
| AV01 | Current authorized sponsor can establish funding authorization. | I/J · finance_guard, fundingAuthorization, fundingDecisionGuards, fundingAuthorityLoss, equivalentEvidence |
| AV02 | Historical sponsor eligibility is insufficient. | I/J · finance_guard, fundingAuthorization, fundingDecisionGuards, fundingAuthorityLoss, equivalentEvidence |
| AV03 | Another participant cannot access an unrelated funding record. | I/J · finance_guard, fundingAuthorization, fundingDecisionGuards, fundingAuthorityLoss, equivalentEvidence |
| AV04 | A stale ConsentReview ETag cannot authorize an incompatible command. | I/J · finance_guard, fundingAuthorization, fundingDecisionGuards, fundingAuthorityLoss, equivalentEvidence |
| AV05 | Explicit funding confirmation remains mandatory. | I/J · finance_guard, fundingAuthorization, fundingDecisionGuards, fundingAuthorityLoss, equivalentEvidence |
| AV06 | Revoked consent prevents new funding authorization. | I/J · finance_guard, fundingAuthorization, fundingDecisionGuards, fundingAuthorityLoss, equivalentEvidence |
| AV07 | Routine equivalent synchronization preserves valid governance. | I/J · finance_guard, fundingAuthorization, fundingDecisionGuards, fundingAuthorityLoss, equivalentEvidence |
| AV08 | Stale administration evidence prevents current reliance. | I/J · finance_guard, fundingAuthorization, fundingDecisionGuards, fundingAuthorityLoss, equivalentEvidence |
| AV09 | Equivalent refresh follows Decision 7.1. | I/J · finance_guard, fundingAuthorization, fundingDecisionGuards, fundingAuthorityLoss, equivalentEvidence |
| AV10 | Material authority interruption prevents historical consent revival. | I/J · finance_guard, fundingAuthorization, fundingDecisionGuards, fundingAuthorityLoss, equivalentEvidence |
| AV11 | Competing proposals remain independently preserved. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| AV12 | Concurrent eligible sponsors preserve approved issue-level coordination. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| AV13 | Pending funding blocks incompatible initiation. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| AV14 | Unknown funding blocks incompatible initiation. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| AV15 | Definitive failure permits an eligible new attempt. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| AV16 | Confirmed unresolved funding blocks incompatible initiation. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| AV17 | Active bounty prevents incompatible funding. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| AV18 | Paused bounty prevents incompatible funding. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| AV19 | Restart preserves unresolved financial coordination. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| AV20 | Lock acquisition ordering remains consistent across applicable workflows. | L/M · finance_begin, fundingRaceAndRecovery, quarantineOrdering |
| AV21 | Valid controlled provider evidence is accepted. | N/O · SimulatedProviderTest, finance_delivery, fundingRaceAndRecovery |
| AV22 | Unauthenticated simulated delivery is rejected. | N/O · SimulatedProviderTest, finance_delivery, fundingRaceAndRecovery |
| AV23 | Incorrect funding association cannot establish confirmation. | N/O · SimulatedProviderTest, finance_delivery, fundingRaceAndRecovery |
| AV24 | Incorrect amount cannot establish confirmation. | N/O · SimulatedProviderTest, finance_delivery, fundingRaceAndRecovery |
| AV25 | Incorrect currency cannot establish confirmation. | N/O · SimulatedProviderTest, finance_delivery, fundingRaceAndRecovery |
| AV26 | Repeated valid delivery creates no duplicate financial effect. | N/O · SimulatedProviderTest, finance_delivery, fundingRaceAndRecovery |
| AV27 | Conflicting delivery cannot silently overwrite accepted evidence. | N/O · SimulatedProviderTest, finance_delivery, fundingRaceAndRecovery |
| AV28 | Unknown outcome does not trigger repeated collection. | N/O · SimulatedProviderTest, finance_delivery, fundingRaceAndRecovery |
| AV29 | Reconciliation preserves authoritative operation identity. | N/O · SimulatedProviderTest, finance_delivery, fundingRaceAndRecovery |
| AV30 | Accepted recoverable evidence survives controlled processing failure. | N/O · SimulatedProviderTest, finance_delivery, fundingRaceAndRecovery |
| AV31 | Gross funding confirmation creates the correct balanced journal. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV32 | Duplicate confirmation creates no duplicate gross funding journal. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV33 | Committed journals satisfy balance invariants. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV34 | Posting currency remains consistent. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV35 | Committed journal evidence remains immutable. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV36 | Committed posting evidence remains immutable. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV37 | Successful activation allocates the correct deferred fee. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV38 | Successful activation allocates the correct bounty obligation. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV39 | Allocation totals equal confirmed gross funding. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV40 | Financial obligations remain associated with their authoritative funding operation. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV41 | Blocked funding remains unallocated. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV42 | Failed activation cannot leave partial allocation effects. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV43 | Accounting rollback preserves authoritative consistency. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV44 | Independent reconciliation matches actual persisted balances. | P/Q · finance_balance, fundingBoundaries, independentFinancialReconciliation |
| AV45 | Unconfirmed funding cannot activate a bounty. | R/S · finance_step, fundingAuthorityLoss, fundingDecisionGuards, fundingRaceAndRecovery |
| AV46 | Confirmed funding without valid governance cannot activate. | R/S · finance_step, fundingAuthorityLoss, fundingDecisionGuards, fundingRaceAndRecovery |
| AV47 | Temporary uncertainty creates the approved blocked condition. | R/S · finance_step, fundingAuthorityLoss, fundingDecisionGuards, fundingRaceAndRecovery |
| AV48 | Approved temporary recovery revalidates current prerequisites. | R/S · finance_step, fundingAuthorityLoss, fundingDecisionGuards, fundingRaceAndRecovery |
| AV49 | Material authority interruption preserves the unresolved obligation. | R/S · finance_step, fundingAuthorityLoss, fundingDecisionGuards, fundingRaceAndRecovery |
| AV50 | Repository transfer prevents unauthorized activation. | R/S · finance_step, fundingAuthorityLoss, fundingDecisionGuards, fundingRaceAndRecovery |
| AV51 | Concurrent activation preserves issue exclusivity. | R/S · finance_step, fundingAuthorityLoss, fundingDecisionGuards, fundingRaceAndRecovery |
| AV52 | Repeated recovery creates no duplicate bounty. | R/S · finance_step, fundingAuthorityLoss, fundingDecisionGuards, fundingRaceAndRecovery |
| AV53 | Repeated recovery creates no duplicate allocation. | R/S · finance_step, fundingAuthorityLoss, fundingDecisionGuards, fundingRaceAndRecovery |
| AV54 | Independent saved drafts remain unchanged. | R/S · finance_step, fundingAuthorityLoss, fundingDecisionGuards, fundingRaceAndRecovery |
| AV55 | Controlled application restart preserves financial evidence. | T/U/W · fundingAuthorization, delayedConfirmationQuarantine, regression logs |
| AV56 | Controlled PostgreSQL restart preserves financial evidence. | T/U/W · fundingAuthorization, delayedConfirmationQuarantine, regression logs |
| AV57 | Financial audit and outbox records reflect committed effects. | T/U/W · fundingAuthorization, delayedConfirmationQuarantine, regression logs |
| AV58 | Participant financial projections preserve ownership and confidentiality. | T/U/W · fundingAuthorization, delayedConfirmationQuarantine, regression logs |
| AV59 | No real payment, refund, settlement or payout effect occurs. | T/U/W · fundingAuthorization, delayedConfirmationQuarantine, regression logs |
| AV60 | Complete previous backend, frontend and F14 regression remains successful. | T/U/W · fundingAuthorization, delayedConfirmationQuarantine, regression logs |
| D841 | Definitive failure preserves the approved Failed lifecycle. | O · finance_delivery, delayedConfirmationQuarantine |
| D842 | Authenticated delayed confirmation establishes an unresolved financial discrepancy. | O · finance_delivery, delayedConfirmationQuarantine |
| D843 | Original Failed lifecycle remains unchanged. | O · finance_delivery, delayedConfirmationQuarantine |
| D844 | Contradictory provider evidence remains durably preserved. | O · finance_delivery, delayedConfirmationQuarantine |
| D845 | Repeated contradictory evidence does not duplicate discrepancy effects. | O · finance_delivery, delayedConfirmationQuarantine |
| D846 | Unauthenticated evidence cannot establish authoritative quarantine. | O · finance_delivery, delayedConfirmationQuarantine |
| D847 | Uncorrelated evidence cannot establish authoritative quarantine. | O · finance_delivery, delayedConfirmationQuarantine |
| D848 | Incorrect amount or currency follows approved evidence validation rules. | O · finance_delivery, delayedConfirmationQuarantine |
| D849 | Contradictory evidence establishes issue-level financial quarantine. | M · finance_begin, delayedConfirmationQuarantine, quarantineOrdering |
| D850 | Quarantine prevents further funding initiation. | M · finance_begin, delayedConfirmationQuarantine, quarantineOrdering |
| D851 | Quarantine applies across competing sponsors. | M · finance_begin, delayedConfirmationQuarantine, quarantineOrdering |
| D852 | Quarantine applies across competing proposals. | M · finance_begin, delayedConfirmationQuarantine, quarantineOrdering |
| D853 | Unrelated issues remain unaffected. | M · finance_begin, delayedConfirmationQuarantine, quarantineOrdering |
| D854 | Quarantine prevents incompatible activation. | M · finance_begin, delayedConfirmationQuarantine, quarantineOrdering |
| D855 | Quarantine prevents automatic recovery activation. | M · finance_begin, delayedConfirmationQuarantine, quarantineOrdering |
| D856 | Concurrent funding and discrepancy processing preserve authoritative coordination. | M · finance_begin, delayedConfirmationQuarantine, quarantineOrdering |
| D857 | Existing Pending operations remain recoverable. | R · finance_step, existingObligations |
| D858 | Existing Unknown operations remain recoverable without blind collection retry. | R · finance_step, existingObligations |
| D859 | Legitimate confirmation of an existing competing operation remains durably accepted. | R · finance_step, existingObligations |
| D860 | Confirmed competing funding remains Confirmed under operational hold. | R · finance_step, existingObligations |
| D861 | Confirmed competing funding remains unallocated when activation is blocked. | R · finance_step, existingObligations |
| D862 | Existing activated bounty evidence remains preserved. | R · finance_step, existingObligations |
| D863 | Existing committed accounting allocations remain preserved. | R · finance_step, existingObligations |
| D864 | No unauthorized corrective journal is created for the original Failed operation. | R · finance_step, existingObligations |
| D865 | No automatic refund, reassignment or settlement occurs. | R · finance_step, existingObligations |
| D866 | Quarantine survives controlled application restart. | U · delayedConfirmationQuarantine, test_finance_snapshot |
| D867 | Quarantine survives controlled PostgreSQL restart. | U · delayedConfirmationQuarantine, test_finance_snapshot |
| D868 | Concurrent activation and quarantine establishment preserve valid transaction ordering. | M · quarantineOrdering |
| D869 | No unauthorized automatic or administrative quarantine release exists. | R · freeze_discrepancy, delayedConfirmationQuarantine |
| D870 | B09–B12 handoff documents applicable quarantine restrictions and unresolved financial obligations. | Y · dependency review |

## H. Database qualification

Native PostgreSQL 17.10 on isolated loopback databases. Fresh 18 then zero. Upgrade targets 3, 5, 8, 12, 13, 14, 15, 16, 17, 18, 18. Flyway validation and the schema guard cover history and partial installation. No edits through V0016. V0017 is preserved as delivered in the working tree. The forward V0018 rehearsal compares funding, receipts excluding new nullable fields, accounts, journals and postings before and after upgrade with a confirmed legacy hold, forces constraint checks and rolls back. Test fixtures stay outside the application JAR. Runtime uses guarded functions without direct finance writes.

Migration inventory, in version order from V0001 to V0018

1. foundation
2. audit
3. audit_guards
4. identity
5. participant_references
6. operators
7. operator_references
8. operator_sessions
9. organizations
10. tenant_references
11. company_access
12. company_management
13. repository_mirror
14. learning
15. proposal_governance
16. authority_continuity
17. funding_activation
18. financial_quarantine

## I. Funding authorization

Participant authentication, CSRF, current Funder role, proposal ownership, immutable edition, explicit confirmation and conditional ConsentReview tag are separate checks. A valid idempotency key cannot confer access. The [evidence matrix](B08_IMPLEMENTATION_REPORT.md#i-financial-evidence-matrix) retains all 16 categories and adds D8. In particular, authorization belongs to the sponsor, signed status to the simulator and activation to the locked finance transaction. None authorize settlement.

## J. Governance revalidation

Review the independent Maintainer grant, B04 owner, B05 verified installation, eligible repository and open issue, fresh personal administration and B07 continuity again at dispatch and activation. Equivalent refresh can clear transient uncertainty. An interrupted authority period cannot revive historical consent.

## K. Monetary integrity

Use integer USD cents and the frozen reward. For 2,505 cents the half-up tenth is 251 and gross is 2,756. A signed 2,757 or EUR observation cannot justify that amount. Reject mismatches before posting.

## L. Funding lifecycle

Pending is a durable intent. Unknown preserves the same operation through uncertainty. Only an unconflicted definitive failure allows another eligible attempt. Confirmed remains terminal even when held. No transition from Failed to Confirmed exists.

## M. Issue coordination

Lock the proposal and issue before shared review and lock affected funding before processing outcomes. Enforce unique live funding per specification and exclude active or paused paid competition per issue. A dispute applies across proposals and sponsors. An initiation may commit before quarantine or receive 409 after it. Subsequent attempts are barred in either order. An unrelated issue still activates.

## N. Provider simulation

PaymentProvider uses a deterministic operation reference and a committed dispatch fence. The local adapter cannot perform a live charge. Require the independent simulator key, exact signed bytes, matching event UUID and strict bounded fields. Reconcile by signed redelivery only. A lost response or unavailable provider never authorizes blind retry.

## O. Evidence and reconciliation

| Observation | Persisted result | Accounting and authority |
| --- | --- | --- |
| Invalid authentication | No authoritative receipt | No effect |
| Uncorrelated or wrong gross/currency for Failed | No D8 discrepancy | No booking or issue freeze |
| Correlated definitive failure | Original failure and receipt retained | No gross |
| Credible late confirmation after Failed | Immutable issue and funding references, separate event plus digest, conflict response after commit | Potential unresolved obligation only, no corrective journal |
| Repeated late evidence | One receipt per distinct event and digest, one first-dispute effect per attempt | No repeated effect |
| Existing competing confirmation after quarantine | Confirmed with original operation evidence | Gross booked once, remains held |
| Prior activation | Retain bounty and allocations | No reversal or new allocation |

## P. Double entry

Each immutable journal has two opposite signed postings in the funding currency. Deferred finance_balance and finance_complete enforce pair, amount, source, phase and completeness at commit. Unique operation keys prevent duplicates. A gross journal debits clearing and credits unallocated. Activation debits unallocated for the fee and reward separately.

## Q. Independent reconciliation

independentFinancialReconciliation uses a second amount and queries persisted signed postings grouped by account. Expected and observed USD cents agree. No production balance function supplies these expectations.

| Phase | Clearing | Unallocated | Deferred fee | Bounty obligation | Sum |
| --- | ---: | ---: | ---: | ---: | ---: |
| Expired evidence, confirmed | 11000 | -11000 | 0 | 0 | 0 |
| Fresh equivalent grant, replay | 11000 | 0 | -1000 | -10000 | 0 |

Total debits and credits each reach 22,000 including gross and allocation. Only 11,000 entered clearing. Failed disputed attempts have zero journals. A held competing confirmation has one and a previously activated operation retains three.

## R. Operational holds

existingObligations covers Pending, Unknown, held and active competitors. Continue to accept authentic outcomes for dispatched operations. Preserve the allocation hold even after equivalent refresh when any issue dispute exists. Receipt triggers prevent deletion, rebinding or mutation. There is no administrator release, timeout or refund.

## S. Atomic activation and recovery

Confirmation commits independently. Activation retrieves accepted evidence and rechecks current eligibility before committing bounty, both allocation journals and events together. A fault leaves gross held. Redelivery after rollback recovers once where eligible. If activation wins the dispute race its historical effects survive. If quarantine wins, no allocation follows. No draft changes.

## T. Contracts and confidentiality

The canonical fund, receipt, portfolio, history and paymentEvent operations remain unchanged. Project eligibility and private owner history differ. Scope pagination to caller, filters, ordering and matching IDs. Recompute membership to reject stale offsets. No raw payment body, key, private evidence or accounting detail in public discovery. The membership aggregate needs scale testing.

## U. Transactions, idempotency and durability

B01 scopes command replay to a participant and fingerprint. Delivery deduplication is independent. The first discrepancy updates the funding version and emits attributed audit and transactional outbox evidence. Injected outbox failure leaves zero dispute effects. Retrying and replaying produce one discrepancy, audit and event. Application restart rechecks the hold. The PostgreSQL snapshot includes financial and prior domain evidence.

## V. Findings and remediation

| Severity and scope | Evidence and consequence | Resolution and verification |
| --- | --- | --- |
| High D8 | A definitive failure could admit a competing operation before credible contradictory evidence arrived. A per-attempt conflict alone could allow incompatible activation. | Resolved by immutable issue quarantine. delayedConfirmationQuarantine, existingObligations and quarantineOrdering exercise invalid evidence, rollback, replay, competing outcomes and serialization. |
| Medium BA82 | Offset cursors could shift after a membership change. | Bound the signed cursor to the matching identity set. Inspected revision comparison alongside pagination and tamper tests. |
| Medium BA86 | Shared review before exclusive issue locking risked lock upgrade contention. | Verified early exclusive acquisition and competing requests in fundingRaceAndRecovery. |
| High BA59–76 | Partial posting or activation failure could otherwise leave incomplete obligations. | Deferred checks, immutable records and separate confirmation commit verified by rollback, redelivery and independent balances. |
| Low authorization test | Original expectation conflicted with CSRF rejection. | Preserved 403 and security filters. Rechecked negative request coverage. |
| High migration qualification | Initial V0018 SQL contained a malformed quoted digest expression. Fresh installation stopped. | Corrected the undelivered migration and repeated fresh and populated upgrades. |
| Low concurrency test | First audit run required both 409 and 202 even when quarantine won and both returned 409. | Asserted each request separately and retained the subsequent denial and durable evidence checks. |

## W. Automated verification

Clean Maven package passed in 20.072 seconds with Java 21, dependency convergence, 43 unit/component and 13 architecture tests. Native verification passed 129 tests (23 AuditIT, 8 NativeIT, 79 IdentityIT and 19 OperatorIT). The repeated 56 tests count once. Backend 185, up four from 181. Frontend 603 including all ten F14 groups in 15.667 seconds. Combined 788 unique automated tests, zero failures, errors or skips on final runs. Earlier audit attempts stopped on migration syntax and then one assertion failure in 129. Restart snapshot matched. Draft checks included 24 diagrams and 11 rejected invalid cases. Redocly minimal validated both OpenAPI documents.

## X. Resources and repository inventory

Sequential bounded runs on Windows. Free RAM and disk samples in bytes before verification were 782573568 and 26160766976, later 1074397184 and 20511838208. These host snapshots do not measure peak usage. Final native log span about 153 seconds. All six retained disposable PostgreSQL clusters were stopped, ports idle, with no postmaster PID or bootstrap file.

| Run | Temporary cluster suffix | Bytes | Port |
| --- | --- | ---: | ---: |
| accept | 0600056e-d3ed-425f-ad3a-6064e92d7c87 | 86488598 | 61429 |
| audit | df41bbc1-2eeb-41f1-a9a7-e0c3d4b010a8 | 76790125 | 51642 |
| final | 34c4050c-92ed-41dd-8b7d-3357c25bb398 | 85916895 | 58877 |
| first | 75648506-1bfe-4b37-8aa0-ba3aab9fcf7c | 84862651 | 57625 |
| full | d4ac896a-c2cc-45a2-b281-2eeba1a19cab | 85088206 | 50022 |
| verify | d16f58af-fbec-4c46-b514-d2498b0ab651 | 85080073 | 57559 |

29 files, 2266 insertions and 17 deletions. The complete intended inventory follows. Credential scanning flagged only three existing CI password variable references, reviewed against the migration-count-only workflow diff. No keys, logs, retained clusters, build output or generated assets belong to this change. No frontend, wrapper, dependency or finalized migration changes.

```text
.github/workflows/backend.yml
CHANGELOG.md
DEVELOPMENT_STATUS.md
README.md
backend/README.md
backend/database/verify.sql
backend/src/main/java/com/mergebase/finance/api/FinanceController.java
backend/src/main/java/com/mergebase/finance/application/Finance.java
backend/src/main/java/com/mergebase/finance/application/PaymentProvider.java
backend/src/main/java/com/mergebase/finance/infrastructure/PostgresFinance.java
backend/src/main/java/com/mergebase/finance/infrastructure/SimulatedProvider.java
backend/src/main/java/com/mergebase/foundation/Database.java
backend/src/main/java/com/mergebase/foundation/HttpSecurityConfiguration.java
backend/src/main/java/com/mergebase/foundation/ParticipantFilter.java
backend/src/main/java/com/mergebase/foundation/Problems.java
backend/src/main/resources/db/migration/V0017__funding_activation.sql
backend/src/main/resources/db/migration/V0018__financial_quarantine.sql
backend/src/test/java/com/mergebase/finance/infrastructure/SimulatedProviderTest.java
backend/src/test/java/com/mergebase/foundation/ArchitectureTest.java
backend/src/test/java/com/mergebase/identity/infrastructure/IdentityIT.java
backend/src/test/resources/finance-upgrade.sql
backend/src/test/resources/fixture.sql
docs/API_ENDPOINT_CATALOG.md
docs/ARCHITECTURE_DECISIONS.md
docs/B08_FINAL_AUDIT.md
docs/B08_IMPLEMENTATION_REPORT.md
docs/FINANCIAL_DOMAIN_ARCHITECTURE.md
docs/FUNDING_ACTIVATION_ARCHITECTURE.md
scripts/verify-native.ps1
```

## Y. B09 readiness and limitations

- B09 may use an active paid bounty linked to the immutable specification, proposal, eligible public repository and issue, with its deadline and current availability. Submitted and approved proposals remain governance records. Pending, Unknown and Failed confer no funded listing. Confirmed, including confirmed on hold, never suffices. Paused is unavailable. Closed is historical. Quarantine precludes unrestricted funding even if historical bounty evidence survives. Expose only authorized public fields. Keep receipts, participants' private projections, discrepancy details, provider and ledger evidence private. Keep Funded, Discover, Requested and Practice distinct.
- B10 must reconcile financial availability before new commitments and preserve existing participation. B11 must preserve contributions and separately assess review and acceptance. Quarantine alone cannot reject work.
- B12 must reconcile possible obligations before affected resolution or settlement. Corrective journals, lifecycle changes, refunds and release each need explicit policy. No automatic expiry. B16 must address the draft linkage gap.
- B17 should investigate historical B03 operator login 401 intermittency. Cause remains undetermined. The historical hosted Maven distribution download failure remains unresolved. No hosted CI, Docker or WSL qualification in this run. No authentication relaxation or wrapper change.
- Production still requires independent security, legal, accounting and regulatory review, provider onboarding, external reconciliation and monitoring, key custody, retention, incident and recovery policies, and load qualification. Simulator snapshots cannot establish real custody or payment. External repository changes between observations remain possible.

## Z. Local acceptance checkpoint

PASSED WITH DOCUMENTED LIMITATIONS

Local B08 only. The delivery record supplies the final commit and independent tree comparison. No remote integration, B09 implementation or real-money authority.
