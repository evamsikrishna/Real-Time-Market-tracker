# MarketPulse AI

AI-powered real-time market tracker and daily finance briefing assistant.

**Live demo:** https://marketpluse-ai-two.vercel.app
**Backend API:** https://marketpulse-api-7smt.onrender.com/api/prices

## Features
- Live gold, silver (INR), USD/INR, Nifty 50 and top stocks
- Custom price alerts with BUY NOW / WAIT / SELL NOW / HOLD recommendation (trend, RSI, volatility)
- Daily Market Pulse briefing with sentiment (bullish / neutral / bearish)
- Combined insights: alerts overlapping with the daily briefing
- Live updates (Server-Sent Events), animated React dashboard

## Tech Stack
- Backend: Java 17, Spring Boot 3, Maven, JPA, H2
- Frontend: React, TypeScript, Vite, Tailwind, Framer Motion
- Data: Yahoo Finance (the same data source used by the yfinance library)
- Deploy: Render (backend), Vercel (frontend)

## How to run
Backend:

    cd marketpulse-ai
    mvn spring-boot:run

Frontend:

    cd marketpulse-ui
    npm install
    npm run dev

Open http://localhost:5173

## Note
Gold/silver INR prices are international spot converted to INR and differ from local jeweller rates.
Recommendations are rule-based, educational only, not financial advice.
