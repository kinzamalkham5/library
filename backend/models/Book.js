const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    author: { type: String, required: [true, 'Author is required'], trim: true },
    isbn: {
      type: String,
      required: [true, 'ISBN is required'],
      unique: true,
      trim: true,
    },
    genre: { type: String, trim: true, default: 'General' },
    publisher: { type: String, trim: true },
    publishedYear: { type: Number },
    language: { type: String, trim: true, default: 'English' },
    edition: { type: String, trim: true },
    shelfLocation: { type: String, trim: true, default: 'Unassigned' },
    coverImage: { type: String, trim: true },
    description: { type: String, trim: true },
    totalCopies: { type: Number, required: true, min: 0, default: 1 },
    availableCopies: { type: Number, required: true, min: 0, default: 1 },
    price: { type: Number, default: 0 },
  },
  { timestamps: true }
);

bookSchema.virtual('status').get(function () {
  if (this.availableCopies <= 0) return 'Unavailable';
  if (this.availableCopies < this.totalCopies) return 'Partially Issued';
  return 'Available';
});

bookSchema.set('toJSON', { virtuals: true });
bookSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Book', bookSchema);
