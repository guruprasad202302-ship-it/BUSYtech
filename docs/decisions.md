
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



