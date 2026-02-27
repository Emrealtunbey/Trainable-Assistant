import uuid
import ollama

ollama_client = ollama.Client(host="http://localhost:11434")

def isValidFile(file):
    if not file.filename.endswith((".txt", ".md")):
        return False
    return True

def chunk_text(text):
    chunks=[]
    chunkSize = 800
    overlap = 200
    for i in range(0, len(text), chunkSize-overlap):
        chunks.append(text[i:i + chunkSize])
    return chunks

def get_embeddings(prompt : str):
    embeddings = ollama_client.embeddings(model="mxbai-embed-large",prompt=prompt)
    return embeddings["embedding"]

def embed_and_store_chunks(chunks,collection):
    embeddings=[]
    ids = [str(uuid.uuid4()) for _ in chunks]
    
    for chunk in chunks:
        embedding = get_embeddings(chunk)
        embeddings.append(embedding)

    collection.add(
        documents=chunks,
        embeddings=embeddings,
        ids=ids
    )

def embed_and_search(chunks,collection):
    query = get_embeddings(chunks)
    
    vectorSearch = collection.query(
    query_embeddings=[query],
    n_results=2)

    context = "\n".join(vectorSearch["documents"][0])
    return context

def get_model_response(prompt):
    response = ollama_client.chat(
        model="llama3.1:8b",
        messages=[{"role": "user", "content": prompt}])
    return response