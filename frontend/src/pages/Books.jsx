import { useEffect, useState, useCallback } from 'react';
import { Search, Plus, Pencil, Trash2, BookOpen } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';

const emptyForm = {
  title: '',
  author: '',
  isbn: '',
  genre: '',
  publisher: '',
  publishedYear: '',
  shelfLocation: '',
  coverImage: '',
  description: '',
  totalCopies: 1,
  price: '',
};

export default function Books() {
  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/books', { params: { search, page, limit: 12 } });
      setBooks(data.books);
      setTotal(data.total);
      setPages(data.pages);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (book) => {
    setEditing(book);
    setForm({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      genre: book.genre || '',
      publisher: book.publisher || '',
      publishedYear: book.publishedYear || '',
      shelfLocation: book.shelfLocation || '',
      coverImage: book.coverImage || '',
      description: book.description || '',
      totalCopies: book.totalCopies,
      price: book.price || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        ...form,
        publishedYear: form.publishedYear ? Number(form.publishedYear) : undefined,
        totalCopies: Number(form.totalCopies),
        price: form.price ? Number(form.price) : 0,
      };
      if (editing) {
        await api.put(`/books/${editing._id}`, payload);
      } else {
        await api.post('/books', payload);
      }
      setModalOpen(false);
      fetchBooks();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save this book');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book) => {
    if (!window.confirm(`Remove "${book.title}" from the catalog?`)) return;
    try {
      await api.delete(`/books/${book._id}`);
      fetchBooks();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete this book');
    }
  };

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Book Catalog</h1>
          <p className="sub">Every title in the collection, with copies and shelf location.</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add book
        </button>
      </div>

      <div className="content">
        <div className="toolbar">
          <div className="search-box">
            <Search />
            <input
              placeholder="Search by title, author, or ISBN…"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>
        </div>

        <div className="section-head">
          <h2>All titles</h2>
          <span className="count">{total} total</span>
        </div>

        {loading ? (
          <div className="loading-row">Loading catalog…</div>
        ) : books.length === 0 ? (
          <div className="card empty-state">
            <h3>No books found</h3>
            <p>Try a different search, or add a new title to the catalog.</p>
          </div>
        ) : (
          <>
            <div className="book-grid">
              {books.map((book) => (
                <div className="book-card" key={book._id}>
                  <div className="book-cover">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={book.title} />
                    ) : (
                      <>
                        <BookOpen size={22} style={{ marginBottom: 6 }} />
                        {book.genre || 'General'}
                      </>
                    )}
                  </div>
                  <div className="title">{book.title}</div>
                  <div className="author">{book.author}</div>
                  <div className="isbn mono">ISBN {book.isbn}</div>
                  <div className="meta-row">
                    <span
                      className={`badge ${
                        book.availableCopies > 0 ? 'badge-green' : 'badge-grey'
                      }`}
                    >
                      {book.availableCopies}/{book.totalCopies} available
                    </span>
                    <div className="row-actions">
                      <button className="icon-btn" onClick={() => openEdit(book)} aria-label="Edit">
                        <Pencil />
                      </button>
                      <button
                        className="icon-btn danger"
                        onClick={() => handleDelete(book)}
                        aria-label="Delete"
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {pages > 1 && (
              <div className="pagination">
                <button
                  className="btn btn-ghost btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <span>
                  Page {page} of {pages}
                </span>
                <button
                  className="btn btn-ghost btn-sm"
                  disabled={page >= pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit book' : 'Add a new book'} onClose={() => setModalOpen(false)}>
          {formError && <div className="form-error">{formError}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field full">
                <label>Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Author</label>
                <input
                  required
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                />
              </div>
              <div className="field">
                <label>ISBN</label>
                <input
                  required
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Genre</label>
                <input
                  value={form.genre}
                  onChange={(e) => setForm({ ...form, genre: e.target.value })}
                  placeholder="Fiction, Technology…"
                />
              </div>
              <div className="field">
                <label>Publisher</label>
                <input
                  value={form.publisher}
                  onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Published year</label>
                <input
                  type="number"
                  value={form.publishedYear}
                  onChange={(e) => setForm({ ...form, publishedYear: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Shelf location</label>
                <input
                  value={form.shelfLocation}
                  onChange={(e) => setForm({ ...form, shelfLocation: e.target.value })}
                  placeholder="e.g. B-04"
                />
              </div>
              <div className="field">
                <label>Total copies</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.totalCopies}
                  onChange={(e) => setForm({ ...form, totalCopies: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Cover image URL</label>
                <input
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  placeholder="https://…"
                />
              </div>
              <div className="field full">
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Add book'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
