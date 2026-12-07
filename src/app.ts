
import express from "express";
import companiesRoutes from "./routes/companies_routes";
import categoriesRoutes from "./routes/categories_routes";
import jobsRoutes from "./routes/jobs_routes";
const app = express();

// Middleware
app.use(express.json());
// Companies routes
app.use("/api/companies", companiesRoutes);
// Categories routes
app.use("/api/categories", categoriesRoutes);
// jobs routes
app.use("/api/jobs", jobsRoutes);
// First route
app.get("/", (req, res) => {
  res.send("Welcome to our Job Platform API!");
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

export default app;
