# People Desk frontend

Start the FastAPI backend from the `emp_cloud` directory:

```sh
./venv/bin/uvicorn main:app --reload --port 9999
```

In another terminal, start the frontend from this directory:

```sh
npm install
npm run dev
```

Open the URL printed by Vite. Its development proxy forwards `/api` requests to `http://127.0.0.1:9999`. Set `VITE_API_TARGET` before starting Vite to use a different backend address.

For a production build, run `npm run build`. Configure a reverse proxy for `/api` or set `VITE_API_URL` to the backend URL at build time; a direct backend URL also requires an appropriate `CORS_ORIGINS` setting on FastAPI.