
import { useState, useRef } from 'react';
import { Mic, X } from 'lucide-react';

function Voice({ onNoteAdded }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [speechError, setSpeechError] = useState('');
  const [matches, setMatches] = useState([]);
  const [pendingAction, setPendingAction] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recognitionRef = useRef(null);
  const isRecordingRef = useRef(false);

  const stopAll = () => {
    isRecordingRef.current = false;
    mediaRecorderRef.current?.stop();
    recognitionRef.current?.stop();
    setIsRecording(false);
  };

  const voice = async () => {
    if (isProcessing) return;

    if (isRecording) {
      stopAll();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      setFinalTranscript('');
      setInterimTranscript('');
      setSpeechError('');
      setShowPopup(true);
      isRecordingRef.current = true;

      // Real-time speech-to-text preview
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-IN';

        recognition.onresult = (event) => {
          let finalText = '';
          let interimText = '';

          for (let i = 0; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalText += transcript + ' ';
            } else {
              interimText += transcript;
            }
          }

          setFinalTranscript(finalText);
          setInterimTranscript(interimText);
        };

        recognition.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'not-allowed') {
            setSpeechError('Microphone permission denied for live preview.');
          } else if (event.error === 'network') {
            setSpeechError('Live preview needs internet (audio is still recording).');
          }
        };

        recognition.onend = () => {
          if (isRecordingRef.current) {
            try {
              recognition.start();
            } catch {
              // ignore if already started
            }
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      } else {
        setSpeechError('Live preview is not supported in this browser (use Chrome/Edge).');
      }

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          stream.getTracks().forEach((track) => track.stop());

          setIsProcessing(true);
          try {
            const formData = new FormData();
            formData.append('file', audioBlob, 'voice_command.webm');

            const token = localStorage.getItem('token');
            const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8000';

            const res = await fetch(`${apiBase}/home/voice`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${token}`, // Do NOT set Content-Type for FormData
              },
              body: formData,
            });

            if (!res.ok) {
              throw new Error(`HTTP error! status: ${res.status}`);
            }

            const data = await res.json();

            if (data.result?.status === 'multiple_matches') {
              setMatches(data.result.matches);
              setPendingAction({
                action: data.result.action,
                new_content: data.result.new_content,
              });
            } else {
              if (onNoteAdded) await onNoteAdded(data);
              setShowPopup(false);
            }
          } catch (err) {
            console.error('Failed to send audio:', err);
            setShowPopup(false);
          } finally {
            setIsProcessing(false);
            setInterimTranscript('');
          }
        };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Microphone permission denied:', err);
      isRecordingRef.current = false;
      setShowPopup(false);
    }
  };

  const handleSelectNote = async (note) => {
  const token = localStorage.getItem('token');
  const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

  if (pendingAction?.action === 'delete') {
    await fetch(`${apiBase}/home/delete/${note._id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } else if (pendingAction?.action === 'update') {
    await fetch(`${apiBase}/home/update/${note._id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        title: note.title,
        content: pendingAction.new_content,
      }),
    });
  }

    setMatches([]);
    setPendingAction(null);
    setShowPopup(false);
    if (onNoteAdded) await onNoteAdded();
  };

  return (
    <>
      <button
        type="button"
        onClick={voice}
        title="Voice command"
        className={`size-10 shrink-0 rounded-xl flex items-center justify-center transition-all cursor-pointer shadow-sm ${
          isRecording
            ? 'bg-red-500 text-white animate-pulse'
            : isProcessing
            ? 'bg-gray-400 text-white opacity-70 cursor-not-allowed'
            : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-300 dark:hover:bg-indigo-500/30'
        }`}
      >
        <Mic size={18} />
      </button>

      {showPopup && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <span
                  className={`size-2.5 rounded-full ${
                    isProcessing
                      ? 'bg-amber-400 animate-pulse'
                      : matches.length > 0
                      ? 'bg-indigo-500'
                      : 'bg-red-500 animate-ping'
                  }`}
                />
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                  {isProcessing
                    ? 'Processing...'
                    : matches.length > 0
                    ? `Select a note to ${pendingAction?.action}`
                    : 'Listening...'}
                </h3>
              </div>
              {!isProcessing && (
                <button
                  onClick={() => {
                    if (isRecording) stopAll();
                    else {
                      setMatches([]);
                      setPendingAction(null);
                      setShowPopup(false);
                    }
                  }}
                  className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  <X className="size-5" />
                </button>
              )}
            </div>

            {matches.length > 0 ? (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                  Multiple notes share this title. Pick the one you want:
                </p>
                {matches.map((note) => (
                  <button
                    key={note._id}
                    onClick={() => handleSelectNote(note)}
                    className="w-full text-left p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 hover:border-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer"
                  >
                    <div className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                      {note.title}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                      {note.content}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div className="min-h-24 max-h-48 overflow-y-auto p-3.5 rounded-xl bg-gray-50 dark:bg-gray-700/60 border border-gray-200 dark:border-gray-600 text-sm mb-4">
                  {finalTranscript || interimTranscript ? (
                    <p>
                      <span className="text-gray-900 dark:text-white">{finalTranscript}</span>
                      <span className="text-gray-400 italic">{interimTranscript}</span>
                    </p>
                  ) : (
                    <span className="text-gray-400">
                      {speechError || 'Start speaking...'}
                    </span>
                  )}
                </div>

                {!isProcessing && (
                  <button
                    onClick={stopAll}
                    className="w-full py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-medium shadow-sm transition-colors cursor-pointer"
                  >
                    Stop &amp; Save
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default Voice;