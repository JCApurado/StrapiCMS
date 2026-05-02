# Hobby CMS Frontend (Next.js)

## Environment

Create `.env.local`:

- `NEXT_PUBLIC_STRAPI_URL=http://localhost:1337`

## Run

```bash
npm install
npm run dev
```

## Deploy (Vercel)

- Set the Vercel **Root Directory** to `frontend/`
- Add env var `NEXT_PUBLIC_STRAPI_URL` pointing to your deployed Strapi URL
