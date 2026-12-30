# Farm Mart

Farmers publish livestock and farm produce with an asking price in USD. Livestock is priced per animal, and farmers choose a selling unit for produce. Buyers can search and filter the Store as guests, then use the public email or phone number on a listing to contact the farmer.

The frontend implements the FarmMart patterns from [DESIGN.md](DESIGN.md) and uses self-hosted Inter as the open-source substitute for SoDoSans.

## Run locally

Use Node.js 22.13 or later and keep `farm_mart_backend` next to this repository. Follow the backend setup instructions, activate its Python environment, and run `npm run server` from the frontend directory to start Flask on port 4000. Run these commands in a second terminal from the frontend directory.

```powershell
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). React forwards API requests to Flask.

Run `npm run test:server` from the frontend directory with the backend Python environment active to run the Flask marketplace tests.

New farmers can register from the Farmer Dashboard. Existing Flask users can log in with their account and add a farm name before publishing. Farmers can remove their own listings from the dashboard when stock is unavailable.

## Deploy to Vercel

1. Import this frontend repository into Vercel and leave **Root Directory** at the repository root. `vercel.json` selects Create React App and builds into `build/`.
2. The API route points to the Flask deployment at `https://farmmart.onrender.com`. Update the destination in `vercel.json` if the backend moves.
3. Deploy or redeploy the frontend. Open `/store` and refresh a listing detail page to check React routing. Check that `/api/listings` returns JSON and that a farmer can sign in and load the dashboard.

Vercel forwards `/api` requests to Flask on the same browser origin as the frontend, so existing session requests and relative API URLs use the same paths as in local development.

## Super admin dashboard

Open `/admin` on the frontend and sign in with an existing account that was granted super-admin access in Flask. Prepare the backend schema and deploy the updated backend before publishing the frontend admin page. Accounts can be granted or revoked with the backend `super-admin` CLI command.
