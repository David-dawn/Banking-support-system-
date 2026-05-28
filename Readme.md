# Bank Support Prompt Chain

This project implements a 5-step prompt chain for a banking customer support system using JavaScript and OpenRouter API.

## Features

* Intent detection
* Category suggestion
* Best category selection
* Additional detail extraction
* Final customer response generation

## Setup

Install dependencies:

```bash
npm install
```

Create `.env`:

```env
OPENROUTER_API_KEY=your_key
MODEL_NAME=openai/gpt-4o-mini
```

## Run

```bash
node main.js "My debit card was charged twice"
```
