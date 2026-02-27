from fastapi import FastAPI, HTTPException ,UploadFile 
from fastapi.middleware.cors import CORSMiddleware
import schemas
import chromadb
from chromadb.config import Settings
import uvicorn
from functions import chunk_text, embed_and_search, embed_and_store_chunks, get_model_response, isValidFile

app = FastAPI()

CORSOrigins = [
    "http://localhost:5173"
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORSOrigins, 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


client = chromadb.Client(Settings(
    persist_directory="./chroma_data",
    is_persistent=True))
vectordb = client.get_or_create_collection("documents")

@app.post("/upload",status_code=200)
async def uploadFile(file:UploadFile ):
    if not isValidFile(file=file):
        raise HTTPException(status_code=400, detail="Only .txt and .md files allowed")
    
    text = (await file.read()).decode("utf-8")
    textChunks = chunk_text(text)
    embed_and_store_chunks(textChunks, vectordb)
    
    return {
    "status": "success",
    "filename": file.filename
    }

@app.post("/ask",status_code=200)
async def askQuestion(request:schemas.userInput):
    context=embed_and_search(request.userInput,vectordb)
    prompt = f"Answer only using context. Strictly say I don't know if you don't have it in context. Context: {context} Question: {request.userInput}"
    modelResponse = get_model_response(prompt)
    return {
    "answer": modelResponse["message"]["content"],
    "context chunk": context
    }

if __name__ == "__main__":
    uvicorn.run(app=app,host="0.0.0.0",port=8000)
