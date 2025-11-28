# Git and GitHub Setup Script
# Run this script after installing Git

Write-Host "=== Git and GitHub Setup ===" -ForegroundColor Cyan
Write-Host ""

# Check if Git is installed
try {
    $gitVersion = git --version
    Write-Host "✓ Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Git from https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "After installation, restart your terminal and run this script again." -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "Checking Git configuration..." -ForegroundColor Cyan

# Check Git user configuration
$userName = git config --global user.name
$userEmail = git config --global user.email

if (-not $userName) {
    Write-Host "Git user name is not set." -ForegroundColor Yellow
    $name = Read-Host "Enter your name for Git commits"
    git config --global user.name $name
    Write-Host "✓ Git user name set to: $name" -ForegroundColor Green
} else {
    Write-Host "✓ Git user name: $userName" -ForegroundColor Green
}

if (-not $userEmail) {
    Write-Host "Git user email is not set." -ForegroundColor Yellow
    $email = Read-Host "Enter your email for Git commits"
    git config --global user.email $email
    Write-Host "✓ Git user email set to: $email" -ForegroundColor Green
} else {
    Write-Host "✓ Git user email: $userEmail" -ForegroundColor Green
}

Write-Host ""
Write-Host "Checking if repository is initialized..." -ForegroundColor Cyan

# Check if .git directory exists
if (Test-Path .git) {
    Write-Host "✓ Git repository already initialized" -ForegroundColor Green
} else {
    Write-Host "Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "✓ Git repository initialized" -ForegroundColor Green
}

Write-Host ""
Write-Host "Checking for uncommitted changes..." -ForegroundColor Cyan

# Check git status
try {
    $status = git status --short
    if ($status) {
        Write-Host "Found uncommitted changes:" -ForegroundColor Yellow
        git status --short
        Write-Host ""
        $add = Read-Host "Would you like to add all files and create initial commit? (y/n)"
        if ($add -eq "y" -or $add -eq "Y") {
            git add .
            $commitMsg = Read-Host "Enter commit message (or press Enter for 'Initial commit')"
            if (-not $commitMsg) {
                $commitMsg = "Initial commit"
            }
            git commit -m $commitMsg
            Write-Host "✓ Files committed" -ForegroundColor Green
        }
    } else {
        Write-Host "✓ No uncommitted changes" -ForegroundColor Green
    }
} catch {
    Write-Host "Note: This appears to be a new repository" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Checking for GitHub remote..." -ForegroundColor Cyan

# Check if remote is configured
$remote = git remote get-url origin 2>$null
if ($remote) {
    Write-Host "✓ GitHub remote configured: $remote" -ForegroundColor Green
} else {
    Write-Host "GitHub remote is not configured." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To connect to GitHub:" -ForegroundColor Cyan
    Write-Host "1. Create a new repository on GitHub.com" -ForegroundColor White
    Write-Host "2. Copy the repository URL (e.g., https://github.com/username/repo.git)" -ForegroundColor White
    Write-Host "3. Run: git remote add origin <YOUR_REPO_URL>" -ForegroundColor White
    Write-Host "4. Run: git push -u origin main" -ForegroundColor White
    Write-Host ""
    $addRemote = Read-Host "Would you like to add a GitHub remote now? (y/n)"
    if ($addRemote -eq "y" -or $addRemote -eq "Y") {
        $repoUrl = Read-Host "Enter your GitHub repository URL"
        if ($repoUrl) {
            git remote add origin $repoUrl
            Write-Host "✓ GitHub remote added" -ForegroundColor Green
            Write-Host ""
            $push = Read-Host "Would you like to push to GitHub now? (y/n)"
            if ($push -eq "y" -or $push -eq "Y") {
                git branch -M main
                git push -u origin main
                Write-Host "✓ Pushed to GitHub" -ForegroundColor Green
            }
        }
    }
}

Write-Host ""
Write-Host "=== Setup Complete ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Useful commands:" -ForegroundColor Yellow
Write-Host "  git status          - Check what files have changed" -ForegroundColor White
Write-Host "  git add .           - Stage all changes" -ForegroundColor White
Write-Host "  git commit -m 'msg' - Commit changes" -ForegroundColor White
Write-Host "  git push            - Push to GitHub" -ForegroundColor White


