import express from "express";
import cors from "cors";
const app = express();
const PORT = 4000;
app.use(cors());
app.use(express.json());
app.get("/", (_req, res) => {
    res.send("API is running");
});
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map