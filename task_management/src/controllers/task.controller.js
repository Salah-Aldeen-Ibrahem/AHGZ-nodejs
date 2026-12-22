
const prisma = require('../config/prisma');

const isValidTaskId = (id) => Number.isSafeInteger(Number(id)) && Number(id) > 0;

const isValidOptionalText = (value, maxLength) =>
  value === null ||
  (typeof value === 'string' && (maxLength === undefined || value.length <= maxLength));

const createTask = async (req, res) => {
  try {
    const { title, description } = req.body || {};

    if (typeof title !== 'string' || title.trim() === '' || title.trim().length > 150) {
      return res.status(400).json({
        message: 'Title is required and must be 150 characters or fewer'
      });
    }

    if (description !== undefined && !isValidOptionalText(description)) {
      return res.status(400).json({ message: 'Description must be a string or null' });
    }

    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description
      }
    });

    return res.status(201).json({
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    console.error('Create task error:', error);
    return res.status(500).json({
      message: 'Internal server error'
    });
  }
};

const getTasks = async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({ orderBy: { createdAt: 'desc' } });
    return res.status(200).json({ data: tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const getTaskById = async (req, res) => {
  if (!isValidTaskId(req.params.id)) {
    return res.status(400).json({ message: 'Task ID must be a positive integer' });
  }

  try {
    const task = await prisma.task.findUnique({
      where: { id: Number(req.params.id) }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ data: task });
  } catch (error) {
    console.error('Get task error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const updateTask = async (req, res) => {
  if (!isValidTaskId(req.params.id)) {
    return res.status(400).json({ message: 'Task ID must be a positive integer' });
  }

  const body = req.body || {};
  const fields = ['title', 'description', 'status'];
  const updates = {};

  if (Object.keys(body).some((key) => !fields.includes(key))) {
    return res.status(400).json({ message: 'Request contains unsupported fields' });
  }

  if (Object.prototype.hasOwnProperty.call(body, 'title')) {
    if (typeof body.title !== 'string' || body.title.trim() === '' || body.title.trim().length > 150) {
      return res.status(400).json({
        message: 'Title must be non-empty and 150 characters or fewer'
      });
    }
    updates.title = body.title.trim();
  }

  if (Object.prototype.hasOwnProperty.call(body, 'description')) {
    if (!isValidOptionalText(body.description)) {
      return res.status(400).json({ message: 'Description must be a string or null' });
    }
    updates.description = body.description;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    if (
      typeof body.status !== 'string' ||
      body.status.trim() === '' ||
      body.status.trim().length > 20
    ) {
      return res.status(400).json({ message: 'Status must be non-empty and 20 characters or fewer' });
    }
    updates.status = body.status.trim();
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'Provide at least one task field to update' });
  }

  try {
    const task = await prisma.task.update({
      where: { id: Number(req.params.id) },
      data: updates
    });
    return res.status(200).json({ message: 'Task updated successfully', data: task });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Task not found' });
    }
    console.error('Update task error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

const deleteTask = async (req, res) => {
  if (!isValidTaskId(req.params.id)) {
    return res.status(400).json({ message: 'Task ID must be a positive integer' });
  }

  try {
    await prisma.task.delete({
      where: { id: Number(req.params.id) }
    });
    return res.status(204).end();
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Task not found' });
    }
    console.error('Delete task error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };
