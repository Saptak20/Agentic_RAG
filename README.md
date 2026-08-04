# 🤖 Agentic RAG

<div align="center">

### AI-Powered Document Intelligence Platform
#### *Building the Foundation for a Production-Ready Agentic AI System*

Upload documents, build a semantic knowledge base, and chat with your files using Retrieval-Augmented Generation (RAG), Google Gemini, and ChromaDB.

---

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)]()
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)]()
[![FastAPI](https://img.shields.io/badge/FastAPI-Latest-009688?logo=fastapi)]()
[![Python](https://img.shields.io/badge/Python-3.12-blue?logo=python)]()
[![Gemini](https://img.shields.io/badge/Google-Gemini%202.5%20Flash-blue?logo=google)]()
[![ChromaDB](https://img.shields.io/badge/Vector%20DB-ChromaDB-orange)]()
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-38BDF8?logo=tailwindcss)]()
[![Vercel](https://img.shields.io/badge/Frontend-Vercel-black?logo=vercel)]()
[![Render](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render)]()

---

🌐 **Live Demo:** https://agentic-rag-teal.vercel.app
⚡ **Backend:** https://dashboard.render.com/web/srv-d9ocmktbedkc73arotb0
📂 **GitHub Repository:** https://github.com/Saptak20/Agentic_RAG

</div>

---

# 📖 Overview

Agentic RAG is a modern AI-powered Document Intelligence platform that enables users to upload documents, automatically transform them into a searchable vector database, and interact with them through natural language conversations.

Instead of relying on the language model's general knowledge, the system retrieves the most relevant document chunks using semantic search and provides grounded answers backed by citations.

Unlike a traditional chatbot, every response is generated from retrieved document context, making answers significantly more reliable, transparent, and explainable.

---

# 🎯 Current Project Status

> **Milestone 1 — Production RAG Platform ✅**

The current version focuses on building a production-quality Retrieval-Augmented Generation system with cloud deployment and an enterprise-inspired user experience.

This release includes:

- Cloud deployment on Vercel + Render
- Document ingestion pipeline
- Semantic vector search
- ChromaDB integration
- Google Gemini integration
- Source-grounded responses
- Context inspection
- Agent reasoning timeline
- Responsive UI
- Light/Dark theme
- Apple-inspired Glassmorphism interface

---

# 🚀 Vision

This repository is **not intended to stop at being a RAG application.**

The long-term objective is to evolve this project into a complete **Agentic AI Platform** capable of planning, reasoning, tool usage, autonomous workflows, memory, and multi-agent collaboration.

Current roadmap:

```

Document Chat

↓

Retrieval-Augmented Generation (Current)

↓

Planning Agent

↓

Tool Calling

↓

Long-Term Memory

↓

Multi-Agent Collaboration

↓

Workflow Automation

↓

Enterprise Agentic AI Platform

```

---

# ✨ Current Features

## 📄 Document Processing

- Upload PDF documents
- Upload TXT documents
- Upload CSV documents
- Automatic text extraction
- Intelligent chunk generation
- Vector embedding generation
- ChromaDB vector storage

---

## 🔍 Retrieval-Augmented Generation

- Semantic similarity search
- Top-K document retrieval
- Context-aware prompting
- Grounded AI responses
- Source citation
- Retrieved context inspection
- Hallucination reduction

---

## 🤖 AI Capabilities

- Google Gemini Flash integration
- Context-aware answering
- Multi-document retrieval
- Technical document explanation
- Research paper summarization
- Citation-based responses
- Markdown rendering
- Mathematical expression rendering (KaTeX)

---

## 🎨 Modern User Experience

- Apple-inspired Glassmorphism UI
- Light Theme
- Dark Theme
- Responsive Design
- Desktop Support
- Tablet Support
- Mobile Support
- Smooth animations
- Interactive onboarding
- Knowledge Base Dashboard
- Upload Queue
- Reasoning Timeline

- ---

# 🏗️ System Architecture

The application follows a modern cloud-native architecture that separates the frontend, backend, vector database, and Large Language Model into independent layers.

```text
                        ┌────────────────────────────┐
                        │        User Browser        │
                        └─────────────┬──────────────┘
                                      │
                                      ▼
                     ┌─────────────────────────────────┐
                     │      Next.js Frontend           │
                     │      (Hosted on Vercel)         │
                     └─────────────┬───────────────────┘
                                   │ REST API
                                   ▼
                     ┌─────────────────────────────────┐
                     │        FastAPI Backend          │
                     │      (Hosted on Render)         │
                     └─────────────┬───────────────────┘
                                   │
              ┌────────────────────┴────────────────────┐
              │                                         │
              ▼                                         ▼
     ┌──────────────────┐                     ┌──────────────────┐
     │    ChromaDB      │                     │ Google Gemini API│
     │ Vector Database  │                     │ Gemini Flash     │
     └──────────────────┘                     └──────────────────┘
```

---

# 🧠 AI Pipeline

Every user query follows a Retrieval-Augmented Generation workflow.

```text
Upload Document
       │
       ▼
Text Extraction
       │
       ▼
Document Chunking
       │
       ▼
Embedding Generation
       │
       ▼
Store in ChromaDB
       │
       ▼
──────────────────────────────────────────────
                User asks a question
──────────────────────────────────────────────
       │
       ▼
Generate Query Embedding
       │
       ▼
Semantic Similarity Search
       │
       ▼
Retrieve Top-K Chunks
       │
       ▼
Build Grounded Prompt
       │
       ▼
Google Gemini Flash
       │
       ▼
Grounded AI Response
       │
       ▼
Display:
• Answer
• Sources
• Retrieved Context
• Reasoning Timeline
```

---

# ⚙️ Tech Stack

## 🎨 Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Framer Motion
- Zustand
- React Markdown
- KaTeX
- Lucide React

---

## ⚡ Backend

- FastAPI
- Python
- Uvicorn

---

## 🤖 Artificial Intelligence

- Google Gemini Flash
- Retrieval-Augmented Generation (RAG)
- Semantic Search
- Embedding Generation
- Prompt Engineering

---

## 🗄️ Vector Database

- ChromaDB

---

## ☁️ Deployment

### Frontend

- Vercel

### Backend

- Render

---

## 🛠️ Development

- Git
- GitHub
- VS Code
- Conda
- npm

---

# 📂 Project Structure

```text
Agentic_RAG/

├── frontend/
│
│   ├── app/
│   │
│   ├── components/
│   │
│   ├── lib/
│   │
│   ├── public/
│   │
│   └── styles/
│
├── api_server.py
│
├── chroma_db/
│
├── uploads/
│
├── temp_uploads/
│
├── requirements.txt
│
├── package.json
│
├── README.md
│
└── .env.example
```

> **Note:** The folder structure may evolve as the project grows and new Agentic AI capabilities are added.

---

# 🔄 Current Workflow

## Step 1

Upload one or more supported documents.

Supported formats:

- PDF
- TXT
- CSV

---

## Step 2

The backend automatically:

- Extracts text
- Splits documents into chunks
- Generates embeddings
- Stores vectors inside ChromaDB

---

## Step 3

Ask questions in natural language.

Examples:

- Summarize this document.
- Explain this concept.
- Compare two sections.
- What are the key findings?

---

## Step 4

The system:

- Searches the vector database
- Retrieves the most relevant chunks
- Builds a grounded prompt
- Sends context to Gemini Flash

---

## Step 5

The frontend displays:

- AI-generated answer
- Source citations
- Retrieved context
- Reasoning timeline

ensuring responses remain transparent and explainable.
