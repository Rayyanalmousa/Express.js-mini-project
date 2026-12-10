
import express from "express";
import authRoutes from "./routes/auth_routes";
import cookieParser from "cookie-parser";
import usersRoutes from "./routes/users_routes";
import employersRoutes from "./routes/employers_routes";
import jobsRoutes from "./routes/jobs_routes";
import companiesRoutes from "./routes/companies_routes";
import categoriesRoutes from "./routes/categories_routes";
import applicationRoutes from "./routes/application_routes";
import cvsRoutes from "./routes/cvs_routes";
import { errorHandler, notFoundHandler } from "./middleware/error_middleware";
const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/employers", employersRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/companies", companiesRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/cvs", cvsRoutes);

// First route
app.get("/", (req, res) => {
  res.send("Welcome to our Job Platform API!");
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

// Unknown routes and all errors (must stay after every route)
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
