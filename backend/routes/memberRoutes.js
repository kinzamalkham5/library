const express = require('express');
const {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
} = require('../controllers/memberController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/').get(getMembers).post(createMember);
router.route('/:id').get(getMemberById).put(updateMember).delete(deleteMember);

module.exports = router;
