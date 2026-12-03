import "dotenv/config";
import { server } from "./server.js";
import { connectDb } from "./database/db.js";

connectDb()
  .then(() => {
    server.on("error", (err) => {
      console.error("Server error:", err);
    });

    const PORT = process.env.PORT || 8080;

    server.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Error starting server:", error);
    process.exit(1);
  });

