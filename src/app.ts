
import express from "express";

const app = express();

// Middleware
app.use(express.json());

// First route
app.get("/", (req, res) => {
  res.send("Welcome to our Job Platform API!");
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

export default app;
