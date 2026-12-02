
# Database Schema

## Users Collection

| Field | Type | Description |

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

## Projects Collection

| Field | Type | details

| `_id` | ObjectId | Unique project ID |
| `projectKey` | String | Unique project identifier (uppercase, 2–10 characters) |
| `name` | String | Project name |
| `description` | String | Project descriptions .max 1000 char |
| `owner` | ObjectId (ref: User) |owner of project|
| `members` | Array of ObjectId (ref: User) | members of project |
| `isArchived` | Boolean | to know project is archived or not |
| `createdAt` | Date |--
| `updatedAt` | Date |--

## Tasks Collection

| Field | Type | details |

| `_id` | ObjectId | Unique task ID |
| `project` | ObjectId--ref: Project | Project to which the task belongs |
| `title` | String | name of task|
| `description` | String | details .max 150 cahr |
| `priority` | String | enum for task priority |
| `status` | String | status of task|
| `blockedFromStatus` | String / null | previous status befor task is blocked |
| `dueDate` | Date / null | deadline|
| `blockingTasks` | Array of ObjectId (ref: Task) | must completed before this task |
| `assignees` | Array of ObjectId (ref: User) | Users assigned to the task |
| `createdBy` | ObjectId (ref: User) | creator of task |
| `createdAt` | Date | Task creation timestamp |
| `updatedAt` | Date | Last task update timestamp |

