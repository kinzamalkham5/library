const express = require('express');
const {
  issueBook,
  returnBook,
  payFine,
  getTransactions,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getTransactions);
router.post('/issue', issueBook);
router.put('/:id/return', returnBook);
router.put('/:id/pay-fine', payFine);

module.exports = router;
