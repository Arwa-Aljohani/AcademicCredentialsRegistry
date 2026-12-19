
const { expect } = require("chai");
const { ethers } = require("hardhat");

const {
    generateSalt,
    generateCredentialHash
} = require("../scripts/credentialHash");

describe("Task 2 - Credential Data and Privacy", function () {

    let registry;
    let admin;
    let issuer;
    let outsider;
    let credentialHash;
    let salt;

    beforeEach(async function () {
        [admin, issuer, outsider] = await ethers.getSigners();

        const Registry = await ethers.getContractFactory(
            "CredentialRegistry"
        );

        registry = await Registry.deploy(admin.address);
        await registry.waitForDeployment();

        await registry.addIssuer(issuer.address);

        salt = generateSalt();

        credentialHash = generateCredentialHash(
            "Sara Ahmed",
            "1234567",
            "Cybersecurity",
            salt
        );
    });

    it("Should return NotFound for a non-existent credential", async function () {
        expect(
            await registry.verifyCredential(credentialHash)
        ).to.equal(0n);
    });

    it("Should reject reading a non-existent credential", async function () {
        await expect(
            registry.getCredential(credentialHash)
        ).to.be.revertedWithCustomError(
            registry,
            "CredentialNotFound"
        ).withArgs(credentialHash);
    });

    it("Should generate the same hash for the same data and salt", function () {
        const secondHash = generateCredentialHash(
            "Sara Ahmed",
            "1234567",
            "Cybersecurity",
            salt
        );

        expect(secondHash).to.equal(credentialHash);
    });

    it("Should generate a different hash when student data changes", function () {
        const modifiedHash = generateCredentialHash(
            "Sara Ahmed",
            "7654321",
            "Cybersecurity",
            salt
        );

        expect(modifiedHash).to.not.equal(credentialHash);
    });

    it("Should generate a different hash when salt changes", function () {
        const newSalt = generateSalt();

        const newHash = generateCredentialHash(
            "Sara Ahmed",
            "1234567",
            "Cybersecurity",
            newSalt
        );

        expect(newHash).to.not.equal(credentialHash);
    });

    it("Should generate a 32-byte credential hash", function () {
        expect(ethers.isHexString(credentialHash, 32))
            .to.equal(true);
    });

    // Integration tests

    it("Should verify a credential using its original student data and salt", async function () {
        await registry.connect(issuer).issueCredential(
            credentialHash, 0
        );

        const originalHash = generateCredentialHash(
            "Sara Ahmed",
            "1234567",
            "Cybersecurity",
            salt
        );

        expect(
            await registry.verifyCredential(originalHash)
        ).to.equal(1n);
    });

    it("Should return NotFound when issued credential data is tampered with", async function () {
        await registry.connect(issuer).issueCredential(
            credentialHash, 0
        );

        const tamperedHash = generateCredentialHash(
            "Sara Ahmed",
            "7654321",
            "Cybersecurity",
            salt
        );

        expect(
            await registry.verifyCredential(tamperedHash)
        ).to.equal(0n);

        expect(
            await registry.verifyCredential(credentialHash)
        ).to.equal(1n);
    });

    it("Should allow public verification and retrieval without special roles", async function () {
        await registry.connect(issuer).issueCredential(
            credentialHash, 0
        );

        expect(
            await registry.connect(outsider)
                .verifyCredential(credentialHash)
        ).to.equal(1n);

        const credential = await registry.connect(outsider)
            .getCredential(credentialHash);

        expect(credential.issuer).to.equal(issuer.address);
        expect(credential.status).to.equal(1n);
    });

});
