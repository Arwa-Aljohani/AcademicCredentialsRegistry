
# Academic Credentials Registry

## 1. Project Overview

Academic Credentials Registry is a blockchain-based system designed to issue, verify, and revoke academic credentials securely.

The system uses smart contracts to ensure transparency, integrity, and reliable credential verification without storing personal information directly on the blockchain.

## 2. Technologies Used

- Solidity
- Hardhat
- JavaScript
- Ethers.js
- OpenZeppelin
- Mocha and Chai

## 3. Project Structure

- `contracts/` – Contains the Solidity smart contracts.
- `test/` – Contains automated test files.
- `scripts/` – Contains deployment scripts.
- `artifacts/` – Contains compiled contract files.
- `coverage/` – Contains code coverage reports.
- `README.md` – Project documentation.

## 4. Installation and Setup

Install project dependencies:

```bash
npm install
```

Compile the smart contracts:

```bash
npx hardhat compile
```

Run the automated tests:

```bash
npx hardhat test
```

Generate the code coverage report:

```bash
npx hardhat coverage
```

## 5. Testing Results

The project successfully passed **38 automated tests** covering access control, credential issuance, credential lifecycle, and other smart contract functionalities.

**Test Results: 38 Passing**

## 6. Code Coverage

The smart contract achieved the following coverage results:

| Metric | Coverage |
|---|---:|
| Statements | 100% |
| Branches | 100% |
| Functions | 100% |
| Lines | 100% |

## 7. Security Features

- Role-Based Access Control (RBAC).
- Authorized credential issuance.
- Credential verification.
- Credential revocation.
- Protection against unauthorized access.
- Prevention of invalid credential operations.
- Emergency pause and unpause functionality.

## 8. Conclusion

The Academic Credentials Registry demonstrates how blockchain technology can provide a secure, transparent, and reliable approach to managing academic credentials.