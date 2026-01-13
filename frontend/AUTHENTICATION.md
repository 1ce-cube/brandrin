# Authentication Guide

## Overview

The application now includes authentication functionality. All pages (except login) are protected and require authentication to access.

## Default Credentials

- **Username:** `admin`
- **Password:** `admin`

## Accessing Pages

### Login Page
**URL:** `http://localhost:3000/login`

- This is the only public page
- Enter username and password to authenticate
- After successful login, you'll be redirected to the page you were trying to access (or home page)

### Create User Page
**URL:** `http://localhost:3000/create-user`

- Only accessible when authenticated
- Allows creating new users
- Shows list of all existing users
- Users are stored in browser's localStorage

### Protected Pages
All other pages require authentication:
- Home page: `/`
- Service pages: `/service` or `/service/[slug]`

If you try to access these without being logged in, you'll be redirected to the login page.

## Features

### Authentication State
- Authentication state is persisted in localStorage
- You'll stay logged in even after refreshing the page
- Logout clears the authentication state

### User Management
- Create new users from the "Create User" page
- All users are stored in localStorage
- Default admin user cannot be deleted
- Username must be unique

### Header Navigation
When authenticated, the header shows:
- Welcome message with username
- "Create User" button
- "Logout" button

## How It Works

1. **Redux Store:** Authentication state is managed in Redux (`authSlice`)
2. **Protected Routes:** `ProtectedRoute` component wraps all protected pages
3. **LocalStorage:** Users and auth state are stored in browser's localStorage
4. **Auto-redirect:** Unauthenticated users are redirected to login page

## Testing

1. Start the dev server: `npm run dev`
2. Try accessing `/` - you'll be redirected to `/login`
3. Login with `admin` / `admin`
4. You'll be redirected to the home page
5. Navigate to `/create-user` to create new users
6. Click "Logout" to log out

## Security Notes

⚠️ **Important:** This is a client-side only authentication system. For production use, you should:
- Implement server-side authentication
- Use secure password hashing
- Add JWT tokens or session management
- Implement proper user roles and permissions
- Add password reset functionality
- Implement account lockout after failed attempts

The current implementation is suitable for development and demonstration purposes only.

