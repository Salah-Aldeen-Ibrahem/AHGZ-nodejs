
const express = require('express');
const prisma = require('./config/prisma');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Home route
app.get('/', (req, res) => {
  res.send('Task Management API is running!');
});

// Database connection test
app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      status: 'success',
      message: 'Server and database are working!'
    });
  } catch (error) {
    console.error('Database connection failed:', error);

    res.status(500).json({
      status: 'error',
      message: 'Database connection failed'
    });
  }
});
const taskRoutes = require('./routes/task.routes');

app.use('/api/tasks', taskRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
