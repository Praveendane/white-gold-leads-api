\# White \& Gold AI Solutions – Leads REST API



A RESTful API for managing real estate leads, built with Node.js, Express.js, and Supabase PostgreSQL.



\## Live API



\- \*\*Production URL:\*\* https://white-gold-leads-api-plum.vercel.app

\- \*\*GitHub Repository:\*\* https://github.com/Praveendane/white-gold-leads-api



All API requests require authentication using an API key.



\## Tech Stack



\- Node.js

\- Express.js

\- Supabase PostgreSQL

\- JavaScript (CommonJS)

\- Zod – request validation

\- libphonenumber-js – Canadian phone validation and normalization

\- Jest and Supertest – automated testing

\- Vercel – deployment



\## Features



\- Create and retrieve leads.

\- Retrieve a lead by its UUID.

\- Update lead status and add notes.

\- Validate and normalize Canadian phone numbers.

\- Prevent duplicate leads using normalized phone numbers.

\- Filter leads by status and source.

\- Paginate lead results.

\- Enforce valid lead status transitions.

\- Protect API endpoints using API key authentication.

\- Store lead notes separately in PostgreSQL.



\## Project Structure



```text

leads-api/

├── scripts/

│   ├── check-db.js

│   └── server.js

├── src/

│   ├── config/

│   │   └── supabase.js

│   ├── controllers/

│   │   └── leadController.js

│   ├── middleware/

│   │   └── apiKeyAuth.js

│   ├── routes/

│   │   └── leadRoutes.js

│   ├── services/

│   │   └── leadService.js

│   ├── utils/

│   │   ├── phone.js

│   │   └── statusTransitions.js

│   └── validators/

│       └── leadValidator.js

├── supabase/

│   └── schema.sql

├── tests/

│   └── leads.test.js

├── index.js

├── package.json

├── package-lock.json

├── .env.example

└── README.md

```



\## Prerequisites



\- Node.js 18 or later

\- npm

\- A Supabase project



\## Installation and Setup



Clone the repository:



```bash

git clone https://github.com/Praveendane/white-gold-leads-api.git

cd white-gold-leads-api

```



Install dependencies:



```bash

npm install

```



Create a `.env` file in the project root:



```env

PORT=5000

SUPABASE\_URL=your\_supabase\_project\_url

SUPABASE\_SECRET\_KEY=your\_supabase\_secret\_key

LEADS\_API\_KEY=your\_custom\_api\_key

```



Replace the placeholder values with your actual credentials. Never commit `.env` or expose your Supabase secret key or API key.



\## Database Setup



1\. Create a Supabase project.

2\. Open the SQL Editor in Supabase.

3\. Execute the SQL statements in `supabase/schema.sql`.

4\. Configure the Supabase project URL and secret key in `.env`.



The database uses two tables:



\- `leads` – stores lead information.

\- `lead\_notes` – stores notes associated with leads.



The normalized phone number is protected by a unique database constraint to prevent duplicate leads.



\## Running the Application



Start the development server:



```bash

npm run dev

```



Or start the production server locally:



```bash

npm start

```



The local server runs on:



```text

http://localhost:5000

```



\## Authentication



Every request requires an API key in the request header:



```http

x-api-key: YOUR\_API\_KEY

```



Requests without a valid API key receive an HTTP `401 Unauthorized` response.



\## API Endpoints



Base URL:



```text

https://white-gold-leads-api-plum.vercel.app

```



\### 1. Create a Lead



\*\*POST\*\* `/api/leads`



Request body:



```json

{

&#x20; "name": "John Smith",

&#x20; "phone": "+14165550123",

&#x20; "email": "john@example.com",

&#x20; "source": "website",

&#x20; "budget": 500000,

&#x20; "looking\_for": "2-bedroom apartment"

}

```



Required fields:

\- `name`

\- `phone`

\- `source`



Optional fields:

\- `email`

\- `budget`

\- `looking\_for`



Allowed sources:

\- `website`

\- `instagram`

\- `facebook`

\- `phone`

\- `referral`



Phone numbers are validated as Canadian numbers and normalized to E.164 format before database insertion.



Successful response: `201 Created`



\### 2. Retrieve Leads



\*\*GET\*\* `/api/leads`



Optional query parameters:



| Parameter | Description | Default |

|---|---|---|

| `status` | Filter by lead status | None |

| `source` | Filter by lead source | None |

| `page` | Page number | 1 |

| `limit` | Number of records per page | 10 |



Example:



```text

GET /api/leads?page=1\&limit=10\&status=new\&source=website

```



Pagination limits must be between 1 and 100.



The response includes lead records and pagination metadata:



```json

{

&#x20; "success": true,

&#x20; "message": "Leads retrieved successfully",

&#x20; "data": \[],

&#x20; "pagination": {

&#x20;   "total": 0,

&#x20;   "page": 1,

&#x20;   "limit": 10,

&#x20;   "totalPages": 0

&#x20; }

}

```



Results are sorted by creation date, newest first.



\### 3. Retrieve a Lead by ID



\*\*GET\*\* `/api/leads/:id`



Example:



```text

GET /api/leads/LEAD\_UUID

```



Returns the lead details along with associated notes.



Possible responses:

\- `200 OK` – Lead retrieved successfully.

\- `400 Bad Request` – Invalid UUID format.

\- `404 Not Found` – Lead does not exist.



\### 4. Update Lead Status or Add a Note



\*\*PATCH\*\* `/api/leads/:id`



Update a lead's status:



```json

{

&#x20; "status": "contacted"

}

```



Add a note:



```json

{

&#x20; "note": "Customer contacted and interested in the property."

}

```



Both operations can also be performed in one request:



```json

{

&#x20; "status": "qualified",

&#x20; "note": "Customer confirmed the budget and requirements."

}

```



Notes are stored in the separate `lead\_notes` table and associated with the lead.



\## Lead Status Transitions



The API enforces the following status transitions:



| Current Status | Allowed Next Status |

|---|---|

| `new` | `contacted` |

| `contacted` | `qualified`, `closed\_lost` |

| `qualified` | `closed\_won`, `closed\_lost` |

| `closed\_won` | No further transitions |

| `closed\_lost` | No further transitions |



Invalid status transitions return `422 Unprocessable Entity`.



\## Duplicate Lead Handling



Duplicate leads are prevented using the normalized Canadian phone number.



The phone number is normalized before insertion, and the database unique constraint prevents duplicate normalized numbers.



If a duplicate is submitted, the API returns:



```json

{

&#x20; "success": false,

&#x20; "message": "A lead with this phone number already exists"

}

```



HTTP status: `409 Conflict`



\## Error Handling



| HTTP Status | Description |

|---|---|

| `400` | Invalid request data, phone number, query parameter, or UUID |

| `401` | Missing or invalid API key |

| `404` | Lead not found |

| `409` | Duplicate phone number |

| `422` | Invalid lead status transition |

| `500` | Internal server or database error |



Error responses use JSON and include a success indicator and message.



\## Automated Testing



The project uses Jest and Supertest.



Run the test suite:



```bash

npm test

```



The automated tests cover:



1\. Creating a lead.

2\. Retrieving leads.

3\. Retrieving a lead by ID.

4\. Updating a lead's status.

5\. Rejecting requests without an API key.



The test suite uses mocked service methods to test API behavior without requiring live database records.



\## Deployment



The API is deployed on Vercel.



Production URL:



```text

https://white-gold-leads-api-plum.vercel.app

```



Configure the following environment variables in Vercel:



\- `SUPABASE\_URL`

\- `SUPABASE\_SECRET\_KEY`

\- `LEADS\_API\_KEY`



Redeploy after changing production environment variables.



\## Assumptions and Design Decisions



\- The API manages Canadian real estate leads.

\- Phone numbers must be valid Canadian numbers.

\- Phone numbers are normalized to E.164 format.

\- A normalized phone number can belong to only one lead.

\- Lead status changes must follow the defined transition rules.

\- Notes are stored separately from the main lead record.

\- List results are ordered newest first.

\- API access is protected using an API key.

\- Pagination defaults to page 1 with 10 records and supports a maximum limit of 100.



\## Known Limitations / Future Improvements



\- Automated test coverage can be expanded to include duplicate detection, invalid phone numbers, invalid status transitions, filtering, and pagination edge cases.

\- Rate limiting and more detailed request logging can be added.

\- Additional authentication and role-based access control can be considered for future versions.



\## AI Usage Disclosure



AI assistance was used during development for implementation guidance, debugging, reviewing API behavior, and documentation preparation.



The implementation, configuration, testing, and deployment were reviewed and carried out as part of the assessment work.



\## Author



\*\*Praveen Dane\*\*



GitHub: https://github.com/Praveendane



