
import { useState, useEffect } from 'react';
import '../src/App.css';

function Modal({ selectedNote, setselectedNote, update_Note }) {
  const updateNote = () => {
    update_Note(
      selectedNote._id,
      selectedNote.title,
      selectedNote.content
    );
    setselectedNote(null);
  };

  return (
    <>
      {selectedNote && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={() => setselectedNote(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white w-full max-w-2xl rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              value={selectedNote.title}
              onChange={(e) =>
                setselectedNote({
                  ...selectedNote,
                  title: e.target.value,
                })
              }
              placeholder="Note title"
              className="w-full text-2xl font-bold bg-transparent border-b border-gray-200 dark:border-gray-700 pb-2 outline-none focus:border-indigo-500 transition-colors mb-4"
            />

            <textarea
              value={selectedNote.content}
              onChange={(e) =>
                setselectedNote({
                  ...selectedNote,
                  content: e.target.value,
                })
              }
              placeholder="Write your note..."
              className="w-full h-72 bg-gray-50 dark:bg-gray-700/60 border border-gray-200 dark:border-gray-600 rounded-xl p-4 text-sm leading-relaxed outline-none resize-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
            />

            <div className="flex justify-end gap-2.5 mt-5">
              <button
                className="px-4 py-2 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 transition-colors cursor-pointer"
                onClick={() => setselectedNote(null)}
              >
                Cancel
              </button>

              <button
                className="px-5 py-2 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-colors cursor-pointer"
                onClick={updateNote}
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Modal;