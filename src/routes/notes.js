const router = require('express').Router();
const mongoose = require('mongoose');
const Note = require('../models/Note');
const { verifyToken } = require('../middleware/auth');
const appEvents = require('../events/appEvents');

router.use(verifyToken); // every notes route is protected

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ message: 'Invalid note id' });

// Users can only touch their own notes; admins can touch any
const scope = (req, extra = {}) => (req.user.role === 'admin' ? extra : { ...extra, owner: req.user.id });

// GET /api/notes
router.get('/', async (req, res, next) => {
  try {
    res.json(await Note.find(scope(req)).sort({ createdAt: 1 }));
  } catch (err) { next(err); }
});

// GET /api/notes/:id
router.get('/:id', validId, async (req, res, next) => {
  try {
    const note = await Note.findOne(scope(req, { _id: req.params.id }));
    if (!note) return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (err) { next(err); }
});

// POST /api/notes
router.post('/', async (req, res, next) => {
  try {
    const { title, content } = req.body;
    if (!title) return res.status(400).json({ message: 'title is required' });
    const note = await Note.create({ title, content, owner: req.user.id });
    appEvents.emit('note:created', note);
    res.status(201).json(note);
  } catch (err) { next(err); }
});

// PUT /api/notes/:id
router.put('/:id', validId, async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;

    const note = await Note.findOneAndUpdate(scope(req, { _id: req.params.id }), updates, {
      new: true,
      runValidators: true,
    });
    if (!note) return res.status(404).json({ message: 'Note not found' });
    appEvents.emit('note:updated', note);
    res.json(note);
  } catch (err) { next(err); }
});

// DELETE /api/notes/:id
router.delete('/:id', validId, async (req, res, next) => {
  try {
    const note = await Note.findOneAndDelete(scope(req, { _id: req.params.id }));
    if (!note) return res.status(404).json({ message: 'Note not found' });
    appEvents.emit('note:deleted', note._id);
    res.json({ message: 'Note deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
