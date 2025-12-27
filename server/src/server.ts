import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import connectDB from './config/db.config.js';
import userRoutes from './routes/user.route.js';
import chatRoutes from './routes/chat.route.js';

dotenv.config({
  path:'./.env'
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Routes
app.get('/test', (req, res) => {
  res.send('server is running...');
});

app.use('/api/user', userRoutes);
app.use('/api/chat',chatRoutes);

const PORT=process.env.PORT;

app.listen(PORT, async() => {
  connectDB();
  console.log(`Server running on port ${PORT}`);
});