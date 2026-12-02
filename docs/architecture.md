
# System Architecture

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express 5
- Database: MongoDB + Mongoose
- Authentication: JWT + HTTP-only cookies
- Password Hashing: bcryptjs

## Backend Structure
- Routes: API endpoints
- Controllers:  logic implementation
- Models: Database schemas
- Middleware: Authentication and authorization
- Utils: Shared utilities and error handling

## Authentication Flow
-user request for their required role by default member
-password hashing
-if role is manager then they get a message for wait util verify
-request to login

## Manager Approval Flow
- Approved: role becomes MANAGER.
- Rejected: role remains MEMBER and account stays ACTIVE.
- Rejection notification is shown until dismissed.

## Authorization
- `verifyJwt`: Authenticates users.
- `managerOnly`: Restricts Manager operations.
- role permissions are implemented at backend

## Mnager Actions
- create projects
- remove member from porject
- add new member in project
- update project



## API Routes

 POST - /api/auth/register | Registration 
 POST - /api/auth/login | Login 
 GET - /api/auth/me | Current user 
 PATCH -/api/auth/manager-request-notice/dismiss | Dismiss notice 
 GET - /api/manager/requests | Pending requests 
 PATCH - /api/manager/requests/:id/approve | Approve request 
 PATCH - /api/manager/requests/:id/reject | Reject request 


## task -
**member can create task**
    -they provide all required data
    -all validation of incoming data has been implemented
    -member updating or creating task must be mamber of that project
    **more focus on blocking task**
    -no duplicate taks must be their
    -current task should not not be their in blocking task
    -all blocking task must be from same project
**member can update(almost same logic as in task creating)**
    -they provide all required data
    -all validation of incoming data has been implemented
    -member updating or creating task must be mamber of that project
    **more focus on blocking task**
    -no duplicate taks must be their
    -current task should not not be their in blocking task
    -all blocking task must be from same project
**only manager can delte the task**
    -user must be manager 
    -task must present in that project 
    -update the project tasks ie delete
**getProject and getProjectById**
    -user must be member of the project(here we used can acces fuction created sepretly)
    -provided id must be valid
    -return the project/projects

**utility fuction**
-canAccessProject taked user and Project Id
-validateBlockingTask takes argument blocking tasks,projectId and user

