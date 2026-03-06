# Transaction Reconciler

A full-stack application for reconciling two CSV transaction history files. Upload two exports side-by-side and
instantly see which transactions match perfectly, which are close matches, and which are unmatched.

---

## How it works

Reconciliation runs in both directions (file 1 vs file 2, and file 2 vs file 1). Each transaction is compared against
the other file using a tiered matching strategy:

- **Perfect match** — all four key fields match and the amounts are within `±0.05`
- **Close match** — the strongest subset of key fields that produces at least one candidate, reported with the fields
  that matched
- **Unmatched** — no candidate found in any tier
- **Invalid** — rows that failed CSV validation and were excluded from matching entirely

The key fields used for index-based lookup are `TransactionID`, `TransactionDate`, `TransactionType`, and
`WalletReference`. Amount is always compared separately using a tolerance post-filter rather than as an equality key.

---

## CSV format

Both files must be UTF-8 encoded CSVs with the following headers (order-independent, case-insensitive):

| Column                   | Validation                  |
|--------------------------|-----------------------------|
| `ProfileName`            | Any non-empty string        |
| `TransactionDate`        | `yyyy-MM-dd HH:mm:ss` (UTC) |
| `TransactionAmount`      | Valid decimal number        |
| `TransactionNarrative`   | Any string                  |
| `TransactionDescription` | Any string                  |
| `TransactionID`          | 15–20 digits                |
| `TransactionType`        | `0` or `1`                  |
| `WalletReference`        | Any non-blank string        |

Rows that fail validation are excluded from matching and returned separately in the response as `file1Invalid` /
`file2Invalid`.

---

## Frontend

Built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS 4**.

### Features

- **File picker** — select two CSV files and click Compare
- **Dashboard** — side-by-side summary cards for each file showing total, matched, perfect, close match, unmatched, and
  invalid counts
- **Interactive stats** — click any close/unmatched/invalid count to drill into the corresponding table; the active stat
  is highlighted with a ring
- **Close matches table** — side-by-side view of each matched pair with matched fields highlighted in green
- **Unmatched table** — full record view with live search/filter
- **Invalid records table** — shows raw CSV values with error cells tinted red; hover a cell to see the validation error
  message

### Running locally

Requires Node 20+.

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:3000` and proxies `/api` requests to `http://localhost:8080` by default.
Override the backend target by setting `VITE_API_PROXY_TARGET` in a `.env` file.

---

## API

### `POST /api/reconcile`

Accepts a `multipart/form-data` request with two file parts.

| Part    | Type     |
|---------|----------|
| `file1` | CSV file |
| `file2` | CSV file |

**Response**

```json
{
  "file1Summary": {
    "total": 100,
    "matched": 91,
    "perfect": 88
  },
  "file2Summary": {
    "total": 98,
    "matched": 90,
    "perfect": 88
  },
  "file1CloseMatches": [
    {
      "first": {
        ...
      },
      "second": {
        ...
      },
      "matchedBy": [
        "TransactionID",
        "TransactionDate"
      ]
    }
  ],
  "file2CloseMatches": [
    ...
  ],
  "file1Unmatched": [
    ...
  ],
  "file2Unmatched": [
    ...
  ],
  "file1Invalid": [
    {
      "sourceIndex": 4,
      "rawValues": [
        ...
      ],
      "errors": [
        {
          "column": "TransactionID",
          "message": "..."
        }
      ]
    }
  ],
  "file2Invalid": [
    ...
  ]
}
```

Health check: `GET /api/actuator/health`

---

## Running locally

### With Docker Compose (recommended)

```bash
docker compose up --build
```

| Service  | URL                   |
|----------|-----------------------|
| Frontend | http://localhost:3000 |
| Backend  | http://localhost:8080 |

### Backend only

Requires JDK 21 and Gradle.

```bash
cd backend
./gradlew bootRun
```

The API will be available at `http://localhost:8080/api`.

---

## Project structure

```
├── backend/
│   ├── src/
│   │   └── main/java/com/tir/backend/
│   │       ├── controller/     # ReconcileController
│   │       ├── service/        # ReconcileService, Reconciler, CommonsCsvParser
│   │       ├── mapper/         # ReconcileResponseMapper
│   │       ├── model/          # Domain records (ReconRecord, ReconcileResult, …)
│   │       └── dto/response/   # API response records
│   ├── Dockerfile
│   └── build.gradle
├── frontend/
│   ├── src/
│   │   ├── components/         # Dashboard, CloseMatches, UnmatchedTable, InvalidTable
│   │   │   └── common/         # Card, Stat, StatLink, FileButton, Table, Header
│   │   ├── hooks/              # useReconcile
│   │   ├── requests/           # reconcile.ts (fetch wrapper)
│   │   ├── types/              # shared TypeScript types
│   │   └── utils/              # format helpers
│   ├── Dockerfile
│   └── package.json
└── docker-compose.yaml
```

---

## Tech stack

| Layer               | Technology                |
|---------------------|---------------------------|
| Language (backend)  | Java 21                   |
| Framework           | Spring Boot               |
| CSV parsing         | Apache Commons CSV        |
| Build (backend)     | Gradle                    |
| Language (frontend) | TypeScript                |
| UI framework        | React 19                  |
| Styling             | Tailwind CSS 4            |
| Bundler             | Vite 7                    |
| Runtime (backend)   | Eclipse Temurin 21 Alpine |
| Runtime (frontend)  | nginx Alpine              |
| Container           | Docker                    |