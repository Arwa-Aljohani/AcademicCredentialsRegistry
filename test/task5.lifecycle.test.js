const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Task 5 - Credential Lifecycle", function () {
    let registry, admin, issuer, revoker, outsider;
    let credentialHash;

    const reason = "ACADEMIC_FRAUD";

    beforeEach(async function () {
        [admin, issuer, revoker, outsider] =
            await ethers.getSigners();

        const Registry = await ethers.getContractFactory(
            "CredentialRegistry"
        );

        registry = await Registry.deploy(admin.address);
        await registry.waitForDeployment();

        await registry.addIssuer(issuer.address);
        await registry.addRevoker(revoker.address);

        credentialHash = ethers.id("TestCredential");

        await registry.connect(issuer).issueCredential(
            credentialHash, 0
        );
    });

    it("Should revoke an active credential", async function () {
        await registry.connect(revoker).revokeCredential(
            credentialHash, reason
        );

        expect(
            await registry.verifyCredential(credentialHash)
        ).to.equal(2n);
    });

    it("Should emit CredentialRevoked event", async function () {
        await expect(
            registry.connect(revoker).revokeCredential(
                credentialHash, reason
            )
        ).to.emit(registry, "CredentialRevoked")
         .withArgs(credentialHash, revoker.address, reason);
    });

    it("Should reject a non-existent credential", async function () {
        const unknownHash = ethers.id("UnknownCredential");

        await expect(
            registry.connect(revoker).revokeCredential(
                unknownHash, reason
            )
        ).to.be.revertedWithCustomError(
            registry, "CredentialNotFound"
        );
    });

    it("Should prevent double revocation", async function () {
        await registry.connect(revoker).revokeCredential(
            credentialHash, reason
        );

        await expect(
            registry.connect(revoker).revokeCredential(
                credentialHash, reason
            )
        ).to.be.revertedWithCustomError(
            registry, "CredentialAlreadyRevoked"
        );
    });

    it("Should reject an empty revocation reason", async function () {
        await expect(
            registry.connect(revoker).revokeCredential(
                credentialHash, ""
            )
        ).to.be.revertedWithCustomError(
            registry, "EmptyReason"
        );
    });

    it("Should reject unauthorized revocation", async function () {
        await expect(
            registry.connect(outsider).revokeCredential(
                credentialHash, reason
            )
        ).to.be.revertedWithCustomError(
            registry, "AccessControlUnauthorizedAccount"
        );
    });

    it("Should prevent revocation while paused", async function () {
        await registry.pause();

        await expect(
            registry.connect(revoker).revokeCredential(
                credentialHash, reason
            )
        ).to.be.revertedWithCustomError(
            registry, "EnforcedPause"
        );
    });

    it("Should expire a credential exactly at its expiry time", async function () {
        const expiringHash = ethers.id("ExactExpiryCredential");
        const expiry = (await time.latest()) + 3600;

        await registry.connect(issuer).issueCredential(
            expiringHash, expiry
        );

        await time.increaseTo(expiry);

        expect(
            await registry.verifyCredential(expiringHash)
        ).to.equal(3n);
    });
    it("Should detect an expired credential", async function () {
        const expiringHash = ethers.id("ExpiringCredential");
        const expiry = (await time.latest()) + 3600;

        await registry.connect(issuer).issueCredential(
            expiringHash, expiry
        );

        expect(
            await registry.verifyCredential(expiringHash)
        ).to.equal(1n);

        await time.increase(3601);

        expect(
            await registry.verifyCredential(expiringHash)
        ).to.equal(3n);
    });

    it("Should keep permanent credentials valid", async function () {
        await time.increase(86400);

        expect(
            await registry.verifyCredential(credentialHash)
        ).to.equal(1n);
    });

    it("Should prevent reissuing a revoked credential", async function () {
        await registry.connect(revoker).revokeCredential(
            credentialHash, reason
        );

        await expect(
            registry.connect(issuer).issueCredential(
                credentialHash, 0
            )
        ).to.be.revertedWithCustomError(
            registry, "CredentialAlreadyExists"
        );
    });
});
