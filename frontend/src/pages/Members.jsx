import { useEffect, useState, useCallback } from 'react';
import { Search, Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../api/axios';
import Modal from '../components/Modal';

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  membershipType: 'General',
  idProofType: 'National ID',
  idProofNumber: '',
  maxBooksAllowed: 3,
  status: 'Active',
};

export default function Members() {
  const [members, setMembers] = useState([]);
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

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/members', { params: { search, page, limit: 10 } });
      setMembers(data.members);
      setTotal(data.total);
      setPages(data.pages);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (member) => {
    setEditing(member);
    setForm({
      name: member.name || '',
      email: member.email || '',
      phone: member.phone || '',
      address: member.address || '',
      membershipType: member.membershipType || 'General',
      idProofType: member.idProofType || 'National ID',
      idProofNumber: member.idProofNumber || '',
      maxBooksAllowed: member.maxBooksAllowed || 3,
      status: member.status || 'Active',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const payload = { ...form, maxBooksAllowed: Number(form.maxBooksAllowed) };
      if (editing) {
        await api.put(`/members/${editing._id}`, payload);
      } else {
        await api.post('/members', payload);
      }
      setModalOpen(false);
      fetchMembers();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save this member');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member) => {
    if (!window.confirm(`Remove member "${member.name}"?`)) return;
    try {
      await api.delete(`/members/${member._id}`);
      fetchMembers();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete this member');
    }
  };

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Members</h1>
          <p className="sub">Everyone registered to receive and borrow books.</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Register member
        </button>
      </div>

      <div className="content">
        <div className="toolbar">
          <div className="search-box">
            <Search />
            <input
              placeholder="Search by name, email, phone, or ID…"
              value={search}
              onChange={(e) => {
                setPage(1);
                setSearch(e.target.value);
              }}
            />
          </div>
        </div>

        <div className="section-head">
          <h2>Registered members</h2>
          <span className="count">{total} total</span>
        </div>

        {loading ? (
          <div className="loading-row">Loading members…</div>
        ) : members.length === 0 ? (
          <div className="card empty-state">
            <h3>No members found</h3>
            <p>Try a different search, or register a new member.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Membership ID</th>
                  <th>Contact</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Book limit</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m._id}>
                    <td className="cell-title">{m.name}</td>
                    <td className="mono">{m.membershipId}</td>
                    <td>
                      {m.email}
                      <div className="cell-sub">{m.phone}</div>
                    </td>
                    <td>
                      <span className="badge badge-brass">{m.membershipType}</span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          m.status === 'Active' ? 'badge-green' : 'badge-grey'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td>{m.maxBooksAllowed}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-btn" onClick={() => openEdit(m)} aria-label="Edit">
                          <Pencil />
                        </button>
                        <button
                          className="icon-btn danger"
                          onClick={() => handleDelete(m)}
                          aria-label="Delete"
                        >
                          <Trash2 />
                        </button>
                      </div>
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

      {modalOpen && (
        <Modal title={editing ? 'Edit member' : 'Register a new member'} onClose={() => setModalOpen(false)}>
          {formError && <div className="form-error">{formError}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field full">
                <label>Full name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Phone</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="field full">
                <label>Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Membership type</label>
                <select
                  value={form.membershipType}
                  onChange={(e) => setForm({ ...form, membershipType: e.target.value })}
                >
                  <option>Student</option>
                  <option>Faculty</option>
                  <option>General</option>
                </select>
              </div>
              <div className="field">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                  <option>Blocked</option>
                </select>
              </div>
              <div className="field">
                <label>ID proof type</label>
                <input
                  value={form.idProofType}
                  onChange={(e) => setForm({ ...form, idProofType: e.target.value })}
                />
              </div>
              <div className="field">
                <label>ID proof number</label>
                <input
                  value={form.idProofNumber}
                  onChange={(e) => setForm({ ...form, idProofNumber: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Max books allowed</label>
                <input
                  type="number"
                  min={1}
                  value={form.maxBooksAllowed}
                  onChange={(e) => setForm({ ...form, maxBooksAllowed: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Register member'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
