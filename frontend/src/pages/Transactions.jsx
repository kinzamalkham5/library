import { useEffect, useState, useCallback } from 'react';
import { Search, DollarSign } from 'lucide-react';
import api from '../api/axios';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/transactions', {
        params: { search, status, page, limit: 15 },
      });
      setTransactions(data.transactions);
      setTotal(data.total);
      setPages(data.pages);
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handlePayFine = async (t) => {
    try {
      await api.put(`/transactions/${t._id}/pay-fine`);
      fetchTransactions();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not update fine status');
    }
  };

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Loan History</h1>
          <p className="sub">Every issue and return recorded by the register.</p>
        </div>
      </div>

      <div className="content">
        <div className="toolbar">
          <div className="search-box">
            <Search />
            <input
              placeholder="Search by member or book…"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>
          <select
            className="select-field"
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="">All statuses</option>
            <option value="Issued">Issued</option>
            <option value="Overdue">Overdue</option>
            <option value="Returned">Returned</option>
          </select>
        </div>

        <div className="section-head">
          <h2>Transactions</h2>
          <span className="count">{total} total</span>
        </div>

        {loading ? (
          <div className="loading-row">Loading loan history…</div>
        ) : transactions.length === 0 ? (
          <div className="card empty-state">
            <h3>No transactions found</h3>
            <p>Issue a book from the Issue / Return page to start building history.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Member</th>
                  <th>Issued</th>
                  <th>Due</th>
                  <th>Returned</th>
                  <th>Status</th>
                  <th>Fine</th>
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
                    <td className="mono">
                      {t.returnDate ? new Date(t.returnDate).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      {t.status === 'Overdue' ? (
                        <span className="stamp-overdue">Overdue</span>
                      ) : t.status === 'Returned' ? (
                        <span className="badge badge-green">Returned</span>
                      ) : (
                        <span className="badge badge-brass">Issued</span>
                      )}
                    </td>
                    <td>
                      {t.fineAmount > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="mono">${t.fineAmount.toFixed(2)}</span>
                          {t.finePaid ? (
                            <span className="badge badge-green">Paid</span>
                          ) : (
                            <button className="icon-btn" title="Mark fine paid" onClick={() => handlePayFine(t)}>
                              <DollarSign />
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="cell-sub">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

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
      </div>
    </>
  );
}
