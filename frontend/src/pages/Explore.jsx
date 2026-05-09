import { useState } from 'react';
import api from '../api/axios';
import { useSocket } from '../context/useSocket';
import { getToken } from '../utils/authStorage';

const Explore = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [requestLoading, setRequestLoading] = useState({});
  const { activeUserIds } = useSocket();

  const isUserActive = (userId) => activeUserIds.has(String(userId));

  const searchSkills = async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError('');
    
    try {
      const { data } = await api.get(`/users/search?skill=${encodeURIComponent(searchQuery)}`);
      setUsers(data);
    } catch {
      setError('Failed to fetch users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (userId) => {
    const token = getToken();
    if (!token) {
      alert("Please login to send requests!");
      return;
    }

    setRequestLoading(prev => ({ ...prev, [userId]: true }));
    try {
      await api.post(`/users/request/${userId}`);
      alert("Request sent successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send request");
    } finally {
      setRequestLoading(prev => ({ ...prev, [userId]: false }));
    }
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 className="text-gradient">Explore Skills</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Search for specific skills and find experts to learn from.</p>
      </div>

      {/* Search Bar */}
      <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto 3rem', padding: '1.5rem' }}>
        <form onSubmit={searchSkills} style={{ display: 'flex', gap: '1rem' }}>
          <input 
            type="text" 
            className="input-field" 
            style={{ flexGrow: 1, marginBottom: 0 }}
            placeholder="e.g., Python, Piano, UI Design..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !searchQuery.trim()}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {error && <div className="error-msg" style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>{error}</div>}

      {/* Results Grid */}
      <div className="grid grid-cols-2">
        {users.length > 0 ? (
          users.map((user) => (
            <div key={user._id} className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'start' }}>
                <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>{user.name}</h3>
                {isUserActive(user._id) && <span className="status-badge online">Online</span>}
              </div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                Level: <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{user.xp} XP</span>
              </p>
              
              <div style={{ marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Offers:</span>
                <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                  {user.skillOffered.map((s, i) => (
                    <span key={i} className="skill-tag" style={{ fontSize: '0.75rem' }}>{s}</span>
                  ))}
                </div>
              </div>
              
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Wants:</span>
                <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                  {user.skillWanted.map((s, i) => (
                    <span key={i} className="skill-tag wanted" style={{ fontSize: '0.75rem' }}>{s}</span>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => handleSendRequest(user._id)}
                disabled={requestLoading[user._id]}
                className="btn btn-primary" 
                style={{ width: '100%', marginTop: '1.5rem', padding: '0.5rem', fontSize: '0.875rem' }}
              >
                {requestLoading[user._id] ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          ))
        ) : (
          !loading && searchQuery && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              No users found offering "{searchQuery}". Try a different skill!
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default Explore;
