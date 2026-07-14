# Database Design

Smart Attendance uses a **Single-Table Design** in DynamoDB. This allows for extremely fast, cost-efficient queries by grouping related data together and minimizing the number of requests needed to render a page.

**Table Name:** `SmartAttendance`
**Billing Mode:** `PAY_PER_REQUEST` (Zero cost when idle)

## Key Schema

- Partition Key: `PK` (String)
- Sort Key: `SK` (String)

## Global Secondary Indexes (GSIs)

1. **GSI1**
   - Partition Key: `GSI1PK` (String)
   - Sort Key: `GSI1SK` (String)
   - Purpose: Lookup related records for an entity (e.g., all attendance records for a specific student).

## Entity Patterns

### 1. User (Student/Faculty)
- **PK**: `USER#{user_id}`
- **SK**: `META`
- **Attributes**: `name`, `email`, `role`, `collegeId`, `departmentId`, `faceRegistered`, `faceEmbedding` (128-d array)

### 2. Class/Section
- **PK**: `SEC#{section_id}`
- **SK**: `META`
- **Attributes**: `year`, `department`, `subject`

### 3. Attendance Session
- **PK**: `SEC#{section_id}`
- **SK**: `SESSION#{date}#{subject_id}`
- **Attributes**: `id`, `subject`, `department`, `year`, `section`, `facultyId`, `date`, `startTime`, `status`

### 4. Attendance Record
- **PK**: `ATT#{session_id}`
- **SK**: `STUDENT#{student_id}`
- **GSI1PK**: `USER#{student_id}`
- **GSI1SK**: `ATT#{date}#{session_id}`
- **Attributes**: `sessionId`, `studentId`, `status` (PRESENT/ABSENT), `confidence`, `markedAt`, `markedBy`

## Common Query Patterns

1. **Get Student Profile**: 
   `GetItem(PK="USER#123", SK="META")`
2. **Get Attendance for a Session**: 
   `Query(PK="ATT#sess456", SK begins_with "STUDENT#")`
3. **Get Student's Attendance History**: 
   `Query(GSI1PK="USER#123", GSI1SK begins_with "ATT#")`
4. **Get Today's Sessions for a Class**: 
   `Query(PK="SEC#cs-3a", SK begins_with "SESSION#2026-07-15#")`
