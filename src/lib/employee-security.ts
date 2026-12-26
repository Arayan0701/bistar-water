import {
    createCipheriv,
    createDecipheriv,
    randomBytes,
} from "crypto";

function getKey() {
    const secret = process.env.EMPLOYEE_DATA_ENCRYPTION_KEY;

    if (!secret || secret.length !== 64) {
        throw new Error(
            "EMPLOYEE_DATA_ENCRYPTION_KEY must be 64 hex characters"
        );
    }

    return Buffer.from(secret, "hex");
}

export function encryptData(data: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", getKey(), iv);

    const encrypted = Buffer.concat([
        cipher.update(data, "utf8"),
        cipher.final(),
    ]);

    const tag = cipher.getAuthTag();

    return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptData(value: string): string {
    const buffer = Buffer.from(value, "base64");

    const iv = buffer.subarray(0, 12);
    const tag = buffer.subarray(12, 28);
    const encrypted = buffer.subarray(28);

    const decipher = createDecipheriv("aes-256-gcm", getKey(), iv);

    decipher.setAuthTag(tag);

    return Buffer.concat([
        decipher.update(encrypted),
        decipher.final(),
    ]).toString("utf8");
}

export function encryptFile(file: Buffer): Buffer {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", getKey(), iv);

    const encrypted = Buffer.concat([
        cipher.update(file),
        cipher.final(),
    ]);

    return Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
}

export function decryptFile(file: Buffer): Buffer {
    const iv = file.subarray(0, 12);
    const tag = file.subarray(12, 28);
    const encrypted = file.subarray(28);

    const decipher = createDecipheriv("aes-256-gcm", getKey(), iv);

    decipher.setAuthTag(tag);

    return Buffer.concat([
        decipher.update(encrypted),
        decipher.final(),
    ]);
}