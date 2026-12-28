# Farm Mart

Farmers publish livestock and farm produce with an asking price in USD. Livestock is priced per animal, and farmers choose a selling unit for produce. Buyers can search and filter the Store as guests, then use the public email or phone number on a listing to contact the farmer.

The frontend implements the FarmMart patterns from [DESIGN.md](DESIGN.md) and uses self-hosted Inter as the open-source substitute for SoDoSans.

## Run locally

Use Node.js 22 and Python 3.11. Set up the Flask backend in [farm_mart_backend](farm_mart_backend/README.md), then start it on port 4000. The commands below use PowerShell from the frontend directory.

```powershell
npm ci
uv venv --python 3.11 farm_mart_backend/.venv
uv pip install --python farm_mart_backend/.venv/Scripts/python.exe -r farm_mart_backend/requirements.txt
& farm_mart_backend/.venv/Scripts/python.exe farm_mart_backend/server/app.py
```

In a second terminal, run `npm start` and open [localhost:3000](http://localhost:3000). React forwards API requests to Flask. To serve the built frontend and API together, run `npm run build` and open [127.0.0.1:4000](http://127.0.0.1:4000).

New farmers can register from the Farmer Dashboard. Existing Flask users can log in with their account and add a farm name before publishing. Farmers can remove their own listings from the dashboard when stock is unavailable.

## Verify

```powershell
& farm_mart_backend/.venv/Scripts/python.exe -m unittest discover -s farm_mart_backend/server -p test_marketplace.py
npm run build
```
