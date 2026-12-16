# Security Audit Findings – Remaz

## Audit Summary
- Tool: Slither 0.11.6
- Contracts analyzed: 7
- Detectors: 102
- Findings: 10
- Solidity compiler: 0.8.28
- Optimizer: Enabled, 200 runs
- Hardhat tests: 38 passing
- Coverage: 100% statements, branches, functions, and lines

## Findings Register

| ID | Detector | Severity | Source | Assessment | Recommended Disposition |
|---|---|---|---|---|---|
| ID-0 | incorrect-equality | Medium | Project contract | Status.None is intentionally used to detect credentials that do not exist. A test confirms CredentialNotFound is reverted for missing credentials. | Intentional Logic – No Change |
| ID-1 | timestamp | Low | Project contract | block.timestamp is used for credential expiration. Functional tests confirm expired credentials are detected. Timestamp precision/manipulation limitations remain. | Accepted Risk – Document |
| ID-2 | timestamp | Low | Project contract | block.timestamp is used to reject expiry dates in the past. A test confirms InvalidExpiry is reverted for past expiry values. | Accepted Risk – Document |
| ID-3 | timestamp | Low | Project contract | The reported source line checks credential status against Status.None, not block.timestamp. This appears to be a detector/source association false positive. | False Positive |
| ID-4 | pragma | Informational | Project and dependencies | Dependency files use different compatible pragma ranges. The project is configured and compiled with Solidity 0.8.28. | Informational – No Change |
| ID-5 | solc-version | Informational | OpenZeppelin | Slither reports known compiler bugs based on broad dependency pragma constraints. All seven listed bugs have fixes released before 0.8.28. The configured compiler is 0.8.28. | Informational – Not Applicable to Configured Compiler |
| ID-6 | solc-version | Informational | Project and dependencies | The three listed bugs were fixed in versions 0.8.21 or 0.8.23. The project uses Solidity 0.8.28. The FullInliner issue also excludes the default optimizer sequence. | Informational – Not Applicable to Configured Compiler |
| ID-7 | solc-version | Informational | OpenZeppelin | Slither reports known compiler bugs based on a broad dependency pragma. All 17 listed bugs have fixes released before 0.8.28. The configured compiler is 0.8.28. | Informational – Not Applicable to Configured Compiler |
| ID-8 | unindexed-event-address | Informational | OpenZeppelin | Paused(address account) is a dependency event whose address parameter is not indexed. This affects event filtering convenience, not contract execution security. | Informational – Dependency Observation |
| ID-9 | unindexed-event-address | Informational | OpenZeppelin | Unpaused(address account) is a dependency event whose address parameter is not indexed. This affects event filtering convenience, not contract execution security. | Informational – Dependency Observation |

## Test Evidence
- Full Hardhat test suite: 38 passing.
- Solidity coverage: 100% statements, branches, functions, and lines.

## Notes
- No findings are marked as fixed because no vulnerability fixes have been applied yet.
- OpenZeppelin dependency files were not modified.
- Timestamp findings are documented risks, not confirmed exploitable vulnerabilities.
- Compiler warnings must be interpreted using the actual compiler version and each bug's specific conditions.
- The current Slither report is a post-merge scan, not a post-fix scan.
