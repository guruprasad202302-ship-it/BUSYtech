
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


    