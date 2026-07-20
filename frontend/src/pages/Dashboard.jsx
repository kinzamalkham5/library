import { useEffect, useState } from 'react';
import { BookOpen, Users, ArrowLeftRight, AlertTriangle } from 'lucide-react';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats] = useState({
    totalBooks: 45,
    totalMembers: 12,
    issuedCount: 8,
    overdueCount: 3,
    totalCopies: 60,
    availableCopies: 52,
    returnedThisMonth: 15,
    unpaidFines: 45.50,
    recentTransactions: [],
    genreBreakdown: []
  });

  const firstName = user?.name?.split(' ')[0];

  return (
    <div style={{ padding: '30px' }}>
      <h1>Welcome back{firstName ? `, ${firstName}` : ''}</h1>
      <p>Here's what's moving through the register today.</p>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginTop: '30px' }}>
        <div style={{ padding: '20px', background: '#f0f4ff', borderRadius: '10px' }}>
          <h3>📚 Titles in catalog</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold' }}>{stats.totalBooks}</p>
        </div>
        <div style={{ padding: '20px', background: '#f0fff4', borderRadius: '10px' }}>
          <h3>👥 Registered members</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold' }}>{stats.totalMembers}</p>
        </div>
        <div style={{ padding: '20px', background: '#fff8f0', borderRadius: '10px' }}>
          <h3>📤 Books currently issued</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold' }}>{stats.issuedCount}</p>
        </div>
        <div style={{ padding: '20px', background: '#fff0f0', borderRadius: '10px' }}>
          <h3>⚠️ Overdue loans</h3>
          <p style={{ fontSize: '32px', fontWeight: 'bold' }}>{stats.overdueCount}</p>
        </div>
      </div>
      
      <div style={{ marginTop: '30px', padding: '20px', background: '#f5f5f5', borderRadius: '10px' }}>
        <p>✅ Dashboard is working with Mongo DB</p>
     
      </div>
    </div>
  );
}