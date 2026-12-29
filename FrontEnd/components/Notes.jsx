
import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import Voice from './Voice.jsx';
import '../src/App.css';

function Notes({ onNoteAdded }) {
  const [note, setnote] = useState('');
  const [title, settitle] = useState('');

  const add = async () => {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${import.meta.env.VITE_API_URL}/home/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: title,
        content: note,
      }),
    });

    if (response.ok) {
      alert("saved succesfully");
      setnote("");
      settitle("");
      onNoteAdded();
    }
  } catch (error) {
    console.log(error);
  }
};

  return (
      <div className="w-full max-w-5xl mx-auto px-4 pt-8 pb-4">
      {/* Centered Header: Logo (516x387 / 4:3 ratio) + Name */}
      <div className="flex items-center justify-center gap-3 mb-6">
        <div className="w-32 aspect-[4/3] shrink-0 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 shadow-sm">
          <img
            src="components/mambo.jpeg"
            alt="Mambo Notes"
            className="w-full h-full object-cover"
          />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Mambo Notes
        </h1>
      </div>
    
      {/* Single-line Input Bar: Title + Note + Add Button + Mic Button */}
      <div className="flex items-center gap-2 p-2 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/30 transition-all">
        <input
          type="text"
          placeholder="Title..."
          value={title}
          onChange={(e) => settitle(e.target.value)}
          className="w-1/4 min-w-[110px] px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/60 text-sm font-medium text-gray-900 dark:text-white placeholder:text-gray-400 outline-none border border-transparent focus:border-indigo-400 transition-colors"
        />

        <input
          id="note"
          type="text"
          placeholder="Type your note..."
          value={note}
          onChange={(e) => setnote(e.target.value)}
          className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/60 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 outline-none border border-transparent focus:border-indigo-400 transition-colors"
        />

        <button
          onClick={add}
          className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white text-sm font-medium shadow-sm transition-all cursor-pointer"
        >
          <Plus size={16} />
          Add
        </button>

        <Voice onNoteAdded={onNoteAdded} />
      </div>
    </div>
  );
}

export default Notes;