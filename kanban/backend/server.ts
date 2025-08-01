import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth';
import boardRoutes from './routes/board';

dotenv.config();

const app = express();

// Enable CORS for the frontend client at localhost:3000
app.use(cors({
  origin: 'http://localhost:3000',           
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.options('*', cors()); // enable preflight across the board

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/board', boardRoutes);

// Connect to MongoDB and start server after successful connection
mongoose.connect(process.env.MONGO_URI!)
  .then(() => {
    console.log('MongoDB connected');
    //listen to port
    app.listen(process.env.PORT, () => {
      console.log(`Server running on port ${process.env.PORT}`);
    });
  })
  .catch((err) => console.error(err));
