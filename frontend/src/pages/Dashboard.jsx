import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useSocket } from '../context/useSocket';
import { clearAuthSession, getToken } from '../utils/authStorage';

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [matches, setMatches] = useState([]);
  const [connections, setConnections] = useState({ friends: [], friendRequests: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // States for adding new skills
  const [newOfferedSkill, setNewOfferedSkill] = useState('');
  const [newWantedSkill, setNewWantedSkill] = useState('');
  
  // State for request button loading
  const [requestLoading, setRequestLoading] = useState({});

  const navigate = useNavigate();
  const { activeUsers, activeUserIds, notifications, clearNotifications } = useSocket();

  const isUserActive = (userId) => activeUserIds.has(String(userId));

  const fetchDashboardData = useCallback(async () => {
    try {
      const [profileRes, matchesRes, connectionsRes] = await Promise.all([
        api.get('/users/profile'),
        api.get('/users/match'),
        api.get('/users/connections')
      ]);
      
      setProfile(profileRes.data);
      setMatches(matchesRes.data);
      setConnections(connectionsRes.data);
    } catch (err) {
      setError('Failed to load dashboard data. Please try logging in again.');
      if (err.response?.status === 401) {
        clearAuthSession();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      navigate('/login');
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboardData();
  }, [fetchDashboardData, navigate]);

  useEffect(() => {
    if (notifications.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchDashboardData();
    }
  }, [fetchDashboardData, notifications.length]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!newOfferedSkill && !newWantedSkill) return;

    try {
      const updatedOffered = newOfferedSkill 
        ? [...profile.skillOffered, newOfferedSkill] 
        : profile.skillOffered;
        
      const updatedWanted = newWantedSkill 
        ? [...profile.skillWanted, newWantedSkill] 
        : profile.skillWanted;

      const { data } = await api.put('/users/profile', {
        skillOffered: updatedOffered,
        skillWanted: updatedWanted
      });

      setProfile(data);
      setNewOfferedSkill('');
      setNewWantedSkill('');
      
      // Refresh matches after updating skills
      const matchesRes = await api.get('/users/match');
      setMatches(matchesRes.data);
    } catch {
      setError('Failed to update skills');
    }
  };

  const handleSendRequest = async (userId) => {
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

  const handleAcceptRequest = async (userId) => {
    try {
      await api.post(`/users/request/${userId}/accept`);
      fetchDashboardData(); // Refresh to update connections list
    } catch {
      alert("Failed to accept request");
    }
  };

  const handleRejectRequest = async (userId) => {
    try {
      await api.post(`/users/request/${userId}/reject`);
      fetchDashboardData(); // Refresh to update requests list
    } catch {
      alert("Failed to reject request");
    }
  };

  const handleOpenChat = (friend) => {
    navigate(`/chats?friend=${friend._id}`);
  };

  if (loading) {
    return <div className="container" style={{ textAlign: 'center', marginTop: '4rem' }}>Loading your premium experience...</div>;
  }

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
      {notifications.length > 0 && (
        <div className="live-alert">
          <div>
            <strong>Live update</strong>
            <p>{notifications[0].message || 'Your connections changed.'}</p>
          </div>
          <button type="button" onClick={clearNotifications} className="btn btn-secondary">
            Clear
          </button>
        </div>
      )}

      <div className="grid grid-cols-2">
        {/* Left Column: Profile & Connections */}
        <div>
          {/* Profile Section */}
          <div className="glass-card" style={{ marginBottom: '2rem' }}>
            <h2 className="text-gradient">Your Profile</h2>
            {error && <div className="error-msg">{error}</div>}
            
            <div style={{ marginBottom: '2rem' }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Name: <span style={{ color: 'var(--text-primary)' }}>{profile?.name}</span></p>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Email: <span style={{ color: 'var(--text-primary)' }}>{profile?.email}</span></p>
              <p style={{ color: 'var(--text-secondary)' }}>XP: <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{profile?.xp} pts</span></p>
            </div>

            <div className="active-users-panel">
              <div>
                <span className="presence-dot" />
                <strong>{activeUsers.length} active now</strong>
              </div>
              <p>{activeUsers.map((user) => user.name).join(', ') || 'No active users yet.'}</p>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h3>Skills I Offer</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                {profile?.skillOffered?.length > 0 ? (
                  profile.skillOffered.map((skill, index) => (
                    <span key={index} className="skill-tag">{skill}</span>
                  ))
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No skills offered yet.</p>
                )}
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <h3>Skills I Want</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                {profile?.skillWanted?.length > 0 ? (
                  profile.skillWanted.map((skill, index) => (
                    <span key={index} className="skill-tag wanted">{skill}</span>
                  ))
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>No skills wanted yet.</p>
                )}
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '2rem 0' }} />

            <h3>Update Skills</h3>
            <form onSubmit={handleUpdateProfile}>
              <div className="input-group">
                <label>Add a Skill to Offer</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={newOfferedSkill}
                  onChange={(e) => setNewOfferedSkill(e.target.value)}
                  placeholder="e.g. React, Guitar, Spanish"
                />
              </div>
              <div className="input-group">
                <label>Add a Skill You Want</label>
                <input 
                  type="text" 
                  className="input-field" 
                  value={newWantedSkill}
                  onChange={(e) => setNewWantedSkill(e.target.value)}
                  placeholder="e.g. Node.js, Piano, French"
                />
              </div>
              <button type="submit" className="btn btn-secondary" style={{ width: '100%' }}>Add Skills</button>
            </form>
          </div>

          {/* Connections Section */}
          <div className="glass-card">
            <h2 className="text-gradient">My Connections</h2>
            
            {/* Pending Requests */}
            {connections.friendRequests.length > 0 && (
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ color: 'var(--primary)', marginBottom: '1rem', fontSize: '1rem' }}>Incoming Requests</h3>
                {connections.friendRequests.map(req => (
                  <div key={req._id} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                    <p style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>{req.name}</p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>Wants to connect!</p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => handleAcceptRequest(req._id)} className="btn btn-primary" style={{ padding: '0.5rem', flex: 1, fontSize: '0.875rem' }}>Accept</button>
                      <button onClick={() => handleRejectRequest(req._id)} className="btn btn-secondary" style={{ padding: '0.5rem', flex: 1, fontSize: '0.875rem' }}>Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Accepted Friends */}
            <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Friends ({connections.friends.length})</h3>
            {connections.friends.length > 0 ? (
              connections.friends.map(friend => (
                <div key={friend._id} className="friend-row">
                  <div>
                    <p style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {friend.name}
                      {isUserActive(friend._id) && <span className="status-badge online">Online</span>}
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{friend.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenChat(friend)}
                    className="btn btn-secondary"
                    style={{ padding: '0.45rem 0.75rem', fontSize: '0.8rem' }}
                  >
                    Chat
                  </button>
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>You don't have any connections yet.</p>
            )}

          </div>
        </div>

        {/* Right Column: Matches */}
        <div className="glass-card">
          <h2 className="text-gradient">Your Matches</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            People who want what you offer, and offer what you want!
          </p>

          <div className="grid" style={{ gap: '1rem' }}>
            {matches.length > 0 ? (
              matches.map((match) => {
                const isFriend = connections.friends.some(f => f._id === match._id);
                return (
                  <div key={match._id} className="glass-card" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'start' }}>
                      <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>{match.name}</h3>
                      {isUserActive(match._id) && <span className="status-badge online">Online</span>}
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>XP: {match.xp}</p>
                    
                    <div style={{ marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Offers:</span>
                      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                        {match.skillOffered.map((s, i) => <span key={i} className="skill-tag" style={{ fontSize: '0.75rem' }}>{s}</span>)}
                      </div>
                    </div>
                    
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Wants:</span>
                      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                        {match.skillWanted.map((s, i) => <span key={i} className="skill-tag wanted" style={{ fontSize: '0.75rem' }}>{s}</span>)}
                      </div>
                    </div>
                    
                    {isFriend ? (
                      <button className="btn btn-secondary" disabled style={{ width: '100%', marginTop: '1rem', padding: '0.5rem', fontSize: '0.875rem', opacity: 0.5 }}>
                        Already Connected
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleSendRequest(match._id)}
                        disabled={requestLoading[match._id]}
                        className="btn btn-primary" 
                        style={{ width: '100%', marginTop: '1rem', padding: '0.5rem', fontSize: '0.875rem' }}
                      >
                        {requestLoading[match._id] ? 'Sending...' : 'Send Exchange Request'}
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                <p style={{ color: 'var(--text-secondary)' }}>No exact matches found yet.</p>
                <p style={{ fontSize: '0.875rem', marginTop: '0.5rem', color: 'var(--primary)' }}>Add more skills to increase your chances!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
