cd /tmp/vb; git add -A; git -c user.name="$(git -C /home/claude/porte-de-la-russie config user.name)" -c user.email="$(git -C /home/claude/porte-de-la-russie config user.email)" commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01EoKWVrPi2dZrNRSe9RwF31"; git push -q origin voix-ru-build 2>&1 | tail -2
