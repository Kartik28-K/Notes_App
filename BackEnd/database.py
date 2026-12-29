from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv()

client=MongoClient(os.getenv('MONGO_URL'))

db=client[os.getenv('DATABASE_NAME')]

notes_collection = db['Notes']

users_collection = db['users']
