# Installation Guide

## If you encounter PowerShell execution policy errors:

### Option 1: Run npm from Command Prompt (CMD)
Open Command Prompt (not PowerShell) and run:
```cmd
cd WebReact
npm install
```

### Option 2: Change PowerShell Execution Policy (Run as Administrator)
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Then run:
```powershell
cd WebReact
npm install
```

### Option 3: Bypass execution policy for single command
```powershell
cd WebReact
powershell -ExecutionPolicy Bypass -Command "npm install"
```

## After Installation

Once npm install completes successfully, start the dev server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Common Issues

### Port already in use
Vite will automatically use the next available port if 3000 is taken.

### Module not found errors
Make sure you're in the WebReact directory when running npm commands.

### TypeScript errors
These are usually just warnings and won't prevent the app from running. You can fix them gradually.

