const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Task 8 - Gas Optimization", function () {
    it("Rejects expiry beyond uint40", async function () {
        const [admin, issuer] = await ethers.getSigners();
        const Factory = await ethers.getContractFactory("CredentialRegistry");
        const registry = await Factory.deploy(admin.address);
        await registry.waitForDeployment();
        await registry.addIssuer(issuer.address);

        await expect(
            registry.connect(issuer).issueCredential(
                ethers.id("Task8-invalid"),
                1n << 40n
            )
        ).to.be.revertedWithCustomError(registry, "InvalidExpiry");
    });

    it("Preserves expiry at uint40 maximum", async function () {
        const [admin, issuer] = await ethers.getSigners();
        const Factory = await ethers.getContractFactory("CredentialRegistry");
        const registry = await Factory.deploy(admin.address);
        await registry.waitForDeployment();
        await registry.addIssuer(issuer.address);

        const hash = ethers.id("Task8-max");
        const expiry = (1n << 40n) - 1n;
        await registry.connect(issuer).issueCredential(hash, expiry);
        expect((await registry.getCredential(hash)).expiresAt).to.equal(expiry);
    });
});
