# User Management Setup Guide

This guide explains how user management works in your Team Meeting Intel app.

## Overview

- Users are automatically created when they sign in with Google OAuth
- Each meeting is linked to a user
- Users can only see their own meetings

## Step 1: Add User Table to Database

Run this SQL in Supabase Dashboard → SQL Editor:

```sql
-- Add User table
CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- Create unique index on email
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");

-- Add userId column to Meeting table (if it doesn't exist)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'Meeting' AND column_name = 'userId'
    ) THEN
        ALTER TABLE "Meeting" ADD COLUMN "userId" TEXT;
    END IF;
END $$;

-- Add foreign key constraint for Meeting.userId
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'Meeting_userId_fkey'
    ) THEN
        ALTER TABLE "Meeting" 
        ADD CONSTRAINT "Meeting_userId_fkey" 
        FOREIGN KEY ("userId") 
        REFERENCES "User"("id") 
        ON DELETE CASCADE 
        ON UPDATE CASCADE;
    END IF;
END $$;
```

## Step 2: Regenerate Prisma Client

After adding the User table, regenerate Prisma client:

```bash
cd backend
npm run db:generate
```

## Step 3: How It Works

### User Creation
- When a user signs in with Google OAuth, NextAuth automatically:
  1. Calls `/api/users/get-or-create` endpoint
  2. Creates a new user in the database if they don't exist
  3. Updates user info (name, image) if they already exist
  4. Stores the user ID in the session

### Meeting Creation
- When creating a meeting, the frontend:
  1. Gets the user ID from the session
  2. Sends it to the backend with the meeting title
  3. Backend creates the meeting linked to that user

### Viewing Meetings
- The dashboard automatically filters meetings by the logged-in user
- Users only see their own meetings

## Step 4: Testing

1. **Sign in with Google:**
   - Go to http://localhost:3000
   - Click "Sign In with Google"
   - Complete OAuth flow

2. **Check User Created:**
   - Go to Supabase Dashboard → Table Editor
   - Check the `User` table - you should see your user record

3. **Create a Meeting:**
   - Go to Dashboard
   - Click "New Meeting"
   - Create a meeting
   - Check Supabase - the meeting should have your `userId`

4. **Verify Filtering:**
   - Sign in with a different Google account
   - You should only see meetings created by that account

## API Endpoints

### User Endpoints

- `POST /api/users/get-or-create` - Creates or updates a user (used by NextAuth)
  ```json
  {
    "email": "user@example.com",
    "name": "John Doe",
    "image": "https://..."
  }
  ```

- `GET /api/users/:id` - Get user by ID with their meetings

### Meeting Endpoints (Updated)

- `GET /api/meetings?userId=xxx` - Get meetings for a specific user
- `POST /api/meetings` - Create meeting (now requires `userId`)
  ```json
  {
    "title": "Meeting Title",
    "userId": "user-id-here"
  }
  ```

## Database Schema

```
User
├── id (String, Primary Key)
├── email (String, Unique)
├── name (String, Optional)
├── image (String, Optional)
├── createdAt (DateTime)
└── updatedAt (DateTime)

Meeting
├── id (String, Primary Key)
├── title (String)
├── transcript (String, Optional)
├── userId (String, Foreign Key → User.id)
├── createdAt (DateTime)
└── tasks (Relation → Task[])

Task
├── id (String, Primary Key)
├── meetingId (String, Foreign Key → Meeting.id)
├── description (String)
├── assignee (String)
├── deadline (String, Optional)
├── status (String, Default: "open")
└── createdAt (DateTime)
```

## Troubleshooting

### Users not being created
- Check backend logs for errors
- Verify `/api/users/get-or-create` endpoint is accessible
- Check NextAuth callbacks in `frontend/src/app/api/auth/[...nextauth]/route.ts`

### Meetings not showing
- Verify `userId` is being passed when creating meetings
- Check session has `user.id`
- Verify database has `userId` column in Meeting table

### Foreign key errors
- Make sure User table exists before creating meetings
- Check that `userId` values match actual User IDs in database

