# 🎓 Vidya Educational LLM (`vidya-educational-llm`)

<p align="center">
  <strong>An Open-Source Multilingual NCERT-Focused Educational AI Companion for 11 Indian Languages</strong>
</p>

<p align="center">
  <a href="https://vidya-edu.vercel.app/"><img src="https://img.shields.io/badge/%F0%9F%9A%80%20Live%20Demo-vidya--educational--llm.vercel.app-black.svg?style=for-the-badge" alt="Live Demo"></a>
</p>

<p align="center">
  <a href="https://vidya-edu.vercel.app/"><img src="https://img.shields.io/badge/Try%20Vidya-Live%20on%20Vercel-000000?logo=vercel" alt="Vercel"></a>
  <a href="https://huggingface.co/spaces/vedantjadhav701/Vidya-4B-v1"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Space-yellow.svg" alt="Hugging Face Space"></a>
  <a href="https://huggingface.co/vedantjadhav701/edu-qwen-1.7b-merged"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Model-blue.svg" alt="Hugging Face Model"></a>
  <a href="#-benchmarks"><img src="https://img.shields.io/badge/GSM8K--Indic-82.0%25-brightgreen.svg" alt="GSM8K-Indic 82.0%"></a>
  <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Frontend-Next.js%2016-black?logo=next.js" alt="Next.js"></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38bdf8?logo=tailwind-css" alt="Tailwind CSS"></a>
  <a href="https://pytorch.org"><img src="https://img.shields.io/badge/Framework-PyTorch-ee4c2c?logo=pytorch" alt="PyTorch"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License"></a>
  <a href="#-contributing"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome"></a>
</p>

<p align="center"><em>Developed by <strong>Vedant Jadhav</strong></em></p>

---

## 🌟 Overview

**Vidya Educational LLM** (`vidya-educational-llm`) is a state-of-the-art, open-source educational artificial intelligence ecosystem designed to democratize high-quality learning materials for students across India. 

Powered by a fine-tuned 1.7B parameter model (`vedantjadhav701/edu-qwen-1.7b-merged`), Vidya provides step-by-step explanations for **Science**, **Mathematics**, and **NCERT curricula** in **11 Indian languages**, featuring zero forced translation, interactive client-side mathematical graphing, and real-time visual reference fetching.

---

## ✨ Key Features

- 🇮🇳 **11 Supported Indian Languages**: Native fluency in **English, Hindi, Marathi, Tamil, Telugu, Bengali, Gujarati, Kannada, Malayalam, Punjabi, and Maithili**.
- 🎯 **Language Purity & Zero Fallback**: Answers strictly in the user's language without defaulting to Hindi.
- 📐 **Math & Science Precision**: LaTeX math rendering powered by KaTeX ($A = l \times w$) and step-by-step problem verification.
- 📊 **Interactive Canvas Graphing**: Safe client-side mathematical graph plotting (e.g., $y = x^2$, $\sin(x)$) without server-side compute overhead.
- 🖼️ **Visual Reference Panel**: Auto-fetches educational diagrams and images directly from Wikipedia API based on lesson context.
- ⚡ **ZeroGPU Cloud Backend**: Deployed on Hugging Face Spaces with dynamic GPU allocation.
- 🚫 **Clean Output (No CoT Leakage)**: Reasoning tokens (`<think>`) are filtered out for clear, concise student-facing answers.

---

## 🏆 Benchmarks

Vidya-4B v1 was evaluated zero-shot on six public benchmarks (256,630 questions across 10 Indian languages and English) with lm-evaluation-harness 0.4.13, alongside Indian and open models of up to 4B parameters run with the same setup. Accuracy (%), averaged across languages:

| Benchmark | Vidya-4B v1 | Sarvam-1 (2B) | Param-1-2.9B-Instruct | Qwen3.5-4B | Gemma 3 4B | Llama 3.2 3B |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| GSM8K-Indic (maths) | **82.0** | — | 7.9 | 77.4 | 67.9 | 41.9 |
| MILU | **52.6** | 42.5 | 29.0 | 49.4 | 44.0 | 36.7 |
| MMLU-Indic | **50.2** | 42.9 | 28.8 | 47.2 | 42.2 | 36.5 |
| Belebele (reading) | **74.6** | 54.1 | 29.5 | 67.6 | 61.4 | 47.9 |
| ARC-Challenge-Indic | **39.1** | 38.7 | 28.4 | 37.0 | 36.2 | 30.0 |
| IndicParam | **33.7** | 28.8 | 25.1 | 29.2 | 29.5 | 27.1 |

Vidya-4B is built on Gemma 4 E4B-it and fine-tuned for step-by-step NCERT tutoring; on 1,757 unseen NCERT questions, fine-tuning raised correct answers from 70.6% to 73.7% (p < 0.01). Sarvam-1 is a base model, so it is not scored on maths; Param-1 covers English and Hindi only.

--- | :--- | :---: | :---: | :---: |
| **Overall** | Aggregate (64 Items) | **93.3%** | `9.33 / 10` | 🟢 Outstanding |
| **Languages** | English | **97.5%** | `9.75 / 10` | 🟢 Exceptional |
| | Marathi | **95.0%** | `9.50 / 10` | 🟢 Exceptional |
| | Hindi, Maithili, Tamil, Urdu | **92.5%** | `9.25 / 10` | 🟢 High Accuracy |
| | Telugu, Bengali | **91.9%** | `9.19 / 10` | 🟢 High Accuracy |
| **STEM Domains** | Chemistry 🧪 | **99.4%** | `9.94 / 10` | 🟢 Near Perfect |
| | Physics ⚛️ | **95.6%** | `9.56 / 10` | 🟢 Exceptional |
| | Biology 🧬 | **95.6%** | `9.56 / 10` | 🟢 Exceptional |
| | Mathematics 📐 | **82.5%** | `8.25 / 10` | 🟡 Good Reasoning |

📖 **For full evaluation methodology, failure analysis, and sample outputs, read the full report:** [**`local/benchmarks/VIDYA_BENCHMARK.md`**](local/benchmarks/VIDYA_BENCHMARK.md)

---

## 🏛️ System Architecture

```mermaid
graph TD
    A["Student / User"] -->|"Next.js App Router UI"| B["Vercel / Frontend"]
    B -->|"Wikipedia REST API"| C["Visuals & Reference Panel"]
    B -->|"HTML5 Canvas Engine"| D["Client-Side Math Plotter"]
    B -->|"Gradio Client API"| E["Hugging Face Space"]
    E -->|"ZeroGPU Acceleration"| F["Vidya 1.7B Model"]
    F -->|"Inference Output"| B
```

---

## 📚 Supported Languages & Writing Systems

| Language | Script | Language | Script |
| :--- | :--- | :--- | :--- |
| **English** | Latin | **Hindi** | Devanagari |
| **Marathi** | Devanagari | **Maithili** | Devanagari |
| **Tamil** | Tamil | **Telugu** | Telugu |
| **Bengali** | Bengali | **Gujarati** | Gujarati |
| **Kannada** | Kannada | **Malayalam** | Malayalam |
| **Punjabi** | Gurmukhi | | |

---

## 📁 Repository Structure

```
vidya-educational-llm/
├── frontend-nextjs/           # Production Next.js 16 App Router UI
│   ├── app/                   # App Router pages & API routes (/api/image)
│   ├── components/            # React Chat & Visuals UI components
│   └── lib/                   # HF Gradio client, math parser & image helpers
├── backend-huggingface/       # Hugging Face ZeroGPU Space deployment files
│   ├── app.py                 # Gradio ChatInterface backend
│   └── src/                   # Model loader, system prompt & generation engine
├── webapp/                    # Legacy standalone reference webapp
├── folder-stucture.md         # Backend architecture specification
└── frontend_plan.md           # Next.js frontend migration specification
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher

### 1. Clone the Repository
```bash
git clone https://github.com/VedantJadhav701/vidya-educational-llm.git
cd vidya-educational-llm/frontend-nextjs
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create `.env.local`:
```env
NEXT_PUBLIC_HF_SPACE_ID=vedantjadhav701/Vidya-4B-v1

# Optional: Hugging Face token for higher ZeroGPU quota (server-side only)
HF_TOKEN=

# Optional but recommended in production: shared rate-limit store.
# Without it, limits are kept in memory per serverless instance.
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Optional limits (defaults shown)
VIDYA_MAX_REQUESTS_PER_WINDOW=8
VIDYA_MAX_TOTAL_TOKENS_PER_WINDOW=6000
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to interact with Vidya.

---

## 🧪 Production Build & Linting

```bash
# Run ESLint validation
npm run lint

# Compile optimized Next.js build
npm run build
```

---

## 🤝 Contributing

We welcome contributions from developers, educators, researchers, and open-source enthusiasts!

### How You Can Contribute:
1. 🐛 **Report Bugs**: Open an issue detailing step-by-step reproduction steps.
2. 💡 **Feature Requests**: Propose new educational tools, visual tools, or language enhancements.
3. 📝 **Improve Prompts**: Enhance system prompts in `backend-huggingface/src/prompts.py` for even higher pedagogical accuracy.
4. 🎨 **UI Component Enhancements**: Contribute to `frontend-nextjs/components/`.

### Contribution Steps:
```bash
# 1. Fork the Project
# 2. Create your Feature Branch
git checkout -b feature/AmazingEducationalFeature

# 3. Commit your Changes
git commit -m "Add AmazingEducationalFeature"

# 4. Push to Branch
git push origin feature/AmazingEducationalFeature

# 5. Open a Pull Request
```

Please make sure `npm run lint` and `npm run build` pass clean before submitting a PR.

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<p align="center">
  Made with ❤️ for Students and Educators across India 🇮🇳
</p>
