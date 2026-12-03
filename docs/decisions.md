
# Engineering Decisions

## D1. Separate Request Status
**Chosen:** Separate `role`, `status` and `managerRequestStatus`.
**Reason:** like manager approval do not explicitly block the member role

## D2. HTTP-only Cookies
**Chosen:** JWT stored in the httponly cookies
**Reason:** prevent from exposing in terminal by js code

## D3. Reversed Decision
**Initial:** rejectedd manager cannot able. to login .
**Problem:** This  block Member access as well.
**Revised:** Rejected applicants remain ACTIVE Members.their rejction data is also preserved and to stop repeting showing rejection pop-up on every login we dismis the alert after first time
**Reason:** Separates account access from Manager approval.

## D3. Manager exclusive authority
**choosen**only manager can create project , add or remove other member from projects 
**reason** to maintain the heirarchy between the member and manager for smooth implementation of authority based on post

## D4.task managemnet
**choosen** 
-member can play with task only if he is member of the task's project
-member and manager can create task,update task and also get all the tasks
-only manager can delete the task 


## D5. TASK TRANSITION 
- **Dedicated PATCH API for Status** Implemented PATCH /api/tasks/:taskId/status route for status transitions rather than having them available via regular task modification API.
- **Fixed Transitions Pathway** Determined the valid transitions of the lifecycle with the             allowedTransitions:
    BACKLOG → IN_PROGRESS
    IN_PROGRESS → IN_REVIEW or BLOCKED
    IN_REVIEW → DONE or BLOCKED
    DONE → IN_PROGRESS (reopen)
- **Blocked State Restoration** Introduced blockedFromStatus to keep the previous state of the task before setting it to BLOCKED. Unblocking restores the previous state of the task instead of transitioning to BACKLOG state.
- **Blocking Tasks Validation** The task can't be marked as DONE while any of the tasks from the blockingTasks field is not completed. The API response contains the description and names of incomplete tasks from the blockingTasks field.
- **Server-Side Transition Validation** All the possible transition paths are validated on the server side. Invalid transitions will result in rejection to avoid any workarounds from the client side.
- **Reusing Existing Schema Fields** Used the same existing fields for the current state and transitions, did not create another workflow collection or change the schema unnecessarily.

## TASK ASSIGNMENT
    - MongoDB References: I used ObjectId references for Users, Projects, and Tasks instead of storing full user objects in documents.
    - Multiple Assignments: It is designed in such a way that the relationship becomes many-to-many, thus users can be assigned to many projects and many tasks.
    - Different APIs: I chose to go for separate POST and DELETE APIs to add/remove the assignees without replacing the whole list.
    - Duplicate Avoidance: I chose $addToSet with $each as it adds new assignees without deleting existing ones and causing any duplication.
    - Project Memberships Security: Task assignments should be restricted to active project members only.
    - My Tasks Filtering: I decided to get the projects of the user before getting his/her assigned tasks.
    - Deadline Priority: Ascending due date order (dueDate: 1).


## TASK ACTIVITY 
    - Created separate TaskActivity objects for keeping a separate history of tasks. 
    - Kept the details of the actor, the type of action performed, and the tasks/projects involved in the activity.  
    - Made use of oldValue/newValue in order to keep track of field modifications. 
    - Enabled the timestamps option so that we know the time at which the activities took place. 
    - Included indexes on the task/project with their createdOn date.

## dashboard analytics
    - Used server-side computations to maintain consistency in analytics.
    - Ignored archived projects in dashboard stats.
    - Used 7 days as a time span for completed tasks.
    - Maintained simplicity in the dashboard with no complex charts.