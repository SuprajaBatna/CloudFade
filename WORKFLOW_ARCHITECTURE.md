# CloudFade Workflow Architecture - Complete Flow

## Database Schema Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER CENTER                              │
├─────────────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ User Entity (auth, roles)                                │   │
│ │  - id (PK)                                               │   │
│ │  - email, password (hashed)                              │   │
│ │  - firstName, lastName                                   │   │
│ │  - role: ADMIN | USER | CLOUD_PROVIDER                  │   │
│ └──────────────────────────────────────────────────────────┘   │
│                            ↓                                    │
│                  (RELATIONSHIPS)                                │
│    ↙            ↓                  ↘                            │
│  Files      Notifications       Logs                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     FILE STORAGE LAYER                          │
├─────────────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ FileRecord (new, simplified)                             │   │
│ │  - id (PK)                                               │   │
│ │  - fileName, s3Key                                       │   │
│ │  - userId (FK → User)                                    │   │
│ │  - uploadTime, expiryTime                                │   │
│ │  - status: ACTIVE | PENDING | DELETED                   │   │
│ │  - provider: AWS | AZURE | GCP                          │   │
│ └──────────────────────────────────────────────────────────┘   │
│                       ↓ (1:N)                                   │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ DeletionRequestNew (new, core workflow)                 │   │
│ │  - id (PK)                                               │   │
│ │  - fileId (FK → FileRecord)                              │   │
│ │  - userId (FK → User / owner)                            │   │
│ │  - status: PENDING | USER_APPROVED |                    │   │
│ │           USER_REJECTED | PROVIDER_APPROVED |            │   │
│ │           PROVIDER_REJECTED                              │   │
│ │  - reason (Gemini explanation)                           │   │
│ │  - createdAt                                             │   │
│ └──────────────────────────────────────────────────────────┘   │
│                       ↓ (1:N)                                   │
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ Notification (user-facing alerts)                        │   │
│ │  - id (PK)                                               │   │
│ │  - userId (FK → User)                                    │   │
│ │  - message                                               │   │
│ │  - deletionRequestId (FK)                                │   │
│ │  - status: UNREAD | READ                                 │   │
│ └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              CENTRALIZED AUDIT & LOGGING                        │
├─────────────────────────────────────────────────────────────────┤
│ ┌──────────────────────────────────────────────────────────┐   │
│ │ Log (NEW: centralized all events)                        │   │
│ │  - id (PK)                                               │   │
│ │  - action: enum (FILE_UPLOADED, POLICY_TRIGGERED,       │   │
│ │           USER_APPROVED, USER_REJECTED,                 │   │
│ │           PROVIDER_APPROVED, PROVIDER_REJECTED,         │   │
│ │           FILE_DELETED)                                 │   │
│ │  - fileId (FK → FileRecord, nullable)                    │   │
│ │  - userId (FK → User, nullable)                          │   │
│ │  - details (human-readable description)                  │   │
│ │  - createdAt (indexed for timeline queries)              │   │
│ └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│ [Used by: Admin Dashboard Timeline, Audit Reports]             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Complete Event Flow (Happy Path)

```
USER UPLOADS FILE (Step 1-3)
│
├─→ FileUploadController.upload()
│   ├─→ S3Service.uploadObject(key, buffer, contentType)
│   │   └─→ S3 Bucket
│   ├─→ FileRecordRepository.create({
│   │      fileName, s3Key, userId, expiryTime, status: 'ACTIVE'
│   │   })
│   ├─→ LogService.log('FILE_UPLOADED', fileId, userId, ...)
│   └─→ Return fileRecord to frontend
│
└─→ FRONTEND DISPLAYS: File in storage list

═════════════════════════════════════════════════════════════════

30 SECONDS LATER: EXPIRY CHECK (Step 4)
│
├─→ FileExpirySchedulerService.processExpiredFiles()
│   ├─→ Query: SELECT * FROM file_records WHERE expiryTime ≤ now()
│   ├─→ For each expired file:
│   │   └─→ DeletionWorkflowService.createDeletionRequestForFile(file)
│   │       ├─→ MockAIService.generateExplanation()
│   │       ├─→ DeletionRequestNewRepository.create({
│   │       │      fileId, userId, status: 'PENDING', reason: explanation
│   │       │   })
│   │       ├─→ NotificationRepository.create({
│   │       │      userId, message: "...", deletionRequestId, status: 'UNREAD'
│   │       │   })
│   │       └─→ LogService.log('POLICY_TRIGGERED', fileId, userId, ...)
│   │
│   └─→ FileRecordRepository.update(fileId, {status: 'PENDING'})
│
└─→ FRONTEND UPDATES: User sees pending request + notification

═════════════════════════════════════════════════════════════════

USER APPROVES (Step 5)
│
├─→ UserController.approve(requestId, userId)
│   ├─→ Verify ownership & status='PENDING'
│   ├─→ DeletionRequestNewRepository.update(requestId, {
│   │      status: 'USER_APPROVED'
│   │   })
│   ├─→ LogService.log('USER_APPROVED', fileId, userId, ...)
│   └─→ Return updated request
│
└─→ FRONTEND UPDATES: Request disappears from pending list

═════════════════════════════════════════════════════════════════

PROVIDER LOGS IN & APPROVES (Step 6-9)
│
├─→ ProviderController.approve(requestId, providerId)
│   ├─→ Verify status='USER_APPROVED'
│   ├─→ S3Service.deleteObject(fileRecord.s3Key)
│   │   └─→ File deletion from S3
│   ├─→ FileRecordRepository.update(fileId, {status: 'DELETED'})
│   ├─→ DeletionRequestNewRepository.update(requestId, {
│   │      status: 'PROVIDER_APPROVED'
│   │   })
│   ├─→ NotificationRepository.create({
│   │      userId: owner, message: "..deleted..", status: 'UNREAD'
│   │   })
│   ├─→ LogService.log('PROVIDER_APPROVED', fileId, providerId, ...)
│   ├─→ LogService.log('FILE_DELETED', fileId, providerId, ...)
│   └─→ Return updated request
│
└─→ FRONTEND UPDATES: Request removed from provider queue

═════════════════════════════════════════════════════════════════

ADMIN VIEWS COMPLETE AUDIT TRAIL (Step 10)
│
├─→ AdminDashboard loads /api/logs?from=...&to=...
│   ├─→ LogService.getLogs({from, to})
│   │   └─→ Query logs table, ORDER BY createdAt DESC
│   └─→ Returns: [
│           {action: 'FILE_UPLOADED', fileId, userId, details, createdAt},
│           {action: 'POLICY_TRIGGERED', fileId, userId, details, createdAt},
│           {action: 'USER_APPROVED', fileId, userId, details, createdAt},
│           {action: 'PROVIDER_APPROVED', fileId, userId, details, createdAt},
│           {action: 'FILE_DELETED', fileId, userId, details, createdAt}
│        ]
│
└─→ FRONTEND DISPLAYS: Timeline card with all 5 events
```

---

## API Endpoints Summary

### FILE OPERATIONS
```
POST   /api/files/upload           👤 USER
GET    /api/files                  👤 USER
DELETE /api/files/:id              👤 USER
GET    /api/files/stats            👤 USER
```

### WORKFLOW OPERATIONS
```
GET    /api/deletion-workflow/requests           👤 USER
GET    /api/deletion-workflow/requests/provider  🔒 PROVIDER
PATCH  /api/deletion-workflow/requests/:id/user-approve      👤 USER
PATCH  /api/deletion-workflow/requests/:id/user-reject       👤 USER
PATCH  /api/deletion-workflow/requests/:id/provider-approve  🔒 PROVIDER
PATCH  /api/deletion-workflow/requests/:id/provider-reject   🔒 PROVIDER
```

### NOTIFICATIONS
```
GET    /api/deletion-workflow/notifications      👤 USER
PATCH  /api/deletion-workflow/notifications/:id/read  👤 USER
```

### AUDIT & LOGS
```
GET    /api/logs?fileId=...&userId=...&action=...&from=...&to=... 🔒 ADMIN
GET    /api/audit                                                    🔒 ADMIN
```

### AUTHENTICATION
```
POST   /api/auth/login
POST   /api/auth/register
GET    /api/auth/me                💾 JWT
```

---

## Key Service Dependencies

```
FileExpirySchedulerService
  ├─→ FileRecordRepository (query expired files)
  └─→ DeletionWorkflowService.createDeletionRequestForFile()

DeletionWorkflowService
  ├─→ DeletionRequestNewRepository (CRUD requests)
  ├─→ FileRecordRepository (update file status)
  ├─→ NotificationRepository (create notifications)
  ├─→ LogService (centralized logging)
  ├─→ MockAIService (generate explanations)
  └─→ S3Service (delete files)

FilesService
  ├─→ S3Service (upload/delete objects)
  ├─→ FileRecordRepository (store file metadata)
  ├─→ LogService (log FILE_UPLOADED)
  └─→ ExpiryService (schedule deletion jobs)

LogService
  ├─→ PrismaService.log.create() (store in DB)
  └─→ [no dependencies, standalone]

AdminDashboard (Frontend)
  ├─→ getLogs() service (query centralized logs)
  ├─→ getPolicies() service
  ├─→ getApprovals() service
  └─→ fileService.getStats()
```

---

## Data Flow During Approval

```
                    FRONTEND (React)
                         ↓
                    Approve Button Click
                         ↑
                 onClick: deletionWorkflowService.userApprove(requestId)
                         ↓
        API Call: PATCH /api/deletion-workflow/requests/:id/user-approve
                         ↓
                         BACKEND (NestJS)
                         ↓
              UserController.approve(@Param id, @Request req)
                         ↓
              DeletionWorkflowService.userApprove(id, userId)
                         ↓
        ┌─────────────────┴─────────────────┬──────────────┐
        ↓                                     ↓              ↓
  Validate                          Update DB          Log Event
  (ownership,                        ↓
   status)                   DeletionRequestNewRepository
        ↓                            .update()
        ✓                                 ↓
                              status: 'USER_APPROVED'
                                    ↓
                            LogService.log()
                                    ↓
                          logs table: USER_APPROVED
                                    ↓
                         Return updated request
                                    ↓
                         API Response 200 OK
                                    ↓
                           FRONTEND (React)
                                    ↓
                         State refresh: setPendingRequests()
                                    ↓
                         UI Updated: Request removed
```

---

## Status Transitions

```
FileRecord Status Flow:
┌───────────────────────────────────────────────────────┐
│ ACTIVE ──(scheduler detects expiry)──> PENDING        │
│   ↑                                         ↓          │
│   │                               (provider deletes)   │
│   │                                         ↓          │
│   │──(user rejects)────────────────────> DELETED      │
│   │                                                    │
│   └──(never triggered)───────────────────────> ...   │
└───────────────────────────────────────────────────────┘

DeletionRequest Status Flow:
┌───────────────────────────────────────────────────────────────────────┐
│ PENDING                                                               │
│   ├─(user approves)──> USER_APPROVED ──(provider approves)──>        │
│   │                                    PROVIDER_APPROVED (end)        │
│   │                                                                   │
│   │               ┌──(provider rejects)──> PROVIDER_REJECTED (end)   │
│   │               │                                                   │
│   │               └──(user rejects)──────> USER_REJECTED (end)       │
│   │                                                                   │
│   └──(never triggered)──────────────────────────────────> ... (stuck)│
└───────────────────────────────────────────────────────────────────────┘

Notification Status Flow:
┌─────────────────────────┐
│ UNREAD ──(user marks)──> READ │
└─────────────────────────┘
```

---

## Troubleshooting Decision Tree

```
❌ File not uploaded?
   ├─→ Check S3 credentials & permissions
   ├─→ Verify bucket exists
   ├─→ Check browser network tab for 4xx/5xx
   └─→ Examine backend logs for "uploadObject" errors

❌ Deletion request not created?
   ├─→ Is FileExpirySchedulerService running?
   │   └─→ Check backend logs for "processExpiredFiles" 
   ├─→ Is Redis running?
   │   └─→ Check BullMQ queue for jobs
   ├─→ Is expiryTime in the past?
   │   └─→ Update manually: UPDATE file_records SET expiry_time = now()
   └─→ Are there errors in logs table?
       └─→ Check DELETE permission on deletion_requests

❌ Notification not showing?
   ├─→ Is notifications table populated?
   │   └─→ SELECT * FROM notifications WHERE user_id = '...'
   ├─→ Is user dashboard refreshed?
   │   └─→ Try F5 refresh
   ├─→ Check browser console for errors
   └─→ Verify JWT token is still valid

❌ Provider can't see requests?
   ├─→ Is provider logged in as CLOUD_PROVIDER role?
   │   └─→ Check user.role in database
   ├─→ Are there USER_APPROVED records?
   │   └─→ SELECT * FROM deletion_requests WHERE status='USER_APPROVED'
   ├─→ Check API response: GET /api/deletion-workflow/requests/provider
   └─→ Verify provider endpoint is called, not user endpoint

❌ File not deleted from S3?
   ├─→ Check cloud provider dashboard for errors
   ├─→ Verify S3 delete permission
   ├─→ Is s3Key correct?
   │   └─→ SELECT s3_key FROM file_records WHERE id = '...'
   ├─→ Check logs table for FILE_DELETED entry
   └─→ Try manual delete: aws s3 rm s3://bucket/path

❌ Logs not showing?
   ├─→ Is logs table populated?
   │   └─→ SELECT COUNT(*) FROM logs;
   ├─→ Is Admin logged in?
   ├─→ Check API: GET /api/logs
   └─→ Verify LogService.log() calls
```

---

## Success Metrics

✅ **Availability**: Backend and frontend both respond without errors  
✅ **Upload**: File appears in S3 + file_records table  
✅ **Expiry**: Deletion request created within 30s  
✅ **Notification**: User sees pending request  
✅ **Explanation**: reason field populated with AI text  
✅ **Approval**: User can approve (status → USER_APPROVED)  
✅ **Provider**: Provider sees and can approve request  
✅ **Deletion**: File removed from S3 after provider approval  
✅ **Logging**: 5+ log entries in centralized table  
✅ **Admin Dashboard**: Timeline shows all events chronologically
