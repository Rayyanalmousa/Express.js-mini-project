export interface Pagination {
  total: number; // total number of matching records
  page: number; // current page
  limit: number; // records per page
  totalPages: number; // total number of pages
}

export const buildPagination = (
  total: number,
  page: number,
  limit: number
): Pagination => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
});
