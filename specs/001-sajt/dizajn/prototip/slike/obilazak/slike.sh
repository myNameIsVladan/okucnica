cd "$(dirname "$0")"
u() { timeout 3000 codex exec --skip-git-repo-check -s workspace-write -i "../stil-${1#dalje-}.png" - < "$1.txt" > "$1.log" 2>&1; echo "$1 kraj $?"; }
export -f u
printf '%s\n' "$@" | xargs -P 3 -L 1 bash -c 'u "$0"'
ls -la *.png
