# Optical Backend (SQLite + Express + Prisma)

## Deploy on Render (Free)
1. Push this repo to GitHub.
2. Create new Web Service on Render → connect repo.
3. Set Build Command:
   ```
   npm install && npx prisma generate && npx prisma migrate deploy
   ```
4. Set Start Command:
   ```
   npm start
   ```
5. Add env var: `JWT_SECRET=supersecretkey`
6. Deploy.

## Test
- Health: GET /api/health
- Login: POST /api/auth/login { "username":"admin", "password":"admin123" }
- Brands: GET /api/brands (after login with token)
