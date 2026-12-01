const express = require("express");
const userRoute = require("./routes/userRoute.js");
const mongoose = require("mongoose");
const cookies = require("cookie-parser");
const taskRoute = require("./routes/taskRoute.js");
const cors = require("cors")
require("dotenv").config();

try {
  const app = express();
  const port = process.env.PORT;
  mongoose
    .connect(process.env.MONGODB_URL)
    .then(() => console.log("MongoDB connected successfully"))
    .catch((error) => console.log("MongoDB connection failed:", error));

  app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
  }));
  app.use(express.json());
  app.use(cookies());
  app.use("/user", userRoute);
  app.use("/tasks", taskRoute);

  app.listen(port, () => {
    console.log(`Server is connected to port: ${port}`);
  });
} catch (error) {
    console.log("Execution error: ", error)
}
