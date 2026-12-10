import pool, { withTransaction } from "../config/database";
import { AppError } from "../utils/app_error";
import { AuthUser, accessFilter } from "../utils/access_scope";
import { buildPagination } from "../utils/pagination";
import { CreateCvInput, ListCvsQuery, UpdateCvInput } from "../validators/cvs_validator";

const FROM_CVS = `
  FROM cvs c
  JOIN applications a ON a.id = c.application_id
  JOIN jobs j         ON j.id = a.job_id`;

const SELECT_CV = `SELECT c.id, c.application_id, c.file_name, c.file_path, c.uploaded_at ${FROM_CVS}`;

// Whitelist: the sort column is never taken directly from the client
const SORT_COLUMNS = { uploaded_at: "c.uploaded_at", file_name: "c.file_name", id: "c.id" } as const;

// Get all CVs the caller may see (paginated)
export const getAllCvs = async (user: AuthUser, query: ListCvsQuery) => {
  const params: unknown[] = [];
  const conditions: string[] = [accessFilter(user, params)];

  if (query.application_id) {
    params.push(query.application_id);
    conditions.push(`c.application_id = $${params.length}`);
  }
  if (query.search) {
    params.push(`%${query.search}%`);
    conditions.push(`c.file_name ILIKE $${params.length}`);
  }
  const where = conditions.join(" AND ");

  const count = await pool.query(`SELECT COUNT(*) ${FROM_CVS} WHERE ${where}`, params);
  const total = Number(count.rows[0].count);

  const offset = (query.page - 1) * query.limit;
  const result = await pool.query(
    `${SELECT_CV}
     WHERE ${where}
     ORDER BY ${SORT_COLUMNS[query.sortBy]} ${query.order === "asc" ? "ASC" : "DESC"}, c.id DESC
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, query.limit, offset]
  );

  return {
    data: result.rows,
    pagination: buildPagination(total, query.page, query.limit),
  };
};

// Get one CV (404 also when it belongs to someone else)
export const getCvById = async (user: AuthUser, id: number) => {
  const params: unknown[] = [id];
  const filter = accessFilter(user, params);

  const result = await pool.query(`${SELECT_CV} WHERE c.id = $1 AND ${filter}`, params);

  if (result.rows.length === 0) {
    throw AppError.notFound("CV not found");
  }

  return result.rows[0];
};

// Upload a CV for one of the user's applications
export const createCv = async (
  user: AuthUser,
  input: CreateCvInput,
  file: Express.Multer.File | undefined
) => {
  if (!file) {
    throw AppError.badRequest('A CV file is required (multipart field "file")');
  }

  const params: unknown[] = [input.application_id];
  const filter = accessFilter(user, params);
  const application = await pool.query(
    `SELECT a.id FROM applications a JOIN jobs j ON j.id = a.job_id WHERE a.id = $1 AND ${filter}`,
    params
  );
  if (application.rows.length === 0) {
    throw AppError.notFound("Application not found");
  }

  const fileName = input.file_name ?? file.originalname;

  const id = await withTransaction(async (client) => {
    const inserted = await client.query(
      `INSERT INTO cvs (application_id, file_name, file_path)
       VALUES ($1, $2, $3) RETURNING id`,
      [input.application_id, fileName, `/uploads/cvs/${file.filename}`]
    );
    // Keep applications.cv in sync with the latest uploaded CV
    await client.query("UPDATE applications SET cv = $1 WHERE id = $2", [
      fileName,
      input.application_id,
    ]);
    return inserted.rows[0].id as number;
  });

  return getCvById(user, id);
};

// Rename a CV and/or replace its file. Returns the old file path when the file was replaced.
export const updateCv = async (
  user: AuthUser,
  id: number,
  input: UpdateCvInput,
  file: Express.Multer.File | undefined
) => {
  const existing = await getCvById(user, id);

  if (!file && input.file_name === undefined) {
    throw AppError.badRequest("Provide a new file and/or a file_name to update");
  }

  const fileName = input.file_name ?? (file ? file.originalname : existing.file_name);
  const filePath = file ? `/uploads/cvs/${file.filename}` : existing.file_path;

  await withTransaction(async (client) => {
    await client.query(
      `UPDATE cvs
       SET file_name = $1, file_path = $2,
           uploaded_at = CASE WHEN $4::boolean THEN NOW() AT TIME ZONE 'UTC' ELSE uploaded_at END
       WHERE id = $3`,
      [fileName, filePath, id, Boolean(file)]
    );
    await client.query("UPDATE applications SET cv = $1 WHERE id = $2", [
      fileName,
      existing.application_id,
    ]);
  });

  return {
    cv: await getCvById(user, id),
    replacedPath: file ? (existing.file_path as string) : null,
  };
};

// Delete a CV row. Returns its file path so the controller can remove the file.
export const deleteCv = async (user: AuthUser, id: number): Promise<string> => {
  const existing = await getCvById(user, id);

  await pool.query("DELETE FROM cvs WHERE id = $1", [id]);

  return existing.file_path as string;
};
