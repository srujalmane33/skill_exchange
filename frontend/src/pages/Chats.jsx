import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useSocket } from '../context/useSocket';
import { getToken, getUserId } from '../utils/authStorage';

const Chats = () => {
  const [friends, setFriends] = useState([]);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { socket, activeUserIds } = useSocket();
  const currentUserId = getUserId();
  const selectedFriendId = searchParams.get('friend');

  const selectedFriend = useMemo(() => (
    friends.find((friend) => friend._id === selectedFriendId) || null
  ), [friends, selectedFriendId]);

  const isUserActive = (userId) => activeUserIds.has(String(userId));

  useEffect(() => {
    const token = getToken();
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchFriends = async () => {
      try {
        setError('');
        const { data } = await api.get('/users/connections');
        setFriends(data.friends || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load friends');
      } finally {
        setLoadingFriends(false);
      }
    };

    fetchFriends();
  }, [navigate]);

  useEffect(() => {
    if (!selectedFriend) {
      return;
    }

    const fetchMessages = async () => {
      try {
        setLoadingMessages(true);
        setError('');
        const { data } = await api.get(`/chats/${selectedFriend._id}`);
        setMessages(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load chat');
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [selectedFriend]);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const handleChatMessage = (message) => {
      const fromId = String(message.from?._id);
      const toId = String(message.to?._id);
      const activeFriendId = selectedFriend?._id && String(selectedFriend._id);
      const isCurrentConversation = activeFriendId
        && (fromId === activeFriendId || toId === activeFriendId)
        && (fromId === String(currentUserId) || toId === String(currentUserId));

      if (isCurrentConversation) {
        setMessages((current) => {
          if (current.some((item) => item._id === message._id)) {
            return current;
          }
          return [...current, message];
        });
      }
    };

    socket.on('chat:message', handleChatMessage);
    socket.on('chat:error', ({ message }) => setError(message));

    return () => {
      socket.off('chat:message', handleChatMessage);
      socket.off('chat:error');
    };
  }, [socket, selectedFriend, currentUserId]);

  const handleSelectFriend = (friend) => {
    navigate(`/chats?friend=${friend._id}`);
    setMessageText('');
    setError('');
  };

  const handleSendMessage = (e) => {
    e.preventDefault();

    if (!socket || !selectedFriend || !messageText.trim()) {
      return;
    }

    socket.emit('chat:send', {
      to: selectedFriend._id,
      text: messageText
    }, (response) => {
      if (!response?.ok) {
        setError(response?.message || 'Failed to send message');
        return;
      }

      setMessageText('');
      setError('');
    });
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="text-gradient">Chats</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Message your accepted friends in real time.</p>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="chat-page">
        <aside className="glass-card chat-sidebar">
          <h2>Friends</h2>

          {loadingFriends ? (
            <p className="chat-empty">Loading friends...</p>
          ) : friends.length > 0 ? (
            friends.map((friend) => (
              <button
                key={friend._id}
                type="button"
                onClick={() => handleSelectFriend(friend)}
                className={`chat-friend ${selectedFriend?._id === friend._id ? 'active' : ''}`}
              >
                <span>{friend.name}</span>
                {isUserActive(friend._id) && <span className="status-badge online">Online</span>}
              </button>
            ))
          ) : (
            <p className="chat-empty">You need friends before you can chat.</p>
          )}
        </aside>

        <section className="glass-card chat-room">
          <div className="chat-header">
            <div>
              <h2>{selectedFriend ? selectedFriend.name : 'Select a friend'}</h2>
              <p>{selectedFriend ? selectedFriend.email : 'Chats are only available with accepted friends.'}</p>
            </div>
            {selectedFriend && isUserActive(selectedFriend._id) && <span className="status-badge online">Online</span>}
          </div>

          <div className="chat-messages">
            {selectedFriend ? (
              loadingMessages ? (
                <p className="chat-empty">Loading messages...</p>
              ) : messages.length > 0 ? (
                messages.map((message) => {
                  const isMine = String(message.from?._id) === String(currentUserId);
                  return (
                    <div key={message._id} className={`chat-message ${isMine ? 'mine' : ''}`}>
                      <span>{message.from?.name}</span>
                      <p>{message.text}</p>
                    </div>
                  );
                })
              ) : (
                <p className="chat-empty">No messages yet.</p>
              )
            ) : (
              <p className="chat-empty">Pick a friend from the list to open a chat.</p>
            )}
          </div>

          <form onSubmit={handleSendMessage} className="chat-form">
            <input
              type="text"
              className="input-field"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder={selectedFriend ? 'Type a message...' : 'Select a friend first'}
              disabled={!selectedFriend || !socket}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!selectedFriend || !socket || !messageText.trim()}
            >
              Send
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default Chats;
