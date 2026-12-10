const router = require('express').Router();
const User = require('../models/User');
const { verifyToken, authorize } = require('../middleware/auth');

// RBAC demo: only admins can list users
router.get('/users', verifyToken, authorize('admin'), async (req, res, next) => {
  try {
    res.json(await User.find().select('-password'));
  } catch (err) { next(err); }
});

module.exports = router;
