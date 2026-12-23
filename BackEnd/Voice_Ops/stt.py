# Services/voice_service.py
import os
import tempfile
import whisper


_model = None


def _get_model(model_name: str = "small"):
    """Load the Whisper model once and reuse it on later calls."""
    global _model
    if _model is None:
        _model = whisper.load_model(model_name)
    return _model


def transcribe_audio_bytes(audio_bytes: bytes, filename: str = "audio.webm") -> str:
    """
    Takes raw audio bytes, runs Whisper transcription,
    and returns the transcribed text.
    """
    suffix = os.path.splitext(filename)[1] or ".wav"

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp_audio:
        temp_audio.write(audio_bytes)
        temp_audio_path = temp_audio.name

    try:
        model = _get_model()
        result = model.transcribe(temp_audio_path, fp16=False)
        return result.get("text", "").strip()
    finally:
        if os.path.exists(temp_audio_path):
            os.remove(temp_audio_path)


# call from anoher file
"""
    # test_voice.py
    from gtts import gTTS
    from Voice_Ops.stt import transcribe_audio_bytes

    with open("sample_test.mp3", "rb") as f:
        audio_bytes = f.read()

    print("Transcription:", transcribe_audio_bytes(audio_bytes, filename="sample_test.mp3"))
"""

