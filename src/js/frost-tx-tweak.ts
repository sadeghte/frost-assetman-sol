import {
    Connection,
    Keypair,
    LAMPORTS_PER_SOL,
    SystemProgram,
    Transaction,
    sendAndConfirmTransaction,
    PublicKey,
    sendAndConfirmRawTransaction,
} from "@solana/web3.js";
import { ed25519 } from '@noble/curves/ed25519';
import { sha512 } from "@noble/hashes/sha512";
import sharedWallet from "../../data/wallet-shared.json";
import { frostSign, hashStr, publicKeyFromHex, tweakWallet } from "./utils";

// Example: send SOL from one account to another
async function main() {
    // Connect to Solana devnet
    const connection = new Connection("https://api.devnet.solana.com", "confirmed");

    // Tweak wallet
    const tweakBy = hashStr("sample-deposit-wallet");
    const tweakedWallet = tweakWallet(sharedWallet, tweakBy)
    const { participants, keyPackages, pubkeyPackages } = tweakedWallet

    const sender = publicKeyFromHex(pubkeyPackages[participants[0]]["verifying_key"]);
    console.log("Address: ", sender.toBase58());

    const lamports = await connection.getBalance(sender);
    console.log({ beforeSend: lamports });

    // Recipient's public key
    const recipient = sender;

    // Amount to send in SOL
    const amountSOL = 0.01;

    // Step 1: Create transaction
    const transaction = new Transaction().add(
        SystemProgram.transfer({
            fromPubkey: sender,
            toPubkey: recipient,
            lamports: amountSOL * LAMPORTS_PER_SOL,
        })
    );

    // Fetch a recent blockhash
    const { blockhash } = await connection.getLatestBlockhash("confirmed");
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = sender;

    // Step 2: Sign transaction (but don’t send)
    const messageBytes = transaction.serializeMessage();
    const signature = frostSign(messageBytes.toString("hex"), keyPackages, pubkeyPackages[participants[0]]);

    transaction.addSignature(sender, signature);

    if (!transaction.verifySignatures()) {
        throw new Error("Signature verification failed!");
    }

    // Step 5: Serialize full signed tx and send
    const rawTx = transaction.serialize();
    const txid = await sendAndConfirmRawTransaction(connection, rawTx);
    console.log("Tx: ", txid)
}

// Run the transfer
main().catch((err) => {
    console.error(err);
});
