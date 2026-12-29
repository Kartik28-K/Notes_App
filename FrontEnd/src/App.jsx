import './App.css';
import Notes from '../components/Notes.jsx';
import { useState, useEffect } from 'react';
import Show from '../components/Show.jsx';
import Login from '../components/Login';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [ListNotes, setListNotes] = useState([]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setListNotes([]);
  };

  const get_all = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/home/show`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      const data = await response.json();
      setListNotes(Array.isArray(data) ? data : []);
    } catch (error) {
      alert('Cant get notes there is a problem');
    }
  };

  useEffect(() => {
    if (user) {
      get_all();
    }
  }, [user]);

  const delete_Note = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/home/delete/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log(res);
    } catch (error) {
      alert('Cant delete Something is wrong in Backend');
    }
    get_all();
  };

  const updateNote = async (id, title, content) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_BASE}/home/update/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title,
          content: content,
        }),
      });
    } catch (error) {
      alert('Cant Update Something is wrong in Backend');
    }
    get_all();
  };

  const pin_note = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/home/pin/${id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log(res);
    } catch (error) {
      alert('Cant Pin Something is wrong in Backend');
    }
    get_all();
  };

  if (!user) {
    return <Login onLoginSuccess={setUser} />;
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">
      {/* Minimal User Bar */}
      <div className="w-full max-w-6xl mx-auto px-4 pt-4 flex items-center justify-end gap-3">
        {user?.picture && (
          <img
            src={user.picture}
            alt={user.name}
            className="size-8 rounded-full border border-gray-300 dark:border-gray-600"
          />
        )}
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {user?.name}
        </span>
        <button
          onClick={handleLogout}
          className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors cursor-pointer"
        >
          Logout
        </button>
      </div>

      <Notes onNoteAdded={get_all} />
      <Show
        ListNotes={ListNotes}
        delete_Note={delete_Note}
        updateNote={updateNote}
        pin_note={pin_note}
      />
    </div>
  );
}

export default App;