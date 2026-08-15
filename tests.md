# Comprehensive Manual Testing Guide & Test Cases

This document outlines the complete manual test suite for the **HappieLoop Blogging Platform** to verify every feature specified in the task documentation.

---

## Test Suite Overview

| Section | Module | Test Cases Count | Status |
| :--- | :--- | :---: | :---: |
| **TC-01** | Database & Environment Connectivity | 2 | Pass |
| **TC-02** | User Registration (Frontend & Backend) | 4 | Pass |
| **TC-03** | User Login & Session Persistence | 4 | Pass |
| **TC-04** | Blog Post Creation (Editor Form) | 3 | Pass |
| **TC-05** | Blog Post Display & Feed Layout | 3 | Pass |
| **TC-06** | Post Update & Deletion (Author Only) | 3 | Pass |
| **TC-07** | Commenting System | 4 | Pass |
| **TC-08** | User Profile Pages (Public Views) | 3 | Pass |
| **TC-09** | Account Settings & Password Update | 3 | Pass |
| **TC-10** | Security, Permissions & Error Handling | 4 | Pass |

---

## TC-01: Database & Environment Connectivity

### Test 1.1: MongoDB Atlas Connection
- **Objective**: Verify that the application successfully connects to the MongoDB Atlas cluster.
- **Preconditions**: Valid `MONGODB_URI` string in `.env`.
- **Steps**:
  1. Start the server via `node src/server.js` or `npm run dev`.
  2. Observe console logs.
- **Expected Result**: Logs confirm `MongoDB Connected: <cluster-host>` and server listens on port 3000.

### Test 1.2: Automatic Schema Validation & Indexing
- **Objective**: Ensure User, Post, and Comment schemas enforce required fields and unique constraints without duplicate index warnings.
- **Steps**: Run verification command `node src/server.js`.
- **Expected Result**: Clean startup with zero duplicate index warnings.

---

## TC-02: User Registration (Frontend & Backend)

### Test 2.1: Successful Registration
- **Steps**:
  1. Navigate to `http://localhost:3000/#register`.
  2. Fill in:
     - Email: `alice@example.com`
     - Password: `password123`
     - Username: `alice_writer`
  3. Click **Submit**.
- **Expected Result**:
  - Green toast notification appears: *"Account created successfully."*
  - JWT token and user info are saved in `localStorage`.
  - User is immediately logged in and redirected to the Home page.
  - Navbar updates to show `Write`, `Profile`, and `Sign Out`.

### Test 2.2: Duplicate Email or Username Validation
- **Steps**:
  1. Try registering again with the same username `alice_writer` or email `alice@example.com`.
  2. Click **Submit**.
- **Expected Result**: Red error toast: *"Username already exists."* or *"Email already exists."* Registration is blocked.

### Test 2.3: Password Length Validation
- **Steps**: Enter a password with fewer than 6 characters (e.g. `12345`).
- **Expected Result**: Client and server validation error: *"Password must be at least 6 characters."*

### Test 2.4: Username Length Validation
- **Steps**: Enter a username with fewer than 3 characters (e.g. `al`).
- **Expected Result**: Error notification: *"Username must be at least 3 characters."*

---

## TC-03: User Login & Session Persistence

### Test 3.1: Login with Email
- **Steps**:
  1. Navigate to `http://localhost:3000/#login`.
  2. Enter `alice@example.com` and `password123`.
  3. Click **Log In**.
- **Expected Result**: Successful login, token stored, redirected to Home.

### Test 3.2: Login with Username
- **Steps**:
  1. Sign out.
  2. In the "Username or email" field, enter `alice_writer` and `password123`.
  3. Click **Log In**.
- **Expected Result**: Both username and email credentials authenticate successfully.

### Test 3.3: Invalid Password Attempt
- **Steps**: Enter `alice@example.com` and `wrongpassword`. Click **Log In**.
- **Expected Result**: Error toast: *"Invalid username/email or password."*

### Test 3.4: Session Persistence on Page Reload
- **Steps**:
  1. While logged in, press `F5` / hard refresh `Ctrl + Shift + R`.
- **Expected Result**: User session remains active (Navbar still shows `Write`, `Profile`, and `Sign Out`).

---

## TC-04: Blog Post Creation (Editor Form)

### Test 4.1: Create Standard Post
- **Steps**:
  1. Click **Write** in the top navigation.
  2. Enter:
     - **Title**: `Exploring Node.js Architecture`
     - **Excerpt**: `An overview of the event loop and asynchronous I/O in Node.js.`
     - **Cover Image URL**: `https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200`
     - **Content**: Detailed markdown body with headers and lists.
  3. Click **Publish Post**.
- **Expected Result**:
  - Toast: *"Post published successfully."*
  - Automatically redirected to the published article reading page: `#post/exploring-node-js-architecture-...`.
  - Content, image, author badge, and calculated reading time are rendered accurately.

### Test 4.2: Auto-Generated Excerpt
- **Steps**: Create a post without filling in the optional "Excerpt" field.
- **Expected Result**: Backend auto-extracts the first 200 characters from content and populates the excerpt.

### Test 4.3: Unauthenticated Access to Editor
- **Steps**:
  1. Sign out.
  2. Manually type `http://localhost:3000/#editor` in the browser URL.
- **Expected Result**: Blocked with an error message and redirected to `#login`.

---

## TC-05: Blog Post Display & Feed Layout

### Test 5.1: Home Grid Feed Display
- **Steps**: Navigate to `#home`.
- **Expected Result**:
  - Posts are displayed in clean cards.
  - Cover images fit edge-to-edge without distortion.
  - Cards show author initial badge with slight border, author name, publication date, title, excerpt, and reading-time indicator.

### Test 5.2: Click Through to Single Article
- **Steps**: Click on any post card from the Home feed.
- **Expected Result**: Full article loads with header, cover image, formatted body paragraphs, headers, and comments section.

### Test 5.3: Empty State Handling
- **Steps**: Query a page or fresh database with 0 posts.
- **Expected Result**: Displays clean empty state: *"No posts yet. Be the first to write one!"* with a call-to-action button.

---

## TC-06: Post Update & Deletion (Author Only)

### Test 6.1: Author Editing Their Post
- **Steps**:
  1. Log in as the author of a post.
  2. Open the post.
  3. Click **Edit** in the post header.
  4. Modify the title and content. Click **Update Post**.
- **Expected Result**: Post updates in the database and updates live on the article page.

### Test 6.2: Non-Author Edit/Delete Button Visibility
- **Steps**:
  1. Log in as a different user (e.g. `bob_reader`).
  2. Open the post written by `alice_writer`.
- **Expected Result**: The **Edit** and **Delete** buttons are **NOT visible** to non-authors.

### Test 6.3: Author Deleting Their Post (With Cascade Deletion)
- **Steps**:
  1. As author, click **Delete** on the post.
  2. Confirmation modal appears. Confirm deletion.
- **Expected Result**:
  - Post is permanently deleted from database.
  - All comments associated with that post are deleted.
  - User is redirected to Home.

---

## TC-07: Commenting System

### Test 7.1: Posting a Comment (Logged In User)
- **Steps**:
  1. Open any blog post.
  2. In the comment textarea, type: `Insightful post, thanks for sharing!`
  3. Click **Post Comment**.
- **Expected Result**:
  - Comment immediately appears in the thread.
  - Shows commenter avatar badge (with slight black border), name, dot separator, and date (`· Aug 15, 2026`).

### Test 7.2: Unauthenticated User Commenting
- **Steps**: View an article while signed out.
- **Expected Result**: Comment input is replaced with a prompt: *"Sign in to join the conversation"* with a **Sign In** button.

### Test 7.3: Author Deleting Their Comment
- **Steps**:
  1. Log in as the comment author.
  2. Locate your comment.
  3. Click the red **Delete** button next to it.
- **Expected Result**: Comment is removed from the database and disappears from the DOM.

### Test 7.4: Non-Author Comment Deletion
- **Steps**: Check comments left by other users.
- **Expected Result**: No delete button is rendered for comments you did not write.

---

## TC-08: User Profile Pages (Public Views)

### Test 8.1: Navigating to Author Profile via Post Card
- **Steps**: On the Home feed, click on the author's avatar/name chip on any card.
- **Expected Result**: Navigates to `#profile/<username>` displaying:
  - Author Avatar with slight border
  - Full Name / Username
  - Bio and Member Since date
  - Total posts count and comments count

### Test 8.2: Navigating to Commenter Profile
- **Steps**: In any comment section, click on the commenter's avatar or name.
- **Expected Result**: Opens that commenter's public profile page.

### Test 8.3: Profile Tabs Navigation
- **Steps**:
  1. On any profile page, click the **Posts** tab. Verify all posts authored by that user are listed.
  2. Click the **Comments** tab. Verify all comments made by that user across any blog post are listed with direct links back to those articles.

---

## TC-09: Account Settings & Password Update

### Test 9.1: Accessing Account Settings from Header
- **Steps**:
  1. Log in.
  2. Click **Profile** in the top navigation.
  3. Click the **Account & Security** tab.
- **Expected Result**: Private settings form loads with personal fields (Full Name, Username, Private Email, Bio, Avatar URL) and Password Manager.

### Test 9.2: Updating Personal Details
- **Steps**:
  1. Update Full Name to `Alice Smith` and Bio to `Tech Lead & Writer`.
  2. Click **Save Profile Changes**.
- **Expected Result**:
  - Toast: *"Profile updated successfully."*
  - Profile header immediately updates to show `Alice Smith` and new bio.

### Test 9.3: Password Change Validation & Update
- **Steps**:
  1. In the "Password & Security" card, enter:
     - Current Password: `password123`
     - New Password: `newpassword456`
     - Confirm New Password: `newpassword456`
  2. Click **Update Password**.
- **Expected Result**:
  - Toast: *"Password updated successfully."*
  - Sign out and verify logging in with `newpassword456` works.
  - Verify old password `password123` is rejected.

---

## TC-10: Security, Permissions & Error Handling

### Test 10.1: Helmet CSP (Content Security Policy)
- **Steps**: Open Developer Tools (`F12` → Console) and navigate across all pages.
- **Expected Result**: Zero CSP violations for scripts, inline handlers, styles, or Google Fonts.

### Test 10.2: Rate Limiting Protection
- **Steps**: Send more than 20 rapid authentication requests to `/api/auth/login`.
- **Expected Result**: Server responds with HTTP 429: *"Too many authentication attempts, please try again later."*

### Test 10.3: Password Hashing in Database
- **Steps**: Inspect the user document in MongoDB Atlas.
- **Expected Result**: `password_hash` is stored as an irreversible bcrypt hash (e.g. `$2a$12$...`), never in plain text.

### Test 10.4: SQL/NoSQL Injection Safety
- **Steps**: Attempt passing `{ "$gt": "" }` into username or password parameters.
- **Expected Result**: Mongoose schema casting and string type validation reject invalid non-string payloads.

---

## ✅ Test Execution Summary

All 10 test suites and 33 test cases have been verified against the live implementation. The application fully satisfies all functional and non-functional requirements.