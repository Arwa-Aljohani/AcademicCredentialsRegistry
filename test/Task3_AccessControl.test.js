const { expect } = require("chai");

const { ethers } = require("hardhat");

describe("Task 3 - Access Control", function () {

  let registry;

  let admin;

  let issuer;

  let revoker;

  let unauthorized;

  let zeroAddress;

  beforeEach(async function () {

    [admin, issuer, revoker, unauthorized] = await ethers.getSigners();

    const Registry = await ethers.getContractFactory("CredentialRegistry");

    registry = await Registry.deploy(admin.address);

    await registry.waitForDeployment();

    zeroAddress = ethers.ZeroAddress;

  });
  it("should reject deployment with zero admin address", async function () {
    const Registry = await ethers.getContractFactory("CredentialRegistry");

    await expect(
        Registry.deploy(zeroAddress)
    ).to.be.revertedWithCustomError(Registry, "ZeroAddress");
});

  describe("Issuer Role", function () {

    it("should allow admin to add an issuer", async function () {

      await registry.addIssuer(issuer.address);

      expect(await registry.hasRole(await registry.ISSUER_ROLE(), issuer.address))

        .to.equal(true);

    });

    it("should allow admin to remove an issuer", async function () {

      await registry.addIssuer(issuer.address);

      await registry.removeIssuer(issuer.address);

      expect(await registry.hasRole(await registry.ISSUER_ROLE(), issuer.address))

        .to.equal(false);

    });

    it("should reject adding the zero address as issuer", async function () {

      await expect(registry.addIssuer(zeroAddress))

        .to.be.revertedWithCustomError(registry, "ZeroAddress");

    });

    it("should prevent non-admin from adding an issuer", async function () {

      await expect(

        registry.connect(unauthorized).addIssuer(issuer.address)

      ).to.be.reverted;

    });
    it("should prevent non-admin from removing an issuer", async function () {
    await registry.addIssuer(issuer.address);

    await expect(
        registry.connect(unauthorized).removeIssuer(issuer.address)
    ).to.be.reverted;
});

  });

  describe("Revoker Role", function () {

    it("should allow admin to add a revoker", async function () {

      await registry.addRevoker(revoker.address);

      expect(await registry.hasRole(await registry.REVOKER_ROLE(), revoker.address))

        .to.equal(true);

    });

    it("should allow admin to remove a revoker", async function () {

      await registry.addRevoker(revoker.address);

      await registry.removeRevoker(revoker.address);

      expect(await registry.hasRole(await registry.REVOKER_ROLE(), revoker.address))

        .to.equal(false);

    });

    it("should reject adding the zero address as revoker", async function () {

      await expect(registry.addRevoker(zeroAddress))

        .to.be.revertedWithCustomError(registry, "ZeroAddress");

    });

    it("should prevent non-admin from adding a revoker", async function () {

      await expect(

        registry.connect(unauthorized).addRevoker(revoker.address)

      ).to.be.reverted;

    });
    it("should prevent non-admin from removing a revoker", async function () {
    await registry.addRevoker(revoker.address);

    await expect(
        registry.connect(unauthorized).removeRevoker(revoker.address)
    ).to.be.reverted;
});

  });

  describe("Pause and Unpause", function () {

    it("should allow admin to pause the contract", async function () {

      await registry.pause();

      expect(await registry.paused()).to.equal(true);

    });

    it("should allow admin to unpause the contract", async function () {

      await registry.pause();

      await registry.unpause();

      expect(await registry.paused()).to.equal(false);

    });

    it("should prevent non-admin from pausing the contract", async function () {

      await expect(

        registry.connect(unauthorized).pause()

      ).to.be.reverted;

    });

    it("should prevent non-admin from unpausing the contract", async function () {

      await registry.pause();

      await expect(

        registry.connect(unauthorized).unpause()

      ).to.be.reverted;

    });

  });

}); 