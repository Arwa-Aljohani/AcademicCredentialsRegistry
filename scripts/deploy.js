
const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();

    if (!deployer) {
        throw new Error("No deployer account found");
    }

    const adminAddress = deployer.address;

    console.log("Starting CredentialRegistry deployment...");
    console.log("Deployer address:", deployer.address);
    console.log("Admin address:", adminAddress);

    const CredentialRegistry =
        await ethers.getContractFactory("CredentialRegistry");

    const registry =
        await CredentialRegistry.deploy(adminAddress);

    await registry.waitForDeployment();

    const contractAddress = await registry.getAddress();

    console.log("--------------------------------");
    console.log("Deployment successful!");
    console.log("Contract address:", contractAddress);
    console.log("Admin:", adminAddress);
    console.log("--------------------------------");

    const deployedCode =
        await ethers.provider.getCode(contractAddress);

    if (deployedCode === "0x") {
        throw new Error("Contract deployment verification failed");
    }

    console.log("Contract bytecode verified successfully.");
}

main().catch((error) => {
    console.error("Deployment failed:", error);
    process.exitCode = 1;
});
