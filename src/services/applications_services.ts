import pool, { withTransaction } from "../config/database";
import { AppError } from "../utils/app_error";
import { AuthUser, accessFilter } from "../utils/access_scope";
import { buildPagination } from "../utils/pagination";
import {
  CreateApplicationInput,
  ListApplicationsQuery,
  UpdateApplicationInput,
} from "../validators/applications_validator";

const SELECT_APPLICATION = `
  SELECT a.id, a.user_id, a.job_id, a.cv, a.date, a.status,
         j.title AS job_title, u.name AS applicant_name
  FROM applications a
  JOIN jobs j  ON j.id = a.job_id
  JOIN users u ON u.id = a.user_id`;

// Whitelist: the sort column is never taken directly from the client
const SORT_COLUMNS = { date: "a.date", status: "a.status", id: "a.id" } as const;

// Get all applications the caller may see (paginated)
export const getAllApplications = async (user: AuthUser, query: ListApplicationsQuery) => {
  const params: unknown[] = [];
  const conditions: string[] = [accessFilter(user, params)];

  if (query.status) {
    params.push(query.status);
    conditions.push(`a.status = $${params.length}`);
  }
  if (query.job_id) {
    params.push(query.job_id);
    conditions.push(`a.job_id = $${params.length}`);
  }
  const where = conditions.join(" AND ");

  const count = await pool.query(
    `SELECT COUNT(*) FROM applications a JOIN jobs j ON j.id = a.job_id WHERE ${where}`,
    params
  );
  const total = Number(count.rows[0].count);

  const offset = (query.page - 1) * query.limit;
  const result = await pool.query(
    `${SELECT_APPLICATION}
     WHERE ${where}
     ORDER BY ${SORT_COLUMNS[query.sortBy]} ${query.order === "asc" ? "ASC" : "DESC"}, a.id DESC
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, query.limit, offset]
  );

  return {
    data: result.rows,
    pagination: buildPagination(total, query.page, query.limit),
  };
};

// Get one application (404 also when it exists but belongs to someone else)
export const getApplicationById = async (user: AuthUser, id: number) => {
  const params: unknown[] = [id];
  const filter = accessFilter(user, params);

  const result = await pool.query(
    `${SELECT_APPLICATION} WHERE a.id = $1 AND ${filter}`,
    params
  );

  if (result.rows.length === 0) {
    throw AppError.notFound("Application not found");
  }

  return result.rows[0];
};

// Apply to a job
export const createApplication = async (user: AuthUser, input: CreateApplicationInput) => {
  const job = await pool.query("SELECT status FROM jobs WHERE id = $1", [input.job_id]);

  if (job.rows.length === 0) {
    throw AppError.notFound("Job not found");
  }
  if (job.rows[0].status !== "Active") {
    throw AppError.conflict("This job is not accepting applications");
  }

  const existing = await pool.query(
    "SELECT 1 FROM applications WHERE user_id = $1 AND job_id = $2",
    [user.id, input.job_id]
  );
  if (existing.rows.length > 0) {
    throw AppError.conflict("You have already applied to this job");
  }

  const inserted = await pool.query(
    `INSERT INTO applications (user_id, job_id, cv, date, status)
     VALUES ($1, $2, $3, NOW() AT TIME ZONE 'UTC', 'Pending')
     RETURNING id`,
    [user.id, input.job_id, input.cv ?? null]
  );

  return getApplicationById(user, inserted.rows[0].id);
};

// Update an application: users change the cv (while Pending), employers change the status
export const updateApplication = async (
  user: AuthUser,
  id: number,
  input: UpdateApplicationInput
) => {
  const existing = await getApplicationById(user, id);

  if (input.status !== undefined && user.role !== "employer") {
    throw AppError.forbidden("Only the employer can change the application status");
  }
  if (input.cv !== undefined) {
    if (user.role === "employer") {
      throw AppError.forbidden("Employers cannot change the applicant's CV");
    }
    if (existing.status !== "Pending") {
      throw AppError.conflict("The CV can only be changed while the application is Pending");
    }
  }

  const sets: string[] = [];
  const params: unknown[] = [];

  if (input.cv !== undefined) {
    params.push(input.cv);
    sets.push(`cv = $${params.length}`);
  }
  if (input.status !== undefined) {
    params.push(input.status);
    sets.push(`status = $${params.length}`);
  }

  params.push(id);
  await pool.query(
    `UPDATE applications SET ${sets.join(", ")} WHERE id = $${params.length}`,
    params
  );

  return getApplicationById(user, id);
};

// Delete an application together with its CV rows (one transaction).
// Returns the CV file paths so the controller can remove the files from disk.
export const deleteApplication = async (user: AuthUser, id: number): Promise<string[]> => {
  await getApplicationById(user, id); // existence + ownership check

  return withTransaction(async (client) => {
    const cvs = await client.query(
      "DELETE FROM cvs WHERE application_id = $1 RETURNING file_path",
      [id]
    );
    await client.query("DELETE FROM applications WHERE id = $1", [id]);

    return cvs.rows.map((row) => row.file_path as string);
  });
};
