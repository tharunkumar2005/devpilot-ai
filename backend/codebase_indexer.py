
import chromadb
from sentence_transformers import SentenceTransformer


# Initialize the embedding model
embedding_model = SentenceTransformer(
    "all-MiniLM-L6-v2"
)

# Initialize ChromaDB
client = chromadb.PersistentClient(
    path="./chroma_db"
)

collection = client.get_or_create_collection(
    name="devpilot_codebase"
)


def split_code_into_chunks(content, chunk_size=40):
    """Split source code into smaller line-based chunks."""

    lines = content.splitlines()
    chunks = []

    for start in range(0, len(lines), chunk_size):
        chunk = "\n".join(
            lines[start:start + chunk_size]
        )

        if chunk.strip():
            chunks.append(chunk)

    return chunks


def index_repository(files, repo_name):
    """Convert repository files into searchable embeddings."""

    documents = []
    metadatas = []
    ids = []

    for file_index, file in enumerate(files):
        chunks = split_code_into_chunks(
            file["content"]
        )

        for chunk_index, chunk in enumerate(chunks):
            documents.append(chunk)

            metadatas.append({
                "repository": repo_name,
                "file_path": file["path"],
                "chunk_index": chunk_index
            })

            ids.append(
                f"{repo_name}_{file_index}_{chunk_index}"
            )

    if not documents:
        return 0

    embeddings = embedding_model.encode(
        documents
    ).tolist()

    # Replace previous indexed content for this repository
    existing = collection.get(
        where={"repository": repo_name}
    )

    if existing["ids"]:
        collection.delete(ids=existing["ids"])

    collection.add(
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas,
        ids=ids
    )

    return len(documents)


def search_codebase(question, repo_name, results_count=5):
    """Find code chunks relevant to a question."""

    question_embedding = embedding_model.encode(
        [question]
    ).tolist()

    results = collection.query(
        query_embeddings=question_embedding,
        n_results=results_count,
        where={"repository": repo_name}
    )

    return results
