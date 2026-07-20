const express = require('express');
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getGenres,
} = require('../controllers/bookController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/genres', getGenres);
router.route('/').get(getBooks).post(createBook);
router.route('/:id').get(getBookById).put(updateBook).delete(deleteBook);

module.exports = router;
