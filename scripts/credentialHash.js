
const { ethers } = require("hardhat");

// Generate a random salt
function generateSalt() {
    return ethers.hexlify(ethers.randomBytes(32));
}

// Generate the credential hash off-chain
function generateCredentialHash(name, studentId, degree, salt) {
    return ethers.keccak256(
        ethers.AbiCoder.defaultAbiCoder().encode(
            ["string", "string", "string", "bytes32"],
            [name, studentId, degree, salt]
        )
    );
}

module.exports = {
    generateSalt,
    generateCredentialHash
};

// Example using fictional student data
if (require.main === module) {
    const salt = generateSalt();

    const credentialHash = generateCredentialHash(
        "Sara Ahmed",
        "1234567",
        "Cybersecurity",
        salt
    );

    console.log("Credential Hash:", credentialHash);
}
