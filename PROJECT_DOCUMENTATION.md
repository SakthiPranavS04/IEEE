# IEEE KEC Student Branch — Project & Upgrade Documentation

> **Purpose:** Hand-off and technical reference for developers and AI agents working on the **IEEE Kongu Engineering College Student Branch** platform. Read this before modifying routes, schemas, API endpoints, authentication, or deployment configuration.

---

## 1. Repository Layout & Deployment Topology

This repository is a **3-service monorepo** configured in [`vercel.json`](vercel.json):

| Service | Root Directory | Framework / Runtime | URL / Rewrite |
| :--- | :--- | :--- | :--- |
| **Public Website** (`frontend`) | `public-website/` | React 19 + Vite 8 | `/(.*)` |
| **Admin Panel** (`admin`) | `admin-panel/` | React 19 + Vite 8 (`base: '/admin/'`) | `/admin` and `/admin/(.*)` |
| **Backend API** (`backend`) | `backend/` | Node.js (ESM) + Express 4 + Mongoose 8 | `/api/(.*)` -> `backend/server.js` |

> **Important Note on Root `src/`:**  
> The repository root (`d:/IEEE/src/`) also contains a mirrored Vite app (`package.json` at root) that includes the public pages plus `/admin`. When updating shared public website files in `public-website/src/`, **keep `src/` synchronized** (or verify whether your deployment/local workflow builds from `public-website/` or root) so both builds remain consistent.

---

## 2. Tech Stack & Local Build Commands

- **Frontend (`public-website` & `admin-panel`)**:
  - `react` `^19.2.6`, `react-dom` `^19.2.6`
  - `react-router-dom` `^7.15.1`
  - `lucide-react` `^1.17.0`
  - `vite` `^8.0.12`, `@vitejs/plugin-react` `^6.0.1`
- **Backend (`backend`)**:
  - `express` `^4.19.2`, `mongoose` `^8.4.1`, `dotenv` `^16.4.5`
  - Security & Middleware: `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`, `xss-clean`, `jsonwebtoken`, `bcryptjs`
  - Integrations: `multer`, `googleapis`

### Verified Build & Check Commands (Windows / PowerShell)
If standard `npm run build` hits memory allocation limits on Windows, pass an explicit Node heap limit:

```powershell
# Public Website build
cd public-website
node --max-old-space-size=4096 ./node_modules/vite/bin/vite.js build

# Admin Panel build (note base: '/admin/' in admin-panel/vite.config.js)
cd ..\admin-panel
node --max-old-space-size=4096 ./node_modules/vite/bin/vite.js build

# Root app build
cd ..
node --max-old-space-size=4096 ./node_modules/vite/bin/vite.js build

# Backend syntax check
node --check backend/server.js
```

---

## 3. Public Website Architecture (`public-website/`)

### API Base URL Resolution (`public-website/src/services/api.js`)
```js
const API = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');
```
- In local development, it targets `http://localhost:5000/api`.
- In production (Vercel), it defaults to `/api`, which `vercel.json` rewrites to `backend/server.js`.

### Public Routes (`public-website/src/App.jsx`)
- `/` — `Home`
- `/about`, `/about/ieee`, `/about/kvitt`, `/about/kec`, `/about/kec-src`, `/about/ieee-kec-sb`, `/about/kec-sps`, `/about/kec-wie`
- `/events/upcoming`, `/events/past` — `Events`
- `/achievements` — `Achievements`
- `/membership`, `/request/forms`, `/request/:slug` — `RequestFormPage` / `RequestFormsListing`
- `/execomm`, `/execomm/faculties`, `/execomm/students`, `/faculties`, `/committee`
- `/execomm/ap-s`, `/execomm/computer-society`, `/execomm/wie`, `/execomm/ras`, `/execomm/pes`, `/execomm/comsoc` (plus `/execcomm/*`, `/excomm/*`, `/execomm/:societyId` fallbacks)
- `/media`, `/media/gallery`, `/media/news`, `/media/newsletters` — `Media`
- `/documents` — `Documents`
- `/contact` — `Contact`

### Database Connections by Page
- **`Home.jsx`**: Fetches `/api/settings` (supports both `ieee_*` prefixed and non-prefixed DB keys: `memberCount`/`ieee_member_count`, `eventsCount`/`ieee_events_count`, `awardsCount`/`ieee_awards_count`, `papersCount`/`ieee_papers_count`, `mission`/`ieee_mission`, `vision`/`ieee_vision`, `heroImages`/`ieee_hero_images`, `aboutImage`/`ieee_about_image`, `impactStats`/`ieee_impact_stats`, `testimonials`/`ieee_testimonials`), `/api/announcements` (filtered via `isAnnouncementActive`), `/api/events` (highlighted events filtered via `isValidDatabaseEvent`), and `/api/societies`.
- **`Events.jsx`**: Fetches `/api/events` and `/api/settings` (`ieee_events_stats_v1`, `ieee_events_philosophy_v1`, `ieee_event_highlights_v1`). Filters invalid/placeholder DB entries via `isValidDatabaseEvent` and computes Upcoming vs Past using real current dates via `parseDateSafe` / `isEventCompleted` in `utils/dbHelpers.js`. Renders `banner`/`highlightImage`, `society`/`tag`, registration `link`, loading/error(+Retry)/empty states.
- **`Media.jsx`**: Fetches `/api/gallery`, `/api/newsletters`, `/api/research`, and `/api/videos`. Associates each gallery album with its society and color via `resolveGallerySociety` (`society` and `societyColor` fields on `Gallery`, or inferred from `category`/`title`). Includes society filter pills (`filteredGallery`, `filteredNewsletters`) and loading/error/empty states.
- **`Achievements.jsx`**: Fetches `/api/achievements` and `/api/settings` (`ieee_achievements`, `ieee_achievements_stats_v1`, `ieee_success_stories_v1`). Supports `year`, `evidenceUrl`, and `evidenceLabel` with loading, error+retry, and empty states.
- **`Execomm.jsx`**: Fetches `/api/team` (Faculty & Student members in `TeamMember` collection) with fallback to `/api/settings` (`ieee_execomm_societies_v3`, `ieee_execomm_students_v3`), grouping faculty by society and sorting students by leadership hierarchy.
- **Society Pages (`APSPage.jsx`, `ComputerSocietyPage.jsx`, `WIEPage.jsx`, `RASPage.jsx`, `PESPage.jsx`, `ComSocPage.jsx`)**: Share `hooks/useSocietyData.js`, merging `/api/settings/ieee_society_data_<id>_v5`, `/api/team` (faculty advisors & office bearers matching the society), and `/api/gallery` (matching society photos).
- **`Chatbot.jsx`**: Fetches live summaries from `/api/events`, `/api/announcements`, `/api/team`, `/api/research`, and `/api/settings` so responses reflect real DB records.

### Static Assets
- Located in `public-website/public/assets/` (e.g., `faculty_male*.png`, `faculty_female*.png`, `student_male*.png`, `student_female.png`, `kec_gate.jpg`, `kec_admin.jpg`, `kec_itpark.jpg`, `ieee_logo*.png`) and `public-website/public/membership_qr.png`.

---

## 4. Admin Panel Architecture (`admin-panel/`)

- **Build Base Path**: `admin-panel/vite.config.js` sets `base: '/admin/'` — **do not remove this** unless `vercel.json` routing changes, or deployed assets will 404 under `/admin`.
- **Routes (`admin-panel/src/App.jsx`)**:
  - `/` and `/admin` render `Admin` (`admin-panel/src/pages/Admin.jsx`)
  - `/dashboard` and `*` redirect to `/`
- **Managed Content Sections in `Admin.jsx`**:
  - `stats`, `impact_stats`, `news`, `testimonials`
  - `execomm` (Faculty Societies + Student Office Bearers), `branches` (Society detail pages), `committees`
  - `events`, `highlighted_events`, `gallery`, `newsletters`, `researchpapers`, `achievements`
  - `about_kec_sb`, `contact_page`, `documents`, `request_forms`
- **API & Auth Pattern (`admin-panel/src/services/api.js` vs `Admin.jsx`)**:
  - `admin-panel/src/services/api.js` provides `authFetch`, which reads `localStorage.getItem('ieee_admin_token')` and attaches `Authorization: Bearer <token>`.
  - **Caveat / Known Upgrade Target**: `Admin.jsx` currently handles login client-side (`sessionStorage.setItem('ieee_admin_session', 'active')`) and performs some direct `fetch()` calls (e.g. `/api/newsletters`) without attaching a JWT token. Any future upgrade adding `protect` middleware to `POST`/`PUT`/`DELETE` routes for `events`, `gallery`, `team`, `announcements`, `newsletters`, `research`, or `settings` **must simultaneously update `Admin.jsx`** to sign in via `/api/auth/login`, store `ieee_admin_token`, and send `Authorization: Bearer <token>` on all admin requests.

---

## 5. Backend & MongoDB Atlas Reference (`backend/`)

### Database Connection (`backend/config/db.js`)
- Connects to **MongoDB Atlas** via `process.env.MONGO_URI` (loaded via `dotenv.config({ path: path.resolve(__dirname, '.env') })` in `backend/server.js`).

### Mounted Endpoints (`backend/server.js`)
| Route Prefix | Router File | Public Read | Admin / Protected Access |
| :--- | :--- | :--- | :--- |
| `/api/auth` | `authRoutes.js` | `POST /login`, `POST /register` | JWT token issuance |
| `/api/events` | `eventRoutes.js` | `GET /`, `GET /:id` (`isPublished !== false` unless `?includeUnpublished=true`) | `POST`, `PUT`, `DELETE` |
| `/api/gallery` | `galleryRoutes.js` | `GET /`, `GET /:id` | `POST`, `PUT`, `DELETE` |
| `/api/newsletters` | `newsletterPublicationRoutes.js` | `GET /`, `GET /:id` | `POST`, `PUT`, `DELETE` |
| `/api/research` | `researchRoutes.js` | `GET /` | `POST` |
| `/api/team` & `/api/teams` | `teamRoutes.js` | `GET /`, `GET /:id` | `POST`, `PUT`, `DELETE` |
| `/api/announcements` | `announcementRoutes.js` | `GET /` (non-expired & active unless `?includeExpired=true`), `GET /:id` | `POST`, `PUT`, `DELETE` |
| `/api/achievements` | `achievementRoutes.js` | `GET /` (falls back to `settings` `ieee_achievements` if empty) | `POST`, `PUT`, `DELETE` (`protect`) |
| `/api/videos` | `videoRoutes.js` | `GET /` | `POST`, `PUT`, `DELETE` (`protect`) |
| `/api/societies` | `societyRoutes.js` | `GET /` | `POST`, `PUT`, `DELETE` (`protect`) |
| `/api/committees` | `committeeRoutes.js` | `GET /` | `POST`, `PUT`, `DELETE` (`protect`) |
| `/api/documents` | `documentRoutes.js` | `GET /` | — |
| `/api/settings` | `settingsController.js` | `GET /`, `GET /:key` (**excludes `ieee_form_submissions`** unless valid JWT) | `POST`, `PUT`, `DELETE` (`GET` private keys require JWT) |
| `/api/join` | `joinRoutes.js` | `POST /` (public membership registration) | `GET`, `PUT`, `DELETE` (**`protect`**) |
| `/api/contact` | `contactRoutes.js` | `POST /` (public contact form) | `GET`, `PUT`, `DELETE` (**`protect`**) |
| `/api/feedback` | `feedbackRoutes.js` | `POST /` (public feedback/enquiry) | `GET`, `DELETE` (**`protect`**) |
| `/api/newsletter` | `newsletterRoutes.js` | `POST /` (public email subscribe) | `GET`, `PUT`, `DELETE` (**`protect`**) |
| `/api/requests` | `requestRoutes.js` | `POST /` | — |
| `/api/dashboard` | `dashboardRoutes.js` | — | `GET /`, `GET /stats` (`protect`) |

### Key Model Additions (Additive / Non-Breaking)
- `Event` (`backend/models/Event.js`): `title, description, desc, date, location, venue, banner, society, isPublished, isRegistrationOpen, gallery, tag, highlights, isHighlighted, highlightOrder, highlightDescription, highlightImage, highlightTheme, link, time, isUpcoming`
- `Gallery` (`backend/models/Gallery.js`): `title, description, category, society, societyColor, images, uploadedBy, isFeatured, displayOrder`
- `Announcement` (`backend/models/Announcement.js`): `title, content, category, source, color, date, expiresAt, link, isPublished, isActive`
- `Achievement` (`backend/models/Achievement.js`): `id, title, category, desc, iconType, year, evidenceUrl, evidenceLabel`
- `TeamMember` (`backend/models/TeamMember.js`): `name, role, category, type ('Faculty'|'Student'), image, linkedin, github, email, phone, department, year, ieeeNumber, order, isActive`
- `Newsletter` (`backend/models/Newsletter.js`): `title, society, volume, date, cover, editorial, highlights, pages, editor, fileUrl, isActive`
- `ResearchPaper` (`backend/models/ResearchPaper.js`): `title, authors, category, desc, year, fileUrl`

---

## 6. Environment Variables

### Backend (`backend/.env` and Vercel Backend Service)
- `MONGO_URI` — MongoDB Atlas connection string (**required**, never commit real credentials)
- `JWT_SECRET` — Secret key for signing/verifying admin JWT tokens (**required in production**; `authMiddleware.js` has a dev fallback `'secret123'`)
- `PORT` — Express listen port locally (defaults to `5000`; `server.js` skips `app.listen` when `process.env.VERCEL` is set)
- `NODE_ENV` — `development` or `production`

### Frontend (`public-website` & `admin-panel`)
- `VITE_API_URL` — Optional API base URL override; defaults to `/api` in production builds and `http://localhost:5000/api` in local dev.
- **Never** place `MONGO_URI`, `JWT_SECRET`, or admin passwords in frontend env vars or frontend source files.

---

## 7. Upgrade Rules & Pitfalls to Avoid (For Future Agents)

1. **Preserve `vercel.json` routing & Vite `base`**: Keep `admin-panel/vite.config.js` `base: '/admin/'` and `vercel.json` `/api/(.*)` -> `backend`, `/admin/(.*)` -> `admin`, `/(.*)` -> `frontend`.
2. **Keep `/api/team` and `/api/teams` working**: Backend mounts both `/api/team` and `/api/teams`; frontend uses `/api/team`.
3. **Never expose private collections or private settings**: Keep `protect` middleware on `GET/PUT/DELETE` for `/api/join`, `/api/contact`, `/api/feedback`, `/api/newsletter`, and keep `PRIVATE_SETTING_KEYS` (`ieee_form_submissions`) filtered out of unauthenticated `GET /api/settings` calls.
4. **Do not break `Admin.jsx` when adding auth**: Before adding `protect` to `POST`/`PUT`/`DELETE` on `events`, `gallery`, `team`, `announcements`, `newsletters`, `research`, or `settings`, wire `Admin.jsx` login to `/api/auth/login` so it stores and sends `Authorization: Bearer <token>`.
5. **Respect `settings` key dual-naming**: MongoDB `settings` contains both unprefixed keys (`memberCount`, `mission`, `heroImages`, etc.) and `ieee_*` prefixed keys (`ieee_member_count`, `ieee_mission`, `ieee_hero_images`, `ieee_achievements`, etc.). Always check both when reading `settings` on the frontend.
6. **Do not delete DB data or invent content**: Keep additive schema migrations only, filter test/expired records cleanly on display/query, and show clear empty/error states when DB collections have no verified records.
7. **Sync `public-website/src/` and root `src/`**: Whenever modifying shared public pages, components, services, hooks, or utils, mirror the changes across both directories and run Vite production builds for both `public-website` and root (`d:/IEEE`), plus `node --check` on modified backend files.
