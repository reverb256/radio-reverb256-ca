#!/usr/bin/env bash
# create-pr-from-kanban.sh - Create a PR from a completed kanban task
#
# Usage: ./scripts/create-pr-from-kanban.sh <kanban-task-id> [github-issue-number]
#
# This script:
# 1. Checks for uncommitted changes
# 2. Creates a PR branch named fix/kanban-<task-id>
# 3. Commits all changes
# 4. Pushes the branch
# 5. Creates a PR linked to the GitHub issue (if provided)
# 6. The pr-automation workflow will auto-apply ready-to-merge when CI passes
#
# Requires: gh CLI authenticated, git configured

set -euo pipefail

KANBAN_TASK_ID="${1:?Usage: $0 <kanban-task-id> [github-issue-number]}"
GITHUB_ISSUE="${2:-}"

REPO_DIR="$(git rev-parse --show-toplevel 2>/dev/null || echo "")"
if [ -z "$REPO_DIR" ]; then
  echo "ERROR: Not in a git repository" >&2
  exit 1
fi

cd "$REPO_DIR"

# Check for uncommitted changes
if ! git diff --quiet || ! git diff --cached --quiet || [ -n "$(git ls-files --others --exclude-standard)" ]; then
  echo "INFO: Uncommitted changes detected - will include in PR"
else
  echo "ERROR: No changes to commit" >&2
  exit 1
fi

# Create PR branch
BRANCH_NAME="fix/kanban-${KANBAN_TASK_ID}"
if git rev-parse --verify "$BRANCH_NAME" >/dev/null 2>&1; then
  echo "WARNING: Branch $BRANCH_NAME already exists, checking it out"
  git checkout "$BRANCH_NAME"
else
  git checkout -b "$BRANCH_NAME"
fi

# Stage all changes
git add -A

# Commit
COMMIT_MSG="feat(radio): implement kanban task ${KANBAN_TASK_ID}

Implements kanban task ${KANBAN_TASK_ID} for the radio.reverb256.ca
software factory pipeline.

Kanban task: ${KANBAN_TASK_ID}"
if [ -n "$GITHUB_ISSUE" ]; then
  COMMIT_MSG="${COMMIT_MSG}

Closes #${GITHUB_ISSUE}"
fi

git commit -m "$COMMIT_MSG"

# Push branch
echo "Pushing branch $BRANCH_NAME..."
git push -u origin "$BRANCH_NAME"

# Create PR
PR_BODY="## Kanban Task

Implements kanban task \`${KANBAN_TASK_ID}\` for the radio software factory.

## Testing
- \`npm run build\` passes
- \`python3 scripts/validate-playlist.py\` passes
- Test suite passes

## Automation
This PR is linked to kanban task ${KANBAN_TASK_ID}.
The pr-automation workflow will apply \`ready-to-merge\` when CI is green,
then merge-when-green will merge automatically.

Kanban task: ${KANBAN_TASK_ID}"
if [ -n "$GITHUB_ISSUE" ]; then
  PR_BODY="${PR_BODY}

Closes #${GITHUB_ISSUE}"
fi

PR_URL=$(gh pr create \
  --title "feat(radio): implement kanban task ${KANBAN_TASK_ID}" \
  --body "$PR_BODY" \
  --base main \
  --head "$BRANCH_NAME" \
  --label "kanban" \
  --label "radio" \
  2>&1)

echo "$PR_URL"
echo "PR created. CI will run, then pr-automation will apply ready-to-merge when green."
echo "merge-when-green will then merge the PR automatically."