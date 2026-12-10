# 🧭 Wealth Meridian — AI Irish Tax & Wealth Co-Pilot (Phase 1 MVP)

> **A 0-to-1 FinTech & AI Product Initiative built for retail investors in the Republic of Ireland.**

🔗 **Live Product:** [https://wealth-meridian-copilot-llhtd35m6-wealth-meridian.vercel.app/](https://wealth-meridian-copilot-llhtd35m6-wealth-meridian.vercel.app/)  
📄 **Product Requirements Document (PRD):** `[https://drive.google.com/file/d/1yzDrwCFNGRUIvJSwKaDS2vbPVLLKjBpd/view?usp=sharing]`  
👤 **Product Lead:** Manish Sahni

---

## 🎯 Problem Statement
Retail investors in Ireland face high friction navigating domestic investment taxes—specifically the **8-year Deemed Disposal rule on ETFs**, **Capital Gains Tax (CGT) €1,270 annual exemption**, **FIFO share-matching rules**, and **DIRT**. Generic LLMs (ChatGPT/Gemini) frequently hallucinate outdated tax rates or conflate UK tax wrappers (ISAs) with Irish Revenue rules.

## 📊 User Discovery & Data-Backed Scope Decisions
Primary discovery polling conducted within **The Wealth Meridian** retail investor community in Ireland (`N = 10` responses) validated feature prioritization:
* **60% (6 votes):** *Irish Tax Rules & Hacks* — Prioritized as **P0 Core MVP**.
* **20% (2 votes):** *Crisp Market & Risk Alerts* — Deferred to Phase 2.
* **20% (2 votes):** *Monthly Cashflow Optimization* — Added to v1.1 scope.
* **0% (0 votes):** *PRSA / Pension Blueprint* — **Deprioritized** from Phase 1 based on zero user demand.

---

## 🚀 Phase 1 MVP Features
1. **AI Irish Tax Q&A Co-Pilot (RAG-Grounded):** Answers queries on Irish ETF Exit Tax, CGT exemptions, FIFO share matching, and Crypto tax with Revenue rule citations and non-advisory disclaimers.
2. **Irish Tax & FIRE Wealth Simulator:** Interactive slider model comparing post-tax compounding drag across ETFs (8-year Deemed Disposal), Direct Equities/Investment Trusts (CGT), and High-Yield Savings (DIRT).
3. **1-Click Response Telemetry:** Thumbs-up / thumbs-down feedback loop on AI answers to track helpfulness (`Target: ≥ 85%`).
4. **v1.1 Cashflow & Surplus Forecaster *(In Progress)*:** Client-side browser tool using exponential smoothing to forecast next-month expenses and investable surplus with zero server-side PII storage.

---

## 🧠 AI Architecture & Guardrails
* **Retrieval-Augmented Generation (RAG):** Grounded in Irish Revenue Tax & Duty Manuals (CGT Part 19, Section 747B Offshore Funds) to eliminate cross-jurisdiction hallucinations.
* **LLM Evals:** Benchmarked against a 25-case Irish retail tax golden dataset (`≥ 96%` factual faithfulness, `100%` disclaimer compliance).
* **Regulatory & GDPR Compliance:** Built as a non-advisory educational modeling tool (Central Bank of Ireland compliant) with zero PII/account storage.

---

## 🛠️ Tech Stack
* **Frontend & Hosting:** React, TypeScript, Tailwind CSS (Deployed via Bolt Host)
* **Product & AI Design:** RAG Prompt Architecture, Client-Side Financial Modeling, MoSCoW Prioritization
