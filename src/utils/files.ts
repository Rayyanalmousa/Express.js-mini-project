import fs from "fs/promises";
import path from "path";
import pool from "../config/database";

// Folder where CV files are stored (a Docker volume in production)
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "uploads/cvs");

// Maps a stored path like "/uploads/cvs/x.pdf" to a file inside UPLOAD_DIR (no path traversal)
export const resolveStoredPath = (storedPath: string) =>
  path.join(UPLOAD_DIR, path.basename(storedPath));

export const removeFileQuietly = async (absolutePath: string) => {
  try {
    await fs.unlink(absolutePath);
  } catch {
    // already gone: nothing to do
  }
};

// Deletes a CV file only when no other cvs row still points to it
export const removeStoredFileIfUnused = async (storedPath: string) => {
  const result = await pool.query("SELECT COUNT(*) FROM cvs WHERE file_path = $1", [storedPath]);

  if (Number(result.rows[0].count) === 0) {
    await removeFileQuietly(resolveStoredPath(storedPath));
  }
};
