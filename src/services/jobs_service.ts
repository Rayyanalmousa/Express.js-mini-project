//database connection
import pool from "../config/database";

// Get all jobs with pagination, search, filtering, and sorting
export const getAllJobs = async (req: any) => {
  const {
    page = 1,  //
    limit = 10,
    search,
    company_id,
    category_id,
    location,
    job_type,
    status,
    sortBy = "id",
    order = "ASC",
  } = req.query;

  let query = "SELECT * FROM jobs WHERE 1=1";// Retrieves job records
  let countQuery = "SELECT COUNT(*) FROM jobs WHERE 1=1";// Counts how many jobs match our filters
  const values: any[] = [];// stores values passed safely into our SQL query

  // Search jobs by title or description
  if (search) {
    values.push(`%${search}%`);   //ILIIKE is case-insensitive
    query += ` AND (title ILIKE $${values.length} OR description ILIKE $${values.length})`;
    countQuery += ` AND (title ILIKE $${values.length} OR description ILIKE $${values.length})`;
  }

  // Filter jobs by company
  if (company_id) {
    values.push(company_id);
    query += ` AND company_id = $${values.length}`;
    countQuery += ` AND company_id = $${values.length}`;
  }

  // Filter jobs by category
  if (category_id) {
    values.push(category_id);
    query += ` AND category_id = $${values.length}`;
    countQuery += ` AND category_id = $${values.length}`;
  }

  // Filter jobs by location
  if (location) {
    values.push(`%${location}%`);
    query += ` AND location ILIKE $${values.length}`;
    countQuery += ` AND location ILIKE $${values.length}`;
  }

  // Filter jobs by job type
  if (job_type) {
    values.push(job_type);
    query += ` AND job_type = $${values.length}`;
    countQuery += ` AND job_type = $${values.length}`;
  }

  // Filter jobs by status
  if (status) {
    values.push(status);
    query += ` AND status = $${values.length}`;
    countQuery += ` AND status = $${values.length}`;
  }

  // Allow only safe columns for sorting
  const allowedColumns = ["id", "title", "salary"];
  const sortColumn = allowedColumns.includes(String(sortBy))
    ? sortBy
    : "id";

  // Allow only ASC or DESC
  const sortOrder = String(order).toUpperCase() === "DESC" ? "DESC" : "ASC";

  // Apply sorting
  query += ` ORDER BY ${sortColumn} ${sortOrder}`;

  // Calculate pagination
  const currentPage = Number(page);
  const pageLimit = Math.min(100, Number(limit));
  const offset = (currentPage - 1) * pageLimit;

  query += ` LIMIT $${values.length + 1} OFFSET $${values.length + 2}`;

  // Execute queries
  const jobs = await pool.query(query, [...values, pageLimit, offset]);//retrieve requested jobs
  const count = await pool.query(countQuery, values);

  return {
    jobs: jobs.rows,
    totalJobs: Number(count.rows[0].count),
    currentPage,
    totalPages: Math.ceil(Number(count.rows[0].count) / pageLimit),
  };
};

// Get one job by ID
export const getJobById = async (id: number) => {
  const result = await pool.query(
    "SELECT * FROM jobs WHERE id = $1",
    [id]
  );

  return result.rows[0];
};

// Create a new job
export const createJob = async (job: any) => {
  // Check if the company exists
  const company = await pool.query(
    "SELECT id FROM companies WHERE id = $1",
    [job.company_id]
  );

  if (company.rows.length === 0) {
    throw new Error("Company not found");
  }

  // Check if the category exists
  if (job.category_id) {
    const category = await pool.query(
      "SELECT id FROM categories WHERE id = $1",
      [job.category_id]
    );

    if (category.rows.length === 0) {
      throw new Error("Category not found");
    }
  }

  // Insert the new job
  const result = await pool.query(
    `INSERT INTO jobs
    (title, description, salary, location, job_type, status, company_id, category_id)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,//It tells PostgreSQL to return the newly inserted record, including its generated ID.
    [
      job.title,
      job.description,
      job.salary,
      job.location,
      job.job_type,
      job.status,
      job.company_id,
      job.category_id || null,
    ]
  );

  return result.rows[0];// Returns the created job to the controller.
};

// Update an existing job
export const updateJob = async (id: number, job: any) => {
  // Check if the job exists
  const existingJob = await getJobById(id);

  if (!existingJob) {
    return null;
  }

  // Check if the company exists
  const company = await pool.query(
    "SELECT id FROM companies WHERE id = $1",
    [job.company_id]
  );

  if (company.rows.length === 0) {
    throw new Error("Company not found");
  }

  // Check if the category exists when it is provided
  if (job.category_id !== undefined && job.category_id !== null) {
    const category = await pool.query(
      "SELECT id FROM categories WHERE id = $1",
      [job.category_id]
    );

    if (category.rows.length === 0) {
      throw new Error("Category not found");
    }
  }

  // Keep existing values when fields are not provided
  const description =
    job.description !== undefined ? job.description : existingJob.description;

  const salary =
    job.salary !== undefined ? job.salary : existingJob.salary;

  const location =
    job.location !== undefined ? job.location : existingJob.location;

  const job_type =
    job.job_type !== undefined ? job.job_type : existingJob.job_type;

  const status =
    job.status !== undefined ? job.status : existingJob.status;

  const category_id =
    job.category_id !== undefined ? job.category_id : existingJob.category_id;

  // Update the job
  const result = await pool.query(
    `UPDATE jobs
     SET title = $1, description = $2, salary = $3,
         location = $4, job_type = $5, status = $6,
         company_id = $7, category_id = $8
     WHERE id = $9
     RETURNING *`,
    [
      job.title,
      description,
      salary,
      location,
      job_type,
      status,
      job.company_id,
      category_id,
      id,
    ]
  );

  return result.rows[0];
};

// Delete a job
export const deleteJob = async (id: number) => {
  const result = await pool.query(
    "DELETE FROM jobs WHERE id = $1 RETURNING *",
    [id]
  );

  return result.rows[0];
};

