# MarketPulse AI

An AI-powered real-time market tracker and daily finance briefing web app.

## How to run
1. Ensure you have Java 17 and Maven installed.
2. From the root directory (where pom.xml is), run the backend application:
   ```bash
   mvn spring-boot:run
   ```
3. The API will start on port 8080. You can check the health status at:
   http://localhost:8080/api/health

**Note**: Market data is fetched from Yahoo Finance (the same data source used by the yfinance library). No Python is required for this backend.
