import express from "express";
import chatRoutes from "./routes/chatRoutes.js";

const app = express();

app.use(express.json());
app.use(express.static("public"));
app.use("/", chatRoutes);

export default app;