const asyncHandler = require('express-async-handler');
const Book = require('../models/Book');
const Member = require('../models/Member');
const Transaction = require('../models/Transaction');
const { syncOverdueStatuses } = require('./transactionController');


const getStats = asyncHandler(async (req, res) => {
  await syncOverdueStatuses();

  const [
    totalBooks,
    totalCopiesAgg,
    totalMembers,
    activeMembers,
    issuedCount,
    overdueCount,
    returnedThisMonth,
    genreBreakdown,
    recentTransactions,
  ] = await Promise.all([
    Book.countDocuments(),
    Book.aggregate([
      { $group: { _id: null, total: { $sum: '$totalCopies' }, available: { $sum: '$availableCopies' } } },
    ]),
    Member.countDocuments(),
    Member.countDocuments({ status: 'Active' }),
    Transaction.countDocuments({ status: 'Issued' }),
    Transaction.countDocuments({ status: 'Overdue' }),
    Transaction.countDocuments({
      status: 'Returned',
      returnDate: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
    }),
    Book.aggregate([{ $group: { _id: '$genre', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 6 }]),
    Transaction.find()
      .populate('book', 'title author coverImage')
      .populate('member', 'name membershipId')
      .sort({ createdAt: -1 })
      .limit(8),
  ]);

  const copies = totalCopiesAgg[0] || { total: 0, available: 0 };
  const unpaidFinesAgg = await Transaction.aggregate([
    { $match: { fineAmount: { $gt: 0 }, finePaid: false } },
    { $group: { _id: null, total: { $sum: '$fineAmount' } } },
  ]);

  res.json({
    totalBooks,
    totalCopies: copies.total,
    availableCopies: copies.available,
    totalMembers,
    activeMembers,
    issuedCount,
    overdueCount,
    returnedThisMonth,
    unpaidFines: unpaidFinesAgg[0]?.total || 0,
    genreBreakdown: genreBreakdown.map((g) => ({ genre: g._id || 'Uncategorized', count: g.count })),
    recentTransactions,
  });
});

module.exports = { getStats };
