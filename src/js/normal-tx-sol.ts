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
import normalWallet from "../../data/wallet-normal.json";

// Example: send SOL from one account to another
async function main() {
    // Connect to Solana devnet
    const connection = new Connection("https://api.devnet.solana.com", "confirmed");

    // Sender's keypair (replace with your private key)
    // You can use `Keypair.fromSecretKey(Uint8Array.from([...]))`
    const secretKey = Uint8Array.from(normalWallet.secretKey)
    const sender = Keypair.fromSecretKey(secretKey);

    const lamports = await connection.getBalance(sender.publicKey);
    console.log({ beforeSend: lamports });

    // Recipient's public key
    const recipient = sender.publicKey;

    // Amount to send in SOL
    const amountSOL = 0.01;

    // Step 1: Create transaction
    const transaction = new Transaction().add(
        SystemProgram.transfer({
            fromPubkey: sender.publicKey,
            toPubkey: recipient,
            lamports: amountSOL * LAMPORTS_PER_SOL,
        })
    );

    // Fetch a recent blockhash
    const { blockhash } = await connection.getLatestBlockhash("confirmed");
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = sender.publicKey;

    // Step 2: Sign transaction (but don’t send)
    const messageBytes = transaction.serializeMessage();
    const signature = ed25519.sign(messageBytes, sender.secretKey.slice(0, 32));

    transaction.addSignature(sender.publicKey, Buffer.from(signature));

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
