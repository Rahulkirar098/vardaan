const express = require("express");
const cors = require("cors");

const { connectDB } = require("./config/db");
const { errorMiddleware } = require("./middleware/error.middleware");
const apiRouter = require("./routes");

const app = express();

app.use(express.json());
app.use(cors());

app.use(async (req, res, next) => {
    if (req.path === "/") {
        return next();
    }
    try {
        await connectDB();
        return next();
    } catch (dbErr) {
        console.error("Database Connection Error:", dbErr.message);
        return res.status(500).json({
            success: false,
            message: "Database connection failure: " + dbErr.message,
        });
    }
});

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Vardaan API!",
        name: "Vardaan",
        description: "Hospital Workforce Management Platform",
        version: "1.0.0",
        runtimeMarker: "VARDAAN-V1",
    });
});

app.use("/api/v1", apiRouter);
app.use(errorMiddleware);

module.exports = app;
