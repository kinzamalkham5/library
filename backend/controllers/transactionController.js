const asyncHandler = require('express-async-handler');
const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const Member = require('../models/Member');

const FINE_PER_DAY = Number(process.env.FINE_PER_DAY) || 1;
const LOAN_PERIOD_DAYS = Number(process.env.LOAN_PERIOD_DAYS) || 14;

const msPerDay = 1000 * 60 * 60 * 24;


const syncOverdueStatuses = async () => {
  await Transaction.updateMany(
    { status: 'Issued', dueDate: { $lt: new Date() } },
    { $set: { status: 'Overdue' } }
  );
};


const issueBook = asyncHandler(async (req, res) => {
  const { bookId, memberId, dueDate } = req.body;

  if (!bookId || !memberId) {
    res.status(400);
    throw new Error('bookId and memberId are required');
  }

  const book = await Book.findById(bookId);
  if (!book) {
    res.status(404);
    throw new Error('Book not found');
  }
  if (book.availableCopies <= 0) {
    res.status(400);
    throw new Error('No available copies of this book to issue');
  }

  const member = await Member.findById(memberId);
  if (!member) {
    res.status(404);
    throw new Error('Member not found');
  }
  if (member.status !== 'Active') {
    res.status(400);
    throw new Error(`Member is ${member.status.toLowerCase()} and cannot borrow books`);
  }

  const activeLoans = await Transaction.countDocuments({
    member: member._id,
    status: { $in: ['Issued', 'Overdue'] },
  });
  if (activeLoans >= member.maxBooksAllowed) {
    res.status(400);
    throw new Error(
      `Member has reached their limit of ${member.maxBooksAllowed} borrowed books`
    );
  }

  const alreadyHasThisBook = await Transaction.findOne({
    book: book._id,
    member: member._id,
    status: { $in: ['Issued', 'Overdue'] },
  });
  if (alreadyHasThisBook) {
    res.status(400);
    throw new Error('This member already has an active copy of this book issued');
  }

  const issueDate = new Date();
  const computedDueDate = dueDate
    ? new Date(dueDate)
    : new Date(issueDate.getTime() + LOAN_PERIOD_DAYS * msPerDay);

  const transaction = await Transaction.create({
    book: book._id,
    member: member._id,
    issueDate,
    dueDate: computedDueDate,
    status: 'Issued',
    issuedBy: req.user?._id,
  });

  book.availableCopies -= 1;
  await book.save();

  const populated = await transaction.populate([
    { path: 'book', select: 'title author isbn coverImage' },
    { path: 'member', select: 'name membershipId email' },
  ]);

  res.status(201).json(populated);
});


const returnBook = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id);
  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }
  if (transaction.status === 'Returned') {
    res.status(400);
    throw new Error('This book has already been returned');
  }

  const returnDate = new Date();
  let fineAmount = 0;
  if (returnDate > transaction.dueDate) {
    const lateDays = Math.ceil((returnDate - transaction.dueDate) / msPerDay);
    fineAmount = lateDays * FINE_PER_DAY;
  }

  transaction.returnDate = returnDate;
  transaction.status = 'Returned';
  transaction.fineAmount = fineAmount;
  await transaction.save();

  const book = await Book.findById(transaction.book);
  if (book) {
    book.availableCopies = Math.min(book.availableCopies + 1, book.totalCopies);
    await book.save();
  }

  const populated = await transaction.populate([
    { path: 'book', select: 'title author isbn coverImage' },
    { path: 'member', select: 'name membershipId email' },
  ]);

  res.json(populated);
});


const payFine = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id);
  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }
  transaction.finePaid = true;
  await transaction.save();
  res.json(transaction);
});


const getTransactions = asyncHandler(async (req, res) => {
  await syncOverdueStatuses();

  const { status, search, page = 1, limit = 15 } = req.query;
  const query = {};
  if (status) query.status = status;

  let memberIds = [];
  if (search) {
    const members = await Member.find({
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { membershipId: { $regex: search, $options: 'i' } },
      ],
    }).select('_id');
    memberIds = members.map((m) => m._id);

    const books = await Book.find({
      $or: [
        { title: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } },
      ],
    }).select('_id');
    const bookIds = books.map((b) => b._id);

    query.$or = [{ member: { $in: memberIds } }, { book: { $in: bookIds } }];
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.max(parseInt(limit, 10) || 15, 1);

  const total = await Transaction.countDocuments(query);
  const transactions = await Transaction.find(query)
    .populate('book', 'title author isbn coverImage')
    .populate('member', 'name membershipId email')
    .sort({ createdAt: -1 })
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum);

  res.json({
    transactions,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
  });
});

module.exports = {
  issueBook,
  returnBook,
  payFine,
  getTransactions,
  syncOverdueStatuses,
};
