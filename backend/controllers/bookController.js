const asyncHandler = require('express-async-handler');
const Book = require('../models/Book');


// @route   GET /api/books
// @access  Private
const getBooks = asyncHandler(async (req, res) => {
  const { search, genre, status, page = 1, limit = 12 } = req.query;

  const query = {};

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { author: { $regex: search, $options: 'i' } },
      { isbn: { $regex: search, $options: 'i' } },
    ];
  }

  if (genre) query.genre = genre;

  if (status === 'available') query.availableCopies = { $gt: 0 };
  if (status === 'unavailable') query.availableCopies = { $lte: 0 };

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.max(parseInt(limit, 10) || 12, 1);

  const total = await Book.countDocuments(query);
  const books = await Book.find(query)
    .sort({ createdAt: -1 })
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum);

  res.json({
    books,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
  });
});


const getBookById = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }
  res.json(book);
});


const createBook = asyncHandler(async (req, res) => {
  const {
    title,
    author,
    isbn,
    genre,
    publisher,
    publishedYear,
    language,
    edition,
    shelfLocation,
    coverImage,
    description,
    totalCopies,
    price,
  } = req.body;

  if (!title || !author || !isbn) {
    res.status(400);
    throw new Error('Title, author and ISBN are required');
  }

  const copies = Number(totalCopies) > 0 ? Number(totalCopies) : 1;

  const book = await Book.create({
    title,
    author,
    isbn,
    genre,
    publisher,
    publishedYear,
    language,
    edition,
    shelfLocation,
    coverImage,
    description,
    totalCopies: copies,
    availableCopies: copies,
    price,
  });

  res.status(201).json(book);
});


const updateBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  const issuedCopies = book.totalCopies - book.availableCopies;
  const updates = { ...req.body };

  
  if (updates.totalCopies !== undefined) {
    const newTotal = Number(updates.totalCopies);
    if (newTotal < issuedCopies) {
      res.status(400);
      throw new Error(
        `Cannot set total copies below ${issuedCopies} — that many are currently issued`
      );
    }
    updates.availableCopies = newTotal - issuedCopies;
  }

  Object.assign(book, updates);
  await book.save();

  res.json(book);
});


const deleteBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }

  if (book.availableCopies < book.totalCopies) {
    res.status(400);
    throw new Error('Cannot delete a book that currently has copies issued to members');
  }

  await book.deleteOne();
  res.json({ message: 'Book removed from catalog' });
});


const getGenres = asyncHandler(async (req, res) => {
  const genres = await Book.distinct('genre');
  res.json(genres.filter(Boolean).sort());
});

module.exports = {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getGenres,
};
