#!/usr/bin/env bash
# Reinstall all Claude Code skills and plugins used with this project.
# Usage: bash setup-skills.sh
# Plugins load when a Claude Code session starts, so start a new session after running this.

FAILED=()

run() {
  echo
  echo ">>> $*"
  if ! "$@"; then
    echo "!!! FAILED: $*"
    FAILED+=("$*")
  fi
}

# Run from $HOME so `npx skills` does not pick up project-local config.
cd "$HOME" || exit 1

# 1-4: skills (installed into ~/.claude/skills)
run npx -y skills add mattpocock/skills --skill chief-of-staff retro to-spec to-tickets implement-spec -g -a claude-code -y
run npx -y skills add wheresryan22/anatomy -g -a claude-code -y
run npx -y skills add mattpocock/skills --skill teach -g -a claude-code -y
run npx -y skills add coreyhaines31/marketingskills --skill marketing-psychology -g -a claude-code -y

# 5: superpowers (the official marketplace is not configured by default, so add it first)
run claude plugin marketplace add anthropics/claude-plugins-official
run claude plugin install superpowers@claude-plugins-official

# 6: ui-ux-pro-max
run claude plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
run claude plugin install ui-ux-pro-max@ui-ux-pro-max-skill

# 7: last30days
run claude plugin marketplace add mvanhorn/last30days-skill
run claude plugin install last30days@last30days-skill

# 8-11: more skills
run npx -y skills add anthropics/skills --skill frontend-design -g -a claude-code -y
run npx -y skills add mattpocock/skills --skill grill-me -g -a claude-code -y
run npx -y skills add vercel-labs/skills --skill find-skills -g -a claude-code -y
run npx -y skills add cloudflare/security-audit-skill -g -a claude-code -y

# 12: taste-skill
run claude plugin marketplace add Leonxlnx/taste-skill
run claude plugin install taste-skill@taste-skill

# 13: graphify (knowledge graph of the code — CLI for the graphify skill in sanmartin3-src/.claude/skills)
run pip install -q graphifyy

# 14: claude-bughunter (security review skills; approved by Yahav 30.11)
run claude plugin marketplace add elementalsouls/Claude-BugHunter
run claude plugin install claude-bughunter@elementalsouls

# 15-16: Blender (approved by Yahav 30.11) — mcp-for-blender needs Blender running on the user's computer
run claude plugin marketplace add ahujasid/mcp-for-blender
run claude plugin install mcp-for-blender@mcp-for-blender
run claude plugin marketplace add arjun988/blender-skills
run claude plugin install blender-skills@blender-skills

echo
echo "== Installed skills (~/.claude/skills) =="
ls "$HOME/.claude/skills"
echo
echo "== Installed plugins =="
claude plugin list

echo
if [ ${#FAILED[@]} -eq 0 ]; then
  echo "All commands succeeded. Start a new Claude Code session so the plugins load."
else
  echo "These commands failed:"
  printf '  - %s\n' "${FAILED[@]}"
  exit 1
fi
