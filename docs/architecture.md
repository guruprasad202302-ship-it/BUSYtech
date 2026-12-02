
# System Architecture

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express 5
- Database: MongoDB + Mongoose
- Authentication: JWT + HTTP-only cookies
- Password Hashing: bcryptjs

## Backend Structure
- Routes: API endpoints
- Controllers: Business logic
- Models: Database schemas
- Middleware: Authentication and authorization
- Utils: Shared utilities and error handling

## Authentication Flow
1. User registers as Member or requests Manager access.
2. Password is hashed before saving.
3. Manager requests remain pending until approval.
4. Login validates credentials and account status.
5. JWT is stored in an HTTP-only cookie.
6. Middleware verifies JWT and identifies the user.

## Manager Approval Flow
- Approved: role becomes MANAGER.
- Rejected: role remains MEMBER and account stays ACTIVE.
- Rejection notification is shown until dismissed.

## Authorization
- `verifyJwt`: Authenticates users.
- `managerOnly`: Restricts Manager operations.
- Role permissions are enforced on the backend.

## API Routes

| POST | /api/auth/register | Registration |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user |
| PATCH | /api/auth/manager-request-notice/dismiss | Dismiss notice |
| GET | /api/manager/requests | Pending requests |
| PATCH | /api/manager/requests/:id/approve | Approve request |
| PATCH | /api/manager/requests/:id/reject | Reject request |
