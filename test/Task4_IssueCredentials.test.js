
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Task 4 - Issue Credentials", function () {
  let registry;
  let admin;
  let issuer;
  let unauthorized;

  const credentialHash = ethers.keccak256(
    ethers.toUtf8Bytes("student-credential-001")
  );

  beforeEach(async function () {
    [admin, issuer, unauthorized] = await ethers.getSigners();

    const Registry = await ethers.getContractFactory("CredentialRegistry");
    registry = await Registry.deploy(admin.address);
    await registry.waitForDeployment();

    await registry.addIssuer(issuer.address);
  });

  it("should issue a credential successfully", async function () {
    const tx = await registry.connect(issuer).issueCredential(
      credentialHash,
      0
    );

    await expect(tx)
      .to.emit(registry, "CredentialIssued")
      .withArgs(credentialHash, issuer.address, 0);

    const credential = await registry.getCredential(credentialHash);

    expect(credential.issuer).to.equal(issuer.address);
    expect(credential.issuedAt).to.be.greaterThan(0);
    expect(credential.expiresAt).to.equal(0);
    expect(credential.status).to.equal(1);
  });

  it("should reject a zero credential hash", async function () {
    await expect(
      registry.connect(issuer).issueCredential(ethers.ZeroHash, 0)
    ).to.be.revertedWithCustomError(registry, "ZeroHash");
  });

  it("should reject duplicate credentials", async function () {
    await registry.connect(issuer).issueCredential(credentialHash, 0);

    await expect(
      registry.connect(issuer).issueCredential(credentialHash, 0)
    )
      .to.be.revertedWithCustomError(registry, "CredentialAlreadyExists")
      .withArgs(credentialHash);
  });

  it("should reject an expiration date in the past", async function () {
    await expect(
      registry.connect(issuer).issueCredential(credentialHash, 1)
    ).to.be.revertedWithCustomError(registry, "InvalidExpiry");
  });

  it("should store the correct issuer and expiration date", async function () {
    const latestBlock = await ethers.provider.getBlock("latest");
    const expiry = latestBlock.timestamp + 3600;

    await registry.connect(issuer).issueCredential(
      credentialHash,
      expiry
    );

    const credential = await registry.getCredential(credentialHash);

    expect(credential.issuer).to.equal(issuer.address);
    expect(credential.expiresAt).to.equal(expiry);
    expect(credential.status).to.equal(1);
  });

  it("should reject issuance by an unauthorized account", async function () {
    await expect(
      registry.connect(unauthorized).issueCredential(credentialHash, 0)
    ).to.be.reverted;
  });

  it("should reject issuance when the contract is paused", async function () {
    await registry.pause();

    await expect(
      registry.connect(issuer).issueCredential(credentialHash, 0)
    ).to.be.reverted;
  });
});
