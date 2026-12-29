from langchain.tools import tool
from langchain_groq import ChatGroq
from database import notes_collection
from datetime import datetime
import os
from dotenv import load_dotenv
from Services.notes_services import (
    create_note,
    toggle_pin_note,
    update_note,
    delete_note,
    get_all_notes,
    get_note_by_id
)
from model import notes_model
load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

model = ChatGroq(
    model="openai/gpt-oss-20b",
)

def search_notes(query: str,user_id:str):
    """Search Notes by it title and returns it id"""
    notes = notes_collection.find({
        "title": {
            "$regex":query,
            "$options": "i"
        },
        "user_id":user_id
    })
    result = []
    for note in notes:
        note["_id"] = str(note["_id"])
        result.append(note)
    return result 


def senf_to_llm(text:str,user_id:str):

    @tool
    def add_note(title: str, content: str):
        """Create a new note with the given title and content."""
        note = notes_model(title=title, content=content)
        return {"status": "done", "message": create_note(note,user_id)["message"]}


    @tool
    def update_note_tool(title: str, content: str):
        """Update an existing note using its title."""
        matches = search_notes(title,user_id)
        if not matches:
            return {"status": "not_found", "message": f"No note found with title '{title}'."}
        if len(matches) > 1:
            return {
                "status": "multiple_matches",
                "action": "update",
                "new_content": content,
                "matches": matches,
            }
        note_id = matches[0]["_id"]
        note = notes_model(title=matches[0]["title"], content=content)
        return {"status": "done", "message": update_note(note_id, note,user_id)["message"]}


    @tool
    def delete_note_tool(title:str):
        """Delete an existing note using its title."""
        matches = search_notes(title,user_id)
        if not matches:
            return {"status": "not_found", "message": f"No note found with title '{title}'."}
        if len(matches) > 1:
            return {
                "status": "multiple_matches",
                "action": "delete",
                "matches": matches,
            }
        note_id = matches[0]["_id"]
        return {"status": "done", "message": delete_note(note_id,user_id)["message"]}

    @tool
    def show_note(title:str):
        """Show a particular note using its title."""
        matches = search_notes(title,user_id)
        if not matches:
            return {"status": "not_found", "message": f"No note found with title '{title}'."}
        if len(matches) > 1:
            return {
                "status": "multiple_matches",
                "action": "show",
                "matches": matches,
            }
        note_id = matches[0]["_id"]
        return {"status": "done", "note": get_note_by_id(note_id,user_id)}

    tools = [
        add_note,
        update_note_tool,
        delete_note_tool,
        show_note
    ]

    model_with_tool = model.bind_tools(tools)

    response = model_with_tool.invoke(text)

    tools = [add_note, update_note_tool, delete_note_tool, show_note]
    tool_map = {t.name: t for t in tools}

    model_with_tool = model.bind_tools(tools)
    response = model_with_tool.invoke(text)

    if not response.tool_calls:
        return {"status": "done", "message": response.content}

    tool_call = response.tool_calls[0]
    selected_tool = tool_map.get(tool_call["name"])
    if not selected_tool:
        return {"status": "error", "message": "Unknown tool"}

    return selected_tool.invoke(tool_call["args"])





