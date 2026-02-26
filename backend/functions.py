import uuid
import ollama


def isValidFile(file):
    if not file.filename.endswith((".txt", ".md")):
        return False
    return True

def chunk_text(text):
    chunks=[]
    chunkSize = 700
    overlap = 200
    for i in range(0, len(text), chunkSize-overlap):
        chunks.append(text[i:i + chunkSize])
    return chunks

def embed_and_store_chunks(chunks,collection):
    embeddings=[]
    ids = [str(uuid.uuid4()) for _ in chunks]
    
    for chunk in chunks:
        response = ollama.embeddings(
            model="mxbai-embed-large",
            prompt=chunk
        )
        embeddings.append(response["embedding"])

    collection.add(
        documents=chunks,
        embeddings=embeddings,
        ids=ids
    )