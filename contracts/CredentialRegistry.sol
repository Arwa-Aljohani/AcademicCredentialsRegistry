// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";

/// @title  CredentialRegistry
/// @notice Issue, verify and revoke academic credentials without storing
///         any personal data on-chain (only a hash of the graduate's data).
/// @dev    SKELETON written in Task 1 (setup & design).
///         Every "TODO (Task N)" is filled by the teammate who owns Task N.
///         Do not rename functions/events/errors without telling the team.
contract CredentialRegistry is AccessControl, Pausable {
    // =========================================================
    //  Roles  (Task 3)
    //  Admin = DEFAULT_ADMIN_ROLE (from AccessControl)
    // =========================================================
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    bytes32 public constant REVOKER_ROLE = keccak256("REVOKER_ROLE");

    // =========================================================
    //  Data model  (Task 2)
    // =========================================================

    /// @dev Stored status. "Expired" is NOT stored: it is computed
    ///      from expiresAt when the credential is read.
    enum Status {
        None, // credential does not exist
        Active,
        Revoked // final, can never go back to Active
    }

    /// @dev What a verifier (employer / public) receives.
    enum VerifyResult {
        NotFound,
        Valid,
        Revoked,
        Expired
    }

    struct Credential {
        address issuer; // who issued it (helps detect a fake issuer)
        uint64 issuedAt; // block.timestamp at issue
        uint64 expiresAt; // 0 = never expires (normal university degree)
        Status status;
    }

    /// @dev key = keccak256(graduate data + salt), computed OFF-chain.
    ///      Name, student ID, etc. never touch the blockchain.
    struct StoredCredential {
        address issuer;
        uint40 issuedAt;
        uint40 expiresAt;
        Status status;
    }

    mapping(bytes32 => StoredCredential) private _credentials;

    // =========================================================
    //  Events  (one for every state change)
    //  Role changes already emit RoleGranted / RoleRevoked (AccessControl)
    //  Pause changes already emit Paused / Unpaused (Pausable)
    // =========================================================
    event CredentialIssued(bytes32 indexed credentialHash, address indexed issuer, uint64 expiresAt);

    event CredentialRevoked(bytes32 indexed credentialHash, address indexed revoker, string reason);

    // =========================================================
    //  Custom errors
    // =========================================================
    error ZeroAddress();
    error ZeroHash();
    error InvalidExpiry();
    error EmptyReason();
    error CredentialAlreadyExists(bytes32 credentialHash);
    error CredentialNotFound(bytes32 credentialHash);
    error CredentialAlreadyRevoked(bytes32 credentialHash);

    // =========================================================
    //  Constructor
    // =========================================================
    constructor(address admin) {
        if (admin == address(0)) revert ZeroAddress();
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
    }

    // =========================================================
    //  Admin functions  (Task 3)
    // =========================================================

    function addIssuer(address account) external onlyRole(DEFAULT_ADMIN_ROLE) {
       if (account == address(0)) revert ZeroAddress();
  _grantRole(ISSUER_ROLE, account);
    }

    function removeIssuer(address account) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _revokeRole(ISSUER_ROLE, account);
    }

    function addRevoker(address account) external onlyRole(DEFAULT_ADMIN_ROLE) {
        if (account == address(0)) revert ZeroAddress();
_grantRole(REVOKER_ROLE, account);
    }

    function removeRevoker(address account) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _revokeRole(REVOKER_ROLE, account);
    }

    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    // =========================================================
    //  Issue  (Task 4)   transition: None -> Active
    // =========================================================

    function issueCredential(bytes32 credentialHash, uint64 expiresAt)
        external
        onlyRole(ISSUER_ROLE)
        whenNotPaused
    {
        if (credentialHash == bytes32(0)) {
    revert ZeroHash();
}

if (_credentials[credentialHash].status != Status.None) {
    revert CredentialAlreadyExists(credentialHash);
}

if ((expiresAt != 0 && expiresAt <= block.timestamp) || expiresAt > type(uint40).max) {
    revert InvalidExpiry();
}

_credentials[credentialHash] = StoredCredential({
    issuer: msg.sender,
    issuedAt: uint40(block.timestamp),
    expiresAt: uint40(expiresAt),
    status: Status.Active
});

emit CredentialIssued(credentialHash, msg.sender, expiresAt);
    }

    // =========================================================
    //  Revoke  (Task 5)   transition: Active -> Revoked (final)
    // =========================================================

    function revokeCredential(
    bytes32 credentialHash,
    string calldata reason
)
    external
    onlyRole(REVOKER_ROLE)
    whenNotPaused
{
    if (bytes(reason).length == 0) {
        revert EmptyReason();
    }

    StoredCredential storage credential = _credentials[credentialHash];

    if (credential.status == Status.None) {
        revert CredentialNotFound(credentialHash);
    }

    if (credential.status == Status.Revoked) {
        revert CredentialAlreadyRevoked(credentialHash);
    }

    credential.status = Status.Revoked;

    emit CredentialRevoked(credentialHash, msg.sender, reason);
}
    

    // =========================================================
    //  Read & verify  (Task 2)   anyone can call, free (view)
    // =========================================================

    
function verifyCredential(bytes32 credentialHash)
    external
    view
    returns (VerifyResult)
{
    StoredCredential storage credential = _credentials[credentialHash];

    if (credential.status == Status.None) {
        return VerifyResult.NotFound;
    }

    if (credential.status == Status.Revoked) {
        return VerifyResult.Revoked;
    }

    if (
        credential.expiresAt != 0 &&
        block.timestamp >= credential.expiresAt
    ) {
        return VerifyResult.Expired;
    }

    return VerifyResult.Valid;
}


    function getCredential(bytes32 credentialHash)
    external
    view
    returns (Credential memory)
{
    if (_credentials[credentialHash].issuer == address(0)) {
        revert CredentialNotFound(credentialHash);
    }

    StoredCredential storage c = _credentials[credentialHash];
    return Credential(c.issuer, uint64(c.issuedAt), uint64(c.expiresAt), c.status);
}}