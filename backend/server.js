const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const promptRoutes = require('./routes/promptRoutes');
const authRoutes = require('./routes/authRoutes');

dotenv.config();

console.log(process.env.GROQ_API_KEY)
console.log(process.env.GEMINI_API_KEY)
// connect database
connectDB();

const app = express();

// middleware
app.use(cors({
  origin: "http://localhost:3000", 
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
app.use(express.json());

// routes
app.use('/api/auth', authRoutes);
app.use('/api/prompt', promptRoutes);

// test route (for debugging)
app.get("/", (req, res) => {
  res.send("API running...");
});

const PORT = process.env.PORT || 5005;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
