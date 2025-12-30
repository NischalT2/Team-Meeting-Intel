# External Services Guide

This document explains which external services you need to connect and which are optional.

## ✅ Required Services (Must Have)

### 1. **Supabase (Database)** ✅ Already Set Up
- **Status**: You've already connected this!
- **What it does**: Stores all your data (users, meetings, tasks, transcripts)
- **Setup**: Already done - you have the connection string in `backend/.env`

### 2. **Google OAuth (Authentication)** ✅ Already Set Up
- **Status**: You've already configured this!
- **What it does**: Allows users to sign in with their Google account
- **Setup**: Already done - you have credentials in `frontend/.env.local`
- **Where to get it**: https://console.cloud.google.com/
  - Create OAuth client ID
  - Add redirect URI: `http://localhost:3000/api/auth/callback/google`

### 3. **OpenAI API (Transcription & AI)** ⚠️ REQUIRED for Core Features
- **Status**: **You need to set this up**
- **What it does**: 
  - Transcribes audio to text (Whisper API)
  - Extracts action items from transcripts (GPT)
  - Generates meeting summaries
- **Cost**: Pay-per-use (typically $0.006 per minute of audio)
- **Setup Steps**:
  1. Go to https://platform.openai.com/api-keys
  2. Sign up or log in
  3. Add payment method (required to use API)
  4. Create a new API key
  5. Add to `backend/.env`:
     ```env
     OPENAI_API_KEY=sk-your-actual-key-here
     ```
- **Without it**: 
  - ❌ Audio transcription won't work
  - ❌ Action item extraction won't work
  - ✅ Everything else works (meetings, tasks, search, etc.)

## 🔧 Optional Services (Nice to Have)

### 4. **Slack Webhook** (Optional)
- **What it does**: Sends notifications to Slack when tasks are created
- **Setup**: Only if you want Slack notifications
- **Where to get it**: https://api.slack.com/apps
- **Add to `backend/.env`**:
  ```env
  SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
  ```
- **Without it**: App works fine, just no Slack notifications

### 5. **GitHub Token** (Optional)
- **What it does**: Creates GitHub issues automatically from tasks
- **Setup**: Only if you want GitHub integration
- **Where to get it**: https://github.com/settings/tokens
- **Add to `backend/.env`**:
  ```env
  GITHUB_TOKEN=ghp_your-token-here
  GITHUB_REPO=owner/repo-name
  ```
- **Without it**: App works fine, just no GitHub issue creation

## 📋 Quick Checklist

### Minimum Setup (App Works, But Limited Features)
- ✅ Supabase database (DONE)
- ✅ Google OAuth (DONE)
- ❌ OpenAI API (NEED TO ADD)
  - Without this: Can't transcribe audio or extract action items
  - But you can still: Create meetings, add tasks manually, search, view analytics

### Full Setup (All Features Work)
- ✅ Supabase database (DONE)
- ✅ Google OAuth (DONE)
- ✅ OpenAI API (NEED TO ADD)
- ⚪ Slack webhook (OPTIONAL)
- ⚪ GitHub token (OPTIONAL)

## 🎯 What Works Without OpenAI?

If you don't add OpenAI API key yet, you can still:
- ✅ Sign in with Google
- ✅ Create meetings
- ✅ Add tasks manually
- ✅ Edit/delete tasks
- ✅ Search meetings and tasks
- ✅ View analytics
- ✅ Real-time collaboration
- ❌ Record and transcribe audio
- ❌ Auto-extract action items from transcripts

## 💡 Recommendation

**For testing/development:**
- You can use the app without OpenAI to test everything except transcription
- Add OpenAI API key when you want to test the full transcription flow

**For production:**
- OpenAI API is essential for the core value proposition
- Consider adding Slack/GitHub integrations if your team uses them

## 🔑 Current Status

Based on your setup:
- ✅ **Supabase**: Connected
- ✅ **Google OAuth**: Configured
- ⚠️ **OpenAI API**: **Need to add** (required for transcription)
- ⚪ **Slack**: Optional
- ⚪ **GitHub**: Optional

## Next Steps

1. **Get OpenAI API Key** (if you want transcription features):
   - Sign up at https://platform.openai.com
   - Add payment method
   - Create API key
   - Add to `backend/.env`

2. **Test without OpenAI** (if you want to test other features first):
   - App will work for everything except audio transcription
   - You can manually add tasks and test all other features

That's it! You only **need** OpenAI API if you want the transcription features. Everything else is already set up or optional.

