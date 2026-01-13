const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();
app.use(cors());
app.use(express.json());

// Middleware logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
const teacherRoutes = require("./routes/teacherRoutes");
const positionRoutes = require("./routes/positionRoutes");

// Test route
app.get("/test", (req, res) => {
  console.log("TEST ROUTE CALLED");
  res.json({ message: "Server is working" });
});

// Debug MongoDB connection
app.get("/debug", async (req, res) => {
  try {
    const isConnected = mongoose.connection.readyState;
    const dbName = mongoose.connection.db.name;
    const collections = await mongoose.connection.db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    // Count documents in each collection
    const counts = {};
    for (const col of collectionNames) {
      const count = await mongoose.connection.db.collection(col).countDocuments();
      counts[col] = count;
    }
    
    res.json({
      connected: isConnected === 1,
      database: dbName,
      collections: collectionNames,
      documentCounts: counts,
      uri: process.env.MONGO_URI
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use("/api/teachers", teacherRoutes);
app.use("/api/teacher-positions", positionRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Atlas connected");
    app.listen(5000, () => console.log("🚀 Server running on port 5000"));
  })
  .catch(err => {
    console.error("❌ Database connection error:", err);
    process.exit(1);
  });