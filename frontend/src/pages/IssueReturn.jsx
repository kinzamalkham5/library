import { useEffect, useState, useCallback } from 'react';
import { Search, ArrowLeftRight, RotateCcw } from 'lucide-react';
import api from '../api/axios';

export default function IssueReturn() {
  const [tab, setTab] = useState('issue');

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Issue / Return</h1>
          <p className="sub">Hand a book to a member, or check one back in.</p>
        </div>
      </div>

      <div className="content">
        <div className="tabs">
          <button className={`tab${tab === 'issue' ? ' active' : ''}`} onClick={() => setTab('issue')}>
            Issue a book
          </button>
          <button className={`tab${tab === 'return' ? ' active' : ''}`} onClick={() => setTab('return')}>
            Return a book
          </button>
        </div>

        {tab === 'issue' ? <IssuePanel /> : <ReturnPanel />}
      </div>
    </>
  );
}

function IssuePanel() {
  const [bookQuery, setBookQuery] = useState('');
  const [memberQuery, setMemberQuery] = useState('');
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const searchBooks = useCallback(async (q) => {
    const { data } = await api.get('/books', { params: { search: q, status: 'available', limit: 8 } });
    setBooks(data.books);
  }, []);

  const searchMembers = useCallback(async (q) => {
    const { data } = await api.get('/members', { params: { search: q, status: 'Active', limit: 8 } });
    setMembers(data.members);
  }, []);

  useEffect(() => {
    searchBooks(bookQuery);
  }, [bookQuery, searchBooks]);

  useEffect(() => {
    searchMembers(memberQuery);
  }, [memberQuery, searchMembers]);

  const handleIssue = async () => {
    setError('');
    setSuccess('');
    if (!selectedBook || !selectedMember) {
      setError('Select both a book and a member before issuing.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/transactions/issue', {
        bookId: selectedBook._id,
        memberId: selectedMember._id,
      });
      setSuccess(
        `"${data.book.title}" issued to ${data.member.name}. Due back ${new Date(
          data.dueDate
        ).toLocaleDateString()}.`
      );
      setSelectedBook(null);
      setSelectedMember(null);
      searchBooks(bookQuery);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not issue this book');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="issue-layout">
      <div>
        <div className="card" style={{ padding: 20, marginBottom: 16 }}>
          <div className="section-head" style={{ marginBottom: 12 }}>
            <h2>1. Choose a book</h2>
          </div>
          <div className="search-box" style={{ marginBottom: 12 }}>
            <Search />
            <input
              placeholder="Search available books…"
              value={bookQuery}
              onChange={(e) => setBookQuery(e.target.value)}
            />
          </div>
          <div className="picker-list">
            {books.length === 0 && <div className="loading-row">No available copies found.</div>}
            {books.map((b) => (
              <div
                key={b._id}
                className={`pick-row${selectedBook?._id === b._id ? ' selected' : ''}`}
                onClick={() => setSelectedBook(b)}
              >
                <div>
                  <div className="name">{b.title}</div>
                  <div className="sub">
                    {b.author} · <span className="mono">{b.isbn}</span>
                  </div>
                </div>
                <span className="badge badge-green">{b.availableCopies} left</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div className="section-head" style={{ marginBottom: 12 }}>
            <h2>2. Choose a member</h2>
          </div>
          <div className="search-box" style={{ marginBottom: 12 }}>
            <Search />
            <input
              placeholder="Search active members…"
              value={memberQuery}
              onChange={(e) => setMemberQuery(e.target.value)}
            />
          </div>
          <div className="picker-list">
            {members.length === 0 && <div className="loading-row">No active members found.</div>}
            {members.map((m) => (
              <div
                key={m._id}
                className={`pick-row${selectedMember?._id === m._id ? ' selected' : ''}`}
                onClick={() => setSelectedMember(m)}
              >
                <div>
                  <div className="name">{m.name}</div>
                  <div className="sub mono">{m.membershipId}</div>
                </div>
                <span className="badge badge-brass">{m.membershipType}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card summary-panel">
        <h2 style={{ marginBottom: 16 }}>Issue summary</h2>
        {error && <div className="form-error">{error}</div>}
        {success && (
          <div
            className="form-error"
            style={{ background: 'rgba(62,107,82,0.12)', color: '#3E6B52', borderColor: 'rgba(62,107,82,0.3)' }}
          >
            {success}
          </div>
        )}
        <div className="summary-row">
          <span className="k">Book</span>
          <span className="v">{selectedBook ? selectedBook.title : '—'}</span>
        </div>
        <div className="summary-row">
          <span className="k">Member</span>
          <span className="v">{selectedMember ? selectedMember.name : '—'}</span>
        </div>
        <div className="summary-row">
          <span className="k">Issue date</span>
          <span className="v mono">{new Date().toLocaleDateString()}</span>
        </div>
        <div className="summary-row">
          <span className="k">Loan period</span>
          <span className="v">14 days (default)</span>
        </div>
        <button
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', marginTop: 18 }}
          onClick={handleIssue}
          disabled={submitting}
        >
          <ArrowLeftRight size={16} /> {submitting ? 'Issuing…' : 'Issue book'}
        </button>
      </div>
    </div>
  );
}

function ReturnPanel() {
  const [query, setQuery] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [returningId, setReturningId] = useState(null);
  const [lastResult, setLastResult] = useState(null);

  const fetchIssued = useCallback(async (q) => {
    setLoading(true);
    try {
      const [issued, overdue] = await Promise.all([
        api.get('/transactions', { params: { status: 'Issued', search: q, limit: 20 } }),
        api.get('/transactions', { params: { status: 'Overdue', search: q, limit: 20 } }),
      ]);
      setTransactions([...overdue.data.transactions, ...issued.data.transactions]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIssued(query);
  }, [query, fetchIssued]);

  const handleReturn = async (t) => {
    setError('');
    setLastResult(null);
    setReturningId(t._id);
    try {
      const { data } = await api.put(`/transactions/${t._id}/return`);
      setLastResult(data);
      fetchIssued(query);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not process this return');
    } finally {
      setReturningId(null);
    }
  };

  return (
    <div>
      <div className="toolbar">
        <div className="search-box">
          <Search />
          <input
            placeholder="Search by member name, membership ID, book title…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}
      {lastResult && (
        <div
          className="form-error"
          style={{ background: 'rgba(62,107,82,0.12)', color: '#3E6B52', borderColor: 'rgba(62,107,82,0.3)' }}
        >
          "{lastResult.book.title}" returned by {lastResult.member.name}.
          {lastResult.fineAmount > 0
            ? ` Late fine due: $${lastResult.fineAmount.toFixed(2)}.`
            : ' Returned on time — no fine.'}
        </div>
      )}

      {loading ? (
        <div className="loading-row">Loading current loans…</div>
      ) : transactions.length === 0 ? (
        <div className="card empty-state">
          <h3>Nothing out on loan</h3>
          <p>Every book matching this search has already been returned.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Book</th>
                <th>Member</th>
                <th>Issue date</th>
                <th>Due date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t._id}>
                  <td className="cell-title">{t.book?.title || 'Deleted book'}</td>
                  <td>
                    {t.member?.name}
                    <div className="cell-sub mono">{t.member?.membershipId}</div>
                  </td>
                  <td className="mono">{new Date(t.issueDate).toLocaleDateString()}</td>
                  <td className="mono">{new Date(t.dueDate).toLocaleDateString()}</td>
                  <td>
                    {t.status === 'Overdue' ? (
                      <span className="stamp-overdue">Overdue</span>
                    ) : (
                      <span className="badge badge-brass">Issued</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleReturn(t)}
                      disabled={returningId === t._id}
                    >
                      <RotateCcw size={14} />
                      {returningId === t._id ? 'Returning…' : 'Return'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
