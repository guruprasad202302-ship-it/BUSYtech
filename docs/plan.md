
# Development Plan
## Part 1: authentication and authorization
-express for server and mongodb for database
-bcrypt to hash password
-jsonwebtoken for token based authentication
-status of manager request as 'PENDING','APPROVED','REJECTED'
-used async handler wrapper



### Improvements
- seprate account role and seprate access
- rejected applicants can have member acess retained
- relection notification only until it is dismissed
- removed asynchandler wrapper


## part2-manger authority
-manager can create project 
-manager can update project
-manager can add or remove the member as well
-manger can see all the project but a member can only see the project in hicj they assigned 



## part-3 task-AUTHORITY
    -project member is allowed to play with task
    -memberand manager can create task
    -member and manager can update task
    -only manager can delete the project
    - member can get the all tasks of the projects they belongs to
    - we are also maitaing the previous status of project before blocked so that we can resume



## part-4 task transition 
    - Establish valid state transition definitions for tasks.
    - Create a custom API for changing task state.
    - Introduce BLOCKED state with roll-back to previous state functionality.
    - Check dependency validity prior to completing a task.
    - Test valid/invalid state transitions with proper error messages.


## part-5 task activity
    - Implemented TaskActivity Model separately for storing task activity logs.
    - Implemented logging of activity for adding tasks, updating tasks, changing status and changing assignee of tasks.
    - Actor and Previous/New values were stored for each activity log.
    - Added an API for fetching task-wise activity log.
    - Activity Logs were tested.


 ##  part-6 dashboard analytics
    - Developed the dashboard analytics controller
    - Added API route for analytics fetching
    - Developed front end API helper with Axios
    - Linked analytics data with dashboard
    - Performed testing of task counts and status breakdowns