import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import promptRoutes from './routes/promptRoutes.js';
import authRoutes from './routes/authRoutes.js';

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
