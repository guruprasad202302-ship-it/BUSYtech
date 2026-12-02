
# Development Plan
## Part 1: Authentication and RBAC
### Completed
- Express server and MongoDB connection.
- User model and registration API.
- Password hashing with bcryptjs.
- Login using JWT authentication.
- HTTP-only cookie authentication.
- JWT verification middleware.
- Manager-only authorization.
- Manager request listing, approval and rejection.
- Rejection notification dismissal API.
- Centralized error handling using Express 5.

### Improvements
- Separated account role, account status and Manager request status.
- Rejected applicants retain Member access.
- Rejection notification appears only until dismissed.
- Password hashing centralized in the User model.
- Removed unnecessary asyncHandler wrapper.

### Testing
Record actual API test results and time taken here.

## Next: Part 2 - Project Management
- Project model and CRUD APIs.
- Archive and restore projects.
- Add and remove project members.
- Enforce project visibility and Manager permissions.
