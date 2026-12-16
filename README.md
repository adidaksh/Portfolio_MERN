# Neon Portfolio (MERN)

## Chahiye
- Node.js 22.12 ya naya
- MongoDB: apne computer par MongoDB Community, ya free MongoDB Atlas cluster

## Chalane ke steps
1. Is folder mein terminal kholo: `npm run setup`
2. `server/.env.example` ki copy banao aur naam rakho `server/.env`
3. `.env` mein bharo:
   - `MONGO_URI` (Atlas ho to uski connection string)
   - `ADMIN_PASSWORD` (8+ characters)
   - `JWT_SECRET` (32+ random characters)
4. Terminal 1: `npm run server`
5. Terminal 2: `npm run client`
6. Website: http://localhost:5173 , Admin: http://localhost:5173/admin

## Apni details
- Naam, skills, experience, links: `client/src/data.js`
- Projects: admin panel se (pehle 3 sample projects apne aap bante hain)
- Resume: `client/public/resume.pdf` banao aur `data.js` mein `resumeUrl: '/resume.pdf'`
- Colors: `client/src/styles.css` ki pehli line, globe ke colors `Globe.jsx` mein

## Contact form
Messages MongoDB mein save hote hain aur admin panel mein dikhte hain.
Email par bhi chahiye to `.env` mein `SMTP_USER`, `SMTP_PASS` (Gmail App Password), `MAIL_TO` bharo.

## Deploy (jaise Render par, MongoDB Atlas ke saath)
- Build command: `npm run setup && npm run build`
- Start command: `npm start`
- Environment variables: `.env` wali values hosting dashboard mein daalo

## Deploy se pehle check karo
- [ ] Contact form se message bhejo, admin mein dikhna chahiye
- [ ] Admin se project add, edit, delete karo
- [ ] Phone par website kholo
- [ ] Sample naam, numbers aur projects hata do
