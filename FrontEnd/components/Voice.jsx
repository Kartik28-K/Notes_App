import { useState, useRef } from 'react';
import { Mic } from 'lucide-react';

function Voice({ onNoteAdded }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const voice = async () => {
    if (isProcessing) return;

    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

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

          const res = await fetch('http://localhost:8000/voice/process-audio', {
            method: 'POST',
            body: formData,
          });

          const data = await res.json();
          if (onNoteAdded) onNoteAdded(data);
        } catch (err) {
          console.error('Failed to send audio:', err);
        } finally {
          setIsProcessing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Microphone permission denied:', err);
    }
  };

  return (
    <div
      onClick={voice}
      className={`size-24 shrink-0 rounded-full flex items-center justify-center overflow-hidden cursor-pointer transition-colors ${
        isRecording
          ? 'bg-red-500 text-white animate-pulse'
          : isProcessing
          ? 'bg-gray-400 text-white opacity-70 cursor-not-allowed'
          : 'bg-blue-500 text-white hover:bg-blue-600'
      }`}
    >
      <Mic />
    </div>
  );
}

export default Voice;
