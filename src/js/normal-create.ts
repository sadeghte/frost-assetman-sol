import { Keypair, PublicKey } from "@solana/web3.js";
import fs from "fs";
import path from "path";

// Create a new wallet
const wallet = Keypair.generate();

// Prepare file path
const filePath = path.resolve("./data/wallet-normal.json");

// Make sure the directory exists
fs.mkdirSync(path.dirname(filePath), { recursive: true });

// Save secret key as JSON array
fs.writeFileSync(
    filePath, 
    JSON.stringify({
        publicKey: wallet.publicKey.toBase58(),
        secretKey: Array.from(wallet.secretKey)
    }, null, 4),
    { flag: "wx" } // prevent rewrite
);

console.log("Wallet saved to:", filePath);
