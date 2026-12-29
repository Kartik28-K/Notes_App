
from datetime import datetime
from bson import ObjectId
from fastapi import HTTPException

from database import notes_collection
from model import notes_model


def create_note(data: notes_model,user_id):

    curr_time = datetime.now()

    temp = {
        "user_id":user_id,
        "title": data.title,
        "content": data.content,
        "created_at": curr_time.strftime("%Y-%m-%d %H:%M:%S"),
        "updated_at": curr_time.strftime("%Y-%m-%d %H:%M:%S"),
        "pinned": False
    }
    notes_collection.insert_one(temp)
    return {"message": "Note added successfully"}


def toggle_pin_note(note_id: str,user_id):
    if not ObjectId.is_valid(note_id):
        raise HTTPException(status_code=400, detail="Invalid note ID")

    note = notes_collection.find_one({"_id": ObjectId(note_id),"user_id":user_id})

    if note is None:
        raise HTTPException(status_code=404, detail="Note not found")

    current_status = note.get("pinned", False)
    new_status = not current_status

    notes_collection.update_one(
        {"_id": ObjectId(note_id),"user_id":user_id},
        {"$set": {"pinned": new_status}}
    )

    return {
        "message": "Pin status updated",
        "pinned": new_status
    }


def update_note(note_id: str, data: notes_model,user_id):
    if not ObjectId.is_valid(note_id):
        raise HTTPException(status_code=400, detail="Invalid note ID")

    curr_time = datetime.now()

    result = notes_collection.update_one(
        {"_id": ObjectId(note_id),"user_id":user_id},
        {
            "$set": {
                "title": data.title,
                "content": data.content,
                "updated_at": curr_time.strftime("%Y-%m-%d %H:%M:%S")
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Note not found")

    return {"message": "Note updated successfully"}


def delete_note(note_id: str,user_id):
    if not ObjectId.is_valid(note_id):
        raise HTTPException(status_code=400, detail="Invalid note ID")

    result = notes_collection.delete_one(
        {"_id": ObjectId(note_id),"user_id":user_id},
    )

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Note not found")

    return {"message": "Note deleted successfully"}


def get_all_notes(user_id):
    all_notes = notes_collection.find({"user_id":user_id})

    result = []

    for item in all_notes:
        item["_id"] = str(item["_id"])
        result.append(item)

    return result


def get_note_by_id(note_id: str,user_id):
    if not ObjectId.is_valid(note_id):
        raise HTTPException(status_code=400, detail="Invalid note ID")

    note = notes_collection.find_one(
        {"_id": ObjectId(note_id),"user_id":user_id},
    )

    if note is None:
        raise HTTPException(status_code=404, detail="Note not found")

    note["_id"] = str(note["_id"])

    return note
