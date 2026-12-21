from langchain.tools import tool
from langchain_groq import ChatGroq
import os
from dotenv import load_dotenv
from routes.notes import addNote,updateNote,delNote,ShowNote
from model import notes_model
load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

model = ChatGroq(
    model="openai/gpt-oss-20b",
)

text = "add a note title DSA , i need to revise Graphs and Dynamic Programmin"

@tool
def add_note(title:str,content:str):
    note = notes_model(title=title,content=content)
    addNote(note)

@tool
def update_note(title:str,content:str):
    pass

@tool
def delete_note(title:str):
   pass

@tool
def show_note(title:str):
    pass


tools  = [add_note,update_note,delete_note,show_note]
model_with_tool = model.bind_tools(tools)


response = model_with_tool.invoke(text)

for tool_call in response.tool_calls:

    result = ""

    if tool_call["name"] == "add_note":
        result = add_note.invoke(tool_call["args"])
    elif tool_call["name"] == "add_note":
        result = update_note.invoke(tool_call["args"])
    elif tool_call["name"] == "add_note":
        result = delete_note.invoke(tool_call["args"])
    elif tool_call["name"] == "add_note":
        result = show_note.invoke(tool_call["args"])



