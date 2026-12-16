# Security Audit Findings – Remaz

## Audit Summary
- Tool: Slither 0.11.6
- Contracts analyzed: 7
- Detectors: 102
- Findings: 10
- Hardhat tests: 35 passing

## Findings Register

| ID | Detector | Severity | Source | Preliminary Assessment |
|---|---|---|---|---|
| ID-0 | incorrect-equality | Medium | Project contract | Reviewed: intentional existence check; test confirms CredentialNotFound for missing credentials |
| ID-1 | timestamp | Low | Project contract | Reviewed: intentional expiry check; functional test confirms expired credentials are detected; timestamp limitation documented |
| ID-2 | timestamp | Low | Project contract | Reviewed: intentional expiry validation; test confirms past expiry is rejected with InvalidExpiry; timestamp limitation documented |
| ID-3 | timestamp | Low | Project contract | Reviewed: likely false positive; reported comparison uses credential status, not block.timestamp |
| ID-4 | pragma | Informational | Dependencies | Reviewed: dependency pragma ranges differ; project compiles with Solidity 0.8.28 |
| ID-5 | solc-version | Informational | OpenZeppelin | Reviewed: actual compiler 0.8.28 is newer than the fixes for all seven listed bugs |
| ID-6 | solc-version | Informational | Project and dependencies | Reviewed: Solidity 0.8.28 includes fixes for the three listed bugs; optimizer enabled with 200 runs; default optimizer sequence |
| ID-7 | solc-version | Informational | OpenZeppelin | Reviewed: Solidity 0.8.28 is newer than the fixes for all 17 listed bugs |
| ID-8 | unindexed-event-address | Informational | OpenZeppelin | Reviewed: OpenZeppelin dependency event lacks indexed address; informational indexing observation |
| ID-9 | unindexed-event-address | Informational | OpenZeppelin | Reviewed: OpenZeppelin dependency event lacks indexed address; informational indexing observation |

## Test Evidence
Full Hardhat test suite: 35 passing.

## Notes
- No findings are marked as fixed at this stage.
- Third-party dependency findings are not modified directly.
- Final dispositions require verification and review.
