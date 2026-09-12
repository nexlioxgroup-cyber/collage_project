import { mkdir, writeFile, readFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

export type StoredFile = {
  key: string;
  mimeType: string;
  originalName: string;
};

const root = path.join(process.cwd(), "storage", "uploads");

function assertSafeUpload(mimeType: string, size: number) {
  const allowed = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
  if (!allowed.includes(mimeType)) {
    throw new Error("INVALID_FILE_TYPE");
  }
  if (size > 8 * 1024 * 1024) {
    throw new Error("FILE_TOO_LARGE");
  }
}

export async function storePrivateFile(file: File): Promise<StoredFile> {
  assertSafeUpload(file.type, file.size);
  const ext = file.type === "application/pdf" ? "pdf" : file.type.split("/")[1];
  const key = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
  const full = path.join(root, key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, Buffer.from(await file.arrayBuffer()));
  return { key, mimeType: file.type, originalName: file.name };
}

export async function readPrivateFile(key: string) {
  if (key.includes("..")) throw new Error("INVALID_KEY");
  const full = path.join(root, key);
  return readFile(full);
}
