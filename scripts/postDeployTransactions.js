const { ethers } = require("hardhat");
const fs = require("fs");

async function main() {
    const address = "0x35E4E2d4d7763ab7b3BbdBC6e59e4A9fd06070f0";
    const [admin] = await ethers.getSigners();
    const network = await ethers.provider.getNetwork();

    if (network.chainId !== 11155111n) {
        throw new Error("Sepolia network required");
    }

    const registry = await ethers.getContractAt("CredentialRegistry", address);
    const hash = ethers.id("Task8-Demo-Credential");
    const results = [];

    async function record(name, tx) {
        const receipt = await tx.wait();
        results.push({
            action: name,
            transactionHash: tx.hash,
            gasUsed: receipt.gasUsed.toString(),
            status: receipt.status
        });

        console.log(name + ": " + tx.hash);
        fs.writeFileSync("audit/sepolia-transactions.json",
            JSON.stringify({ contractAddress: address, transactions: results }, null, 2));
    }

    await record("Add Issuer", await registry.addIssuer(admin.address));
    await record("Add Revoker", await registry.addRevoker(admin.address));
    await record("Issue Credential", await registry.issueCredential(hash, 0));

    console.log("Issued status:", await registry.verifyCredential(hash));

    await record("Revoke Credential",
        await registry.revokeCredential(hash, "Demo revocation"));

    console.log("Revoked status:", await registry.verifyCredential(hash));
    console.log("All transactions completed successfully!");
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
