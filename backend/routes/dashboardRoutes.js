const express = require('express');
const router = express.Router();


router.get('/stats', (req, res) => {
  console.log('📊 Dashboard stats - MOCK DATA (no auth)');
  res.json({
    totalBooks: 45,
    totalMembers: 12,
    issuedCount: 8,
    overdueCount: 3,
    totalCopies: 60,
    availableCopies: 52,
    returnedThisMonth: 15,
    unpaidFines: 45.50,
    recentTransactions: [],
    genreBreakdown: [
      { genre: 'Technology', count: 12 },
      { genre: 'Fiction', count: 15 },
      { genre: 'History', count: 8 },
      { genre: 'Self-Help', count: 6 },
      { genre: 'Science', count: 4 }
    ]
  });
});

module.exports = router;