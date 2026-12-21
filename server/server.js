import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import connectDB from './src/config/db.js';
import userRoute from './src/routes/user.route.js';

const app = express();
const port = process.env.PORT || 8000;
const corsOptions = {
  origin: 'http://localhost:8000',
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

// middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

connectDB(); // Connect to the database

app.get('/', (req, res) => {
  res.send('Hello World!');
});

// api endpoint
app.use('/api/users', userRoute);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
