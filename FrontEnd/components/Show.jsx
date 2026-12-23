
import { useState, useEffect } from 'react';
import '../src/App.css';
import Modal from './Modal.jsx';
import { Pin, PinOff, Trash2 } from 'lucide-react';

function Show({ ListNotes, delete_Note, updateNote, pin_note }) {
  const [selectedNote, setselectedNote] = useState(null);

  const deleteNote = (id) => {
    delete_Note(id);
  };

  const sortedNotes = [...ListNotes].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned)
  );

  const update_Note = (id, title, content) => {
    updateNote(id, title, content);
  };

  const handlePin = (id) => {
    pin_note(id);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 pb-12">
      {sortedNotes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {sortedNotes.map((note) => (
            <div
              key={note._id}
              onClick={() => setselectedNote(note)}
              className={`group relative flex flex-col justify-between rounded-2xl p-4 min-h-[190px] border transition-all duration-200 cursor-pointer bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 ${
                note.pinned
                  ? 'border-indigo-300 dark:border-indigo-500/50 ring-1 ring-indigo-100 dark:ring-indigo-500/20'
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div>
                {/* Title */}
                <h1 className="font-semibold text-base mb-2 pr-8 truncate text-gray-900 dark:text-white">
                  {note.title || 'Untitled'}
                </h1>

                {/* Content */}
                <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300 whitespace-pre-wrap line-clamp-6">
                  {note.content}
                </p>
              </div>

              {/* Footer: Date + Delete */}
              <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-100 dark:border-gray-700/70">
                <h6 className="text-[11px] text-gray-400">
                  {note.updated_at}
                </h6>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNote(note._id);
                  }}
                  title="Delete note"
                  className="inline-flex items-center gap-1 text-xs text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              </div>

              {/* Pin Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePin(note._id);
                }}
                title={note.pinned ? 'Unpin note' : 'Pin note'}
                className={`absolute top-3 right-3 p-1.5 rounded-full transition-colors cursor-pointer ${
                  note.pinned
                    ? 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/20 dark:text-indigo-300'
                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {note.pinned ? <PinOff size={15} /> : <Pin size={15} />}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col justify-center items-center py-20 text-center">
          <h2 className="text-gray-500 dark:text-gray-400 font-medium">
            No Notes to Show
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Type a note above or click the mic to add one.
          </p>
        </div>
      )}

      <Modal
        selectedNote={selectedNote}
        setselectedNote={setselectedNote}
        update_Note={update_Note}
      />
    </div>
  );
}

export default Show;