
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


## Authorization
- `verifyJwt`: Authenticates users.
- `managerOnly`: Restricts Manager operations.
- role permissions are implemented at backend

## LOGOUT
- implemented the logout
- just erasing the cookie content 
- only a loggedin user can logout


## Manager Approval Flow
- Approved: role becomes MANAGER.
- Rejected: role remains MEMBER and account stays ACTIVE.
- Rejection notification is shown until dismissed.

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

**--TASKS--**
## TASK TRANSITION
- we takes data from frontend status and projectId and users from req.user
- we defined an aritecture that a perticular order and transition must take place 
- transitions are:-
    backlog ----> inPorgress
    inProgress ----> inReview,blocked
    inReview ----> done,blocked
-cases:
    - if required transition is blocked just block it
    - if required transition are x->y than x->y must be allowed
    - before transitioning to 'DONE' wa re checking that all the blocking task muat be done if any remains throw error
    - if task status is blocked check required transition status must match with the blockfromstaus if not we throw error
    - When a task is changed to BLOCKED, the task’s current status is stored in the blockedFromStatus variable.
    - When a blocked task is unblocked, the stored task’s status is returned back and the blockedFromStatus is cleared.
    - Before transitioning a task to the status DONE, we verify that all tasks in the task’s blockingTasks array are DONE.
    - In case a transition is invalid, the API returns an error.
-checks before transitions are :-
    - member must be in projects to transists the task
    - project must not be archived
    - allowedTransitions lists all allowed transitions for statuses.
## TRANSITION POSSIBILITY
    - Test |Expected Result 
    - BACKLOG to IN_PROGRESS|Allowed
    - BACKLOG to DONE|Rejected
    - IN_PROGRESS to BLOCKED|Allowed
    - BLOCKED to previous state|Allowed
    - BLOCKED to DONE|Rejected
    - IN_REVIEW to DONE where blockers are not completed|Rejected
    - IN_REVIEW to DONE where all blockers are marked as done|Allowed
    - DONE to IN_PROGRESS|Allowed

## OVERALL ARCHITECTURE
    - Lifecycle of tasks is implemented in the Task Controller.
    - There is an API endpoint dedicated for updating the status of tasks.
    - Permitted transitions of statuses are provided in the transition mapping.
    - blockedFromStatus variable stores the previous state which will be restored.
    - Dependencies between tasks that prevent task being marked as DONE are blocked.

**--TASK ASSIGNMENT--**
    - User–Project Association: A user can be part of several projects at once. The Project schema keeps track of project users via an array of MongoDB ObjectId references to the Users collection.
    - Assignees for a Task: One task can have several assignees via the array of assignees that refer to User models.
    - Task Assignments Controller: Task assignments are done using specific controller methods that handle adding or removing assignees from tasks.
    - Validating Membership: Prior to assigning a user, the backend will validate whether the user is an active member of the task’s project.
    - My Tasks API: The API first gets all the active projects wherein the user is a member. It then gets the ids of the projects and then gets tasks that match both the user id and those project ids.
    - Sort Tasks: Task assignments are sorted based on dueDate: 1 and updatedAt: -1.

 **--TASK ACTIVITY--**
    - Keeps the history of actions taken on each task for transparency and tracking.
    - Has a separate TaskActivity MongoDB collection.
    - Has ObjectId references to task and project that each activity is related to.
    - Stores the user doing the action in the actor field.
    - Has different types of activities such as task creation, task update, task status change, task assignee change, and comment.
    - Has the changes field where the modified field name and its values before and after are kept.
    - Also allows to keep optional comments in the activity record.
    - Records the date and time of each activity using Mongoose timestamp feature.
    - Creates activity records by Task controllers upon taking supported actions on tasks.
    - Has a route to get the history of actions done on each task.
    - Uses indexes on (task, createdAt) and (project, createdAt).
    - Allows to audit who did what and when on tasks.


**--dashboard analytics--**
Created a dashboard analytics API on the backend.
Gets task data from currently ongoing projects that are accessible to the user.
Computes open, overdue, upcoming, and recently closed tasks.
Categorizes tasks based on their status for status breakdown.
Presents analytics using summary cards and progress bars.

