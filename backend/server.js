const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const farmersRouter = require("./routes/farmers");
const cropsRouter = require("./routes/crops");
const buyersRouter = require("./routes/buyers");
const logisticsRouter = require("./routes/logistics");
const warehousesRouter = require("./routes/warehouses");
const transactionsRouter = require("./routes/transactions");
const dashboardRouter = require("./routes/dashboard");
const pricesRouter = require("./routes/prices");
const locationsRouter = require("./routes/locations");
const authRouter = require("./routes/auth");
const errorHandler = require("./middleware/errorHandler");

if (!process.env.JWT_SECRET) {
  // Do not log the secret itself, only that it is missing
  // eslint-disable-next-line no-console
  console.error("JWT_SECRET is not set. Please configure it in the backend .env file.");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Agri Supply Chain API is running"));

// Auth routes
app.use("/api/auth", authRouter);

// Mount routers under /api
app.use("/api/farmers", farmersRouter);
app.use("/api/crops", cropsRouter);
app.use("/api/buyers", buyersRouter);
app.use("/api/logistics", logisticsRouter);
app.use("/api/warehouses", warehousesRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/prices", pricesRouter);
app.use("/api/locations", locationsRouter);

// Central error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});