# Rachna Sagar frontend

Run the app in two VS Code terminals from the workspace root.

Terminal 1 — backend:
```powershell
python3 -m venv env
source env/bin/activate

cd backend
pip install -r requirements.txt

python run.py

```


Add your Gemini API key and a persistent, randomly generated Flask secret to `backend/.env` as `GEMINI_API_KEY=...` and `SECRET_KEY=...`. Set `SESSION_COOKIE_SECURE=true` when serving the API over HTTPS. The Gemini key stays on the server and is never sent to the browser. SQLite is the default database; set `DATABASE_URL` to use another SQLAlchemy-supported database.

Terminal 2 — frontend:
```powershell
cd frontend
npm i
npm run dev
```

Open the Vite URL shown in the second terminal. The Vite dev server proxies `/api` requests to Flask on port `5000`.

## Saving and sharing assessments

Generated assessments are saved to the backend. Open **Saved assessments** to view all sets, copy a test link, open the student workspace, or deactivate/reactivate a test. Deactivated assessments cannot be opened or submitted by students; existing attempts are retained. Students can open the `/?text=<assessment-id>` link without an account, then either complete the test online or print the paper and upload a JPG, PNG, WebP, or PDF answer sheet. Older `/?test=<assessment-id>` links continue to work.

The link uses the app's current URL, so the frontend and backend must be reachable by the students who receive it. A `localhost` link works only on the computer running the app.
