# End-to-End Validation Test Plan - STEP 10

## Overview
Complete workflow validation for the CloudFade self-expiring data governance platform. All 9 previous steps are integrated and this test confirms the full lifecycle functions correctly.

---

## Test Scenario: Complete File Lifecycle

### Test Data
- **Admin User**: `admin@cloudfade.com` / `password123`
- **Regular User**: `user@cloudfade.com` / `password123`
- **Provider User**: `provider@cloudfade.com` / `password123`

---

## Validation Checklist

### ✅ STEP 1: Upload File → Stored in S3 + Database

**Action 1a: User Logs In**
- Navigate to login page
- Enter credentials: `user@cloudfade.com` / `password123`
- Confirm redirect to User Dashboard
- Expected: User can see their information in sidebar

**Action 1b: Upload File**
- Go to `/user/storage` (Storage page)
- Click "Upload File" button
- Select any small file (e.g., test.txt, <5MB)
- Optional: Set expiry date to 1 minute from now (for faster testing)
- Submit upload form

**Verification 1c: File in S3 + file_records table**
Database checks:
```sql
-- Check file_records table
SELECT * FROM file_records WHERE user_id = '<user_id>' ORDER BY created_at DESC LIMIT 1;
-- Expected: 1 row with fileName, s3Key, status='ACTIVE', expiryTime ~ 1 min from now

-- Check logs table
SELECT * FROM logs WHERE action = 'FILE_UPLOADED' AND file_id = '<uploaded_file_id>' ORDER BY created_at DESC LIMIT 1;
-- Expected: 1 log entry with action='FILE_UPLOADED', fileId, userId, details
```

S3 checks:
```bash
# Verify file exists in S3 (use AWS CLI or console)
aws s3 ls s3://<bucket-name>/uploads/<user_id>/
# Expected: file appears with correct size
```

Frontend checks:
- User dashboard shows updated "Total Files" count
- File appears in storage list with upload timestamp

---

### ✅ STEP 2: After 1 Min → Deletion Request Created

**Wait 1 Minute** (or set expiryTime to past time in database for immediate testing)

**Verification 2a: deletion_requests table**
```sql
SELECT * FROM deletion_requests WHERE file_id = '<uploaded_file_id>';
-- Expected: 1 row with status='PENDING', userId, fileId
```

**Verification 2b: Logs show POLICY_TRIGGERED**
```sql
SELECT * FROM logs WHERE action = 'POLICY_TRIGGERED' AND file_id = '<uploaded_file_id>';
-- Expected: 1 entry showing policy triggered
```

---

### ✅ STEP 3: Notification Visible

**Action 3a: User Checks Notifications**
- Go to `/user/notifications` (Notifications page)
- Expected: Deletion request appears in "Pending Deletion Requests" section OR
- Check Admin dashboard (`/admin/dashboard`) for notification in Log Timeline

**Verification 3b: notifications table**
```sql
SELECT * FROM notifications WHERE user_id = '<user_id>' AND status = 'UNREAD' ORDER BY created_at DESC LIMIT 1;
-- Expected: 1 unread notification mentioning file deletion
```

---

### ✅ STEP 4: Gemini Explanation Shown

**Verification 4a: Check deletion_requests.reason**
```sql
SELECT reason FROM deletion_requests WHERE file_id = '<uploaded_file_id>';
-- Expected: reason field contains AI-generated explanation (not empty)
```

**Frontend Check 4b: User Notifications Page**
- If reason is visible in deletion request UI, confirm text is displayed
- Example: "Your file test.txt is scheduled for deletion due to expiry policy"

---

### ✅ STEP 5: User Approval Works

**Action 5a: User Approves Deletion**
- On `/user/notifications` page, click "Approve" button on pending request
- Expected: Button changes appearance, request status updates

**Verification 5b: deletion_requests status updated**
```sql
SELECT status FROM deletion_requests WHERE file_id = '<uploaded_file_id>';
-- Expected: status='USER_APPROVED'
```

**Verification 5c: Log entry for USER_APPROVED**
```sql
SELECT * FROM logs WHERE action = 'USER_APPROVED' AND file_id = '<uploaded_file_id>';
-- Expected: 1 log entry
```

**Frontend Check 5d: User Dashboard**
- Approved request no longer appears in "Pending Deletion Requests" section

---

### ✅ STEP 6: Provider Approval Works

**Action 6a: Provider Logs In**
- Log out current user
- Log back in as provider: `provider@cloudfade.com` / `password123`
- Navigate to `/cloud-provider/dashboard`
- Expected: Provider console loads

**Action 6b: Provider Approves Deletion**
- Go to Pending Deletion Requests section
- Click "Accept" button on the USER_APPROVED request

**Verification 6c: deletion_requests status changed**
```sql
SELECT status FROM deletion_requests WHERE file_id = '<uploaded_file_id>';
-- Expected: status='PROVIDER_APPROVED'
```

**Verification 6d: file_records status changed to DELETED**
```sql
SELECT status FROM file_records WHERE id = '<uploaded_file_id>';
-- Expected: status='DELETED'
```

---

### ✅ STEP 7: File Deleted from S3

**Verification 7a: File removed from S3**
```bash
aws s3 ls s3://<bucket-name>/uploads/<user_id>/
# Expected: uploaded file is gone
```

**Verification 7b: Logs show FILE_DELETED**
```sql
SELECT * FROM logs WHERE action = 'FILE_DELETED' AND file_id = '<uploaded_file_id>';
-- Expected: 1+ log entries with action='FILE_DELETED'
```

---

### ✅ STEP 8: Logs Reflect Full Workflow

**Verification 8a: View Complete Log Timeline**

Log in as Admin (`admin@cloudfade.com`)
Navigate to `/admin/dashboard` → "Log Timeline" section

**Expected Log Sequence:**
1. `FILE_UPLOADED` - user uploaded the file
2. `POLICY_TRIGGERED` - policy was activated after expiry
3. `USER_APPROVED` - user approved deletion
4. `PROVIDER_APPROVED` - provider approved deletion
5. `FILE_DELETED` - file was removed from S3

**Verification 8b: Query centralized logs table**
```sql
SELECT action, details, created_at FROM logs 
WHERE file_id = '<uploaded_file_id>' 
ORDER BY created_at ASC;
-- Expected: 5 rows in chronological order with actions above
```

**Verification 8c: Each log has required fields**
```sql
SELECT action, file_id, user_id, details, created_at FROM logs 
WHERE file_id = '<uploaded_file_id>'
ORDER BY created_at ASC;
-- Expected: All rows have non-null action, file_id, user_id or fileId is populated, details present
```

---

## Alternative Test: User Rejection Path

Instead of approving, user can reject at Step 5:

**Action Alt-5a: User Rejects Deletion**
- Click "Reject" button on pending request
- Expected: Request status changes

**Verification Alt-5b: deletion_requests status**
```sql
SELECT status FROM deletion_requests WHERE file_id = '<uploaded_file_id>';
-- Expected: status='USER_REJECTED'
```

**Verification Alt-5c: file_records status reverted to ACTIVE**
```sql
SELECT status FROM file_records WHERE id = '<uploaded_file_id>';
-- Expected: status='ACTIVE' (file preserved)
```

**Verification Alt-5d: Log entry for USER_REJECTED**
```sql
SELECT * FROM logs WHERE action = 'USER_REJECTED' AND file_id = '<uploaded_file_id>';
-- Expected: 1 log entry
```

---

## Alternative Test: Provider Rejection Path

After Step 5 (user approves), provider can reject:

**Action Alt-6a: Provider Rejects Deletion**
- Click "Reject" button on USER_APPROVED request
- Expected: Request status changes

**Verification Alt-6b: deletion_requests status**
```sql
SELECT status FROM deletion_requests WHERE file_id = '<uploaded_file_id>';
-- Expected: status='PROVIDER_REJECTED'
```

**Verification Alt-6c: file_records status remains ACTIVE**
```sql
SELECT status FROM file_records WHERE id = '<uploaded_file_id>';
-- Expected: status='ACTIVE' (file preserved)
```

**Verification Alt-6d: Log entry for PROVIDER_REJECTED**
```sql
SELECT * FROM logs WHERE action = 'PROVIDER_REJECTED' AND file_id = '<uploaded_file_id>';
-- Expected: 1 log entry
```

---

## Troubleshooting Guide

### Issue: File upload fails
- Check S3 credentials in environment variables
- Verify bucket exists and user has s3:PutObject permission
- Check browser console for network errors

### Issue: Deletion request not created after expiry
- Confirm FileExpirySchedulerService is running
- Check backend logs for scheduler errors
- Verify Redis is running for BullMQ queue
- Set expiryTime to past date to force immediate expiry

### Issue: Notifications not appearing
- Check notifications table: `SELECT * FROM notifications;`
- Verify notification creation in logs
- Check browser local storage for auth token validity

### Issue: Provider can't see pending requests
- Confirm user was logged in as CLOUD_PROVIDER role
- Check deletion_requests table for status='USER_APPROVED' records
- Verify provider endpoint: GET `/api/deletion-workflow/requests/provider`

### Issue: File not deleted from S3
- Check cloud provider dashboard for errors
- Verify S3Service has permission to delete objects
- Examine logs for FILE_DELETED entry

### Issue: Logs not visible in Admin Dashboard
- Confirm logs table has entries: `SELECT COUNT(*) FROM logs;`
- Check Admin user is logged in
- Verify getLogs API endpoint returns data: GET `/api/logs`

---

## Success Criteria

All checkboxes must pass:
- [ ] File uploaded to S3 successfully
- [ ] File_records entry created with ACTIVE status
- [ ] Log entry: FILE_UPLOADED created
- [ ] Deletion request created after expiry
- [ ] Log entry: POLICY_TRIGGERED created
- [ ] Notification appears in user dashboard
- [ ] User can approve deletion request
- [ ] Log entry: USER_APPROVED created
- [ ] Provider sees pending request
- [ ] Provider approves deletion
- [ ] Log entry: PROVIDER_APPROVED created
- [ ] File deleted from S3
- [ ] file_records status changed to DELETED
- [ ] Log entry: FILE_DELETED created
- [ ] Admin dashboard timeline shows all 5+ log entries
- [ ] All logs have consistent format and required fields

---

## Performance Expectations

- File upload: < 2 seconds
- Expiry detection: < 30 seconds (scheduler runs every 30s)
- Notification display: < 1 second
- Approval action: < 1 second
- S3 deletion: < 5 seconds
- Log retrieval: < 500ms

---

## Browser/Environment Requirements

- Modern browser (Chrome, Firefox, Safari, Edge)
- Backend running on http://localhost:3000
- Frontend running on http://localhost:5173
- PostgreSQL database accessible
- Redis running for BullMQ
- AWS S3 or LocalStack configured
