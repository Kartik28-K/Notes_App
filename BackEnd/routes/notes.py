
from fastapi import APIRouter,UploadFile,File
from database import notes_collection
from model import notes_model
from datetime import datetime
from bson import ObjectId
from fastapi import HTTPException
from Voice_Ops.stt import transcribe_audio_bytes
from Voice_Ops.tool import senf_to_llm
from Services.notes_services import (
    create_note,
    toggle_pin_note,
    update_note,
    delete_note,
    get_all_notes,
    get_note_by_id
)
router=APIRouter()

@router.post("/voice")
async def extract_voice_text(file: UploadFile = File(...)):

    # 1. Validate uploaded file
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="No file uploaded"
        )

    # 2. Read audio file into bytes
    audio_bytes = await file.read()

    if not audio_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded audio is empty"
        )

    try:
        # 3. Convert speech to text using Whisper
        transcript = transcribe_audio_bytes(
            audio_bytes,
            filename=file.filename
        )

        print(transcript)
        result = senf_to_llm(transcript)
        # 4. Return extracted text
        return {
            "transcript": transcript,
            "result": result,
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Transcription failed: {str(e)}"
        )


@router.post("/add")
def addNote(data: notes_model):
    return create_note(data)


@router.put("/pin/{id}")
def pin_note(id: str):
    return toggle_pin_note(id)


@router.put("/update/{id}")
def updateNote(id: str, data: notes_model):
    return update_note(id, data)


@router.delete("/delete/{id}")
def delNote(id: str):
    return delete_note(id)


@router.get("/show")
def ShowNote():
    return get_all_notes()


@router.get("/show/{id}")
def ShowSingleNote(id: str):
    return get_note_by_id(id)