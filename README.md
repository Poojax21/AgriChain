# AgriChain

AgriChain is a local-first agricultural marketplace prototype. Farmers can create and list crop batches, buyers can browse and purchase them, and the app records batch and delivery activity across a Hardhat blockchain and a small backend indexer.

The project also includes an AI service for crop quality checks. Its catalog covers 48 crops; inspection availability depends on each crop's dataset status. The model and evaluation details are in [the AI service README](ai-service/README.md) and [the reports](ai-service/reports/).

## What’s included

- React and TypeScript web app for the marketplace, farmer, logistics, and admin views
- Solidity contracts for the AGRI token, crop batch NFTs, listings and escrow, reputation, oracle verification, disputes, and supply-chain tracking
- Express and SQLite backend for marketplace data and blockchain event indexing
- FastAPI image-verification service, a trained MobileNetV3-Small checkpoint, and a crop registry

## Run locally

You’ll need Node.js, npm, Python, and MetaMask. From the repository root:

```bash
npm install
```

Copy `.env.example` to `.env` and configure local values if needed. Keep private keys out of Git. Install the AI service dependencies and start a local Hardhat chain:

```bash
python -m pip install -r ai-service/requirements.txt
npm run chain:local
```

In a second terminal, deploy the contracts:

```bash
npm run contracts:deploy:local
```

```bash
cd ai-service
python -m uvicorn main:app --host 127.0.0.1 --port 8001
```

In two more terminals, start the backend and frontend:

```bash
npm run backend:dev
```

```bash
npm run frontend:dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:3000`). Add the Hardhat network to MetaMask with RPC `http://127.0.0.1:8545` and chain ID `31337`. Use a local Hardhat test account for the demo.

## Useful commands

```bash
npm run contracts:test      # Smart contract tests
npm run backend:test        # Backend tests
npm run frontend:build      # Type-check and build the web app
```

AI model training and dataset attribution are documented in [ai-service/README.md](ai-service/README.md) and [DATASET_ATTRIBUTION.md](DATASET_ATTRIBUTION.md). This is a development prototype; its image grades are not food-safety certification, and local demo listings are not live farm inventory.
