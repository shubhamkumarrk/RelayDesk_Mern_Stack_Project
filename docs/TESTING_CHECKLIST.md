# RelayDesk Testing Checklist

## Environment
- [ ] Node.js installed
- [ ] MongoDB local/Atlas reachable
- [ ] `server/.env` configured
- [ ] API health endpoint returns 200
- [ ] Vite client starts successfully

## Authentication
- [ ] First account receives admin role
- [ ] Additional account receives employee role
- [ ] Duplicate email returns 409
- [ ] Password under 8 characters returns 400
- [ ] Wrong credentials return 401
- [ ] Protected API without a token returns 401
- [ ] Logout clears the cookie

## Handoff lifecycle
- [ ] Creator creates a handoff assigned to another user
- [ ] Required fields are validated
- [ ] Continuity score is persisted
- [ ] Incoming employee sees assigned handoff
- [ ] Incoming employee acknowledges it
- [ ] Incoming employee can start work
- [ ] Incoming employee can complete it
- [ ] Invalid status transitions are rejected
- [ ] Non-assignee cannot acknowledge/reject/update status
- [ ] Creator cannot edit after acknowledgement
- [ ] Rejection requires a reason

## Data and UI
- [ ] Activity records appear for workflow events
- [ ] Notification is created for recipient
- [ ] Dashboard counts reflect database records
- [ ] Search and filters work
- [ ] Analytics reflect stored handoffs
- [ ] Overdue handoffs are identified
- [ ] Empty and error states are understandable
- [ ] Responsive layout works on mobile

Record actual results and defects found during testing. Do not mark a test passed without executing it.
