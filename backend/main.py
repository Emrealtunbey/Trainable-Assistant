from fastapi import FastAPI, HTTPException ,UploadFile 
import schemas
import chromadb
import uvicorn
from functions import chunk_text, embed_and_store_chunks, isValidFile

app = FastAPI()
client = chromadb.Client()
vectordb = client.get_or_create_collection("documents")

@app.post("/upload",status_code=200)
async def uploadFile(file:UploadFile ):
    
    if not isValidFile(file=file):
        raise HTTPException(status_code=400, detail="Only .txt and .md files allowed")
    
    text = (await file.read()).decode("utf-8")
    text_chunks = chunk_text(text)
    embed_and_store_chunks(text_chunks, vectordb)
    
    return {
    "status": "success",
    "filename": file.filename
    }


if __name__ == "__main__":
    uvicorn.run(app=app,host="0.0.0.0",port=8000)
