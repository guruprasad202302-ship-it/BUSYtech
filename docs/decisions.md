
# Engineering Decisions

## D1. Separate Request Status
**Chosen:** Separate `role`, `status` and `managerRequestStatus`.
**Reason:** Manager rejection should not remove Member access.

## D2. HTTP-only Cookies
**Chosen:** JWT stored in HTTP-only cookies.
**Reason:** Prevents frontend JavaScript from directly reading the token.

## D3. Reversed Decision
**Initial:** Rejected Manager applicants are not  allowed to log in.
**Problem:** This  block Member access as well.
**Revised:** Rejected applicants remain ACTIVE Members.their rejction data is also preserved and to stop repeting showing rejection pop-up on every login we dismis the alert after first time
**Reason:** Separates account access from Manager approval.
