# GitHub Setup Guide

This guide will help you connect your project to GitHub and start committing versions.

## Step 1: Install Git

If Git is not installed on your system, follow these steps:

### Option A: Download Git for Windows
1. Visit: https://git-scm.com/download/win
2. Download the installer
3. Run the installer with default settings
4. **Important**: Restart your terminal/IDE after installation

### Option B: Install via Package Manager (if you have Chocolatey)
```powershell
choco install git
```

### Verify Installation
After installation, restart your terminal and run:
```powershell
git --version
```

## Step 2: Configure Git (First Time Only)

Set your name and email (used for commits):
```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## Step 3: Initialize Git Repository

Navigate to your project directory and run:
```powershell
git init
```

## Step 4: Create GitHub Repository

1. Go to https://github.com and sign in (or create an account)
2. Click the "+" icon in the top right → "New repository"
3. Name your repository (e.g., "home-menu-app")
4. **Don't** initialize with README, .gitignore, or license (we already have these)
5. Click "Create repository"

## Step 5: Connect Local Repository to GitHub

After creating the repository on GitHub, you'll see instructions. Run these commands:

```powershell
# Add all files to staging
git add .

# Create your first commit
git commit -m "Initial commit"

# Add GitHub remote (replace YOUR_USERNAME and YOUR_REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 6: Future Commits

For future changes, use this workflow:

```powershell
# Check what files have changed
git status

# Add specific files or all changes
git add .
# OR add specific files: git add backend/server.js

# Commit with a descriptive message
git commit -m "Description of your changes"

# Push to GitHub
git push
```

## Useful Git Commands

- `git status` - See what files have changed
- `git log` - View commit history
- `git diff` - See what changed in files
- `git branch` - List branches
- `git checkout -b feature-name` - Create and switch to new branch

## Authentication

If you're asked for credentials when pushing:
- **Username**: Your GitHub username
- **Password**: Use a Personal Access Token (not your password)
  - Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
  - Generate new token with `repo` permissions
  - Use this token as your password

---

**Note**: After installing Git, you may need to restart Cursor/your IDE for it to recognize Git commands.


