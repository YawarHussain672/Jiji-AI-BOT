# Storage Sample Files

This folder contains instructions for uploading sample files to Supabase Storage.

## Setup Storage Bucket

1. Go to Supabase Dashboard → Storage
2. Create a new bucket called `learning-resources`
3. Set it to **Private** (not public)
4. Create a folder called `sample/`

## Upload Sample Files

Upload the following files to `learning-resources/sample/`:

### 1. Sample PPT File
- **Filename:** `intro-rag.pptx`
- You can create a simple PowerPoint with:
  - Title: "Introduction to RAG"
  - A few slides about Retrieval-Augmented Generation

### 2. Sample Video File
- **Filename:** `rag-explained.mp4`
- You can use any short video or placeholder
- Alternatively, create a simple screen recording

### 3. Additional Files (Optional)
- `llm-intro.pptx` - Introduction to LLMs
- `prompt-engineering.mp4` - Prompt engineering video

## Verify Setup

After uploading, verify the files are accessible:

1. In Supabase Dashboard → Storage → learning-resources
2. You should see: `sample/intro-rag.pptx`, `sample/rag-explained.mp4`, etc.
3. The backend will generate signed URLs for authenticated users

## Notes

- Files are private and require authentication to access
- The backend generates temporary signed URLs (1 hour expiry)
- RLS policy ensures only authenticated users can access files
