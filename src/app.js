import express from "express";
import cors from "cors";
const app = express();

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      const allowedOrigins = process.env.CORS_ORIGIN
        ? process.env.CORS_ORIGIN?.split(",").map((o) => {
            return o?.trim()?.replace(/\/+$/, "");
          })
        : [];

      if (allowedOrigins?.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

import userRouter from "./routes/user.route.js";
import passwordRouter from "./routes/password.route.js";
import questionRouter from "./routes/question.route.js";
import { requestHandeller } from "./util/requestHandeller.js";
import { ApiError } from "./util/ApiError.js";

app.use("/api/v1/user", userRouter);
app.use("/api/v1/password", passwordRouter);

app.use("/api/v1/question", questionRouter);
app.use("/health", (req, res) => {
  res.status(200).json({ status: "Service is up and running!" });
});

app.use(
  requestHandeller(async (req, res, next) => {
    throw new ApiError(404, "Route not found");
  })
);

app.use(async (err, req, res, next) => {
  if (err) {
    return res.status(500).json({
      errorCode: 500,
      message: "Internal Server error",
    });
  }
});
export { app };
