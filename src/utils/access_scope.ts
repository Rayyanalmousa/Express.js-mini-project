import { AuthRequest } from "../middleware/auth_middleware";

export type AuthUser = NonNullable<AuthRequest["user"]>;

// Builds the SQL condition that limits applications to what the caller may see:
//   employer -> applications for jobs of companies they own
//   user     -> their own applications
// It pushes its value into `params` and returns a fragment that uses the matching $n.
// The query must use the aliases: applications = a, jobs = j.
export const accessFilter = (user: AuthUser, params: unknown[]): string => {
  params.push(user.id);
  const placeholder = `$${params.length}`;

  if (user.role === "employer") {
    return `j.company_id IN (SELECT id FROM companies WHERE employer_id = ${placeholder})`;
  }

  return `a.user_id = ${placeholder}`;
};
