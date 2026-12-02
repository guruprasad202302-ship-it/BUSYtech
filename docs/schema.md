
# Database Schema

## Users Collection

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | User ID |
| username | String | Display name |
| email | String | Unique email |
| password | String | Bcrypt hash |
| role | String | MEMBER / MANAGER |
| status | String | ACTIVE / INACTIVE |
| managerRequestStatus | String | NONE / PENDING / APPROVED / REJECTED |
| managerRequestNoticeDismissedAt | Date / null | Notification dismissal time |
| createdAt | Date | Creation time |
| updatedAt | Date | Update time |

## Constraints
- Email must be unique and normalized.
- Passwords are hashed using bcryptjs.
- New users receive MEMBER role.
- Manager privileges require approval.
- Only ACTIVE users can log in.
- Only Managers can access Manager APIs.

## Relationships
The User collection will be referenced by:
- Projects: owner and members.
- Tasks: assignees.
- TaskActivities: activity actor.

Other collections will be documented when implemented.
