cd "$(dirname "$0")"
u() { timeout 2400 codex exec --skip-git-repo-check -s workspace-write -i "$2" - < "$1.txt" > "$1.log" 2>&1; echo "$1 kraj $?"; }
export -f u
printf '%s\n' "put-hrast ../stil-hrast.png" "put-orah ../stil-orah.png" "put-gradski ../stil-gradski.png" "sobe-orah ../stil-orah.png" "sobe-gradski ../stil-gradski.png" "sobe-hrast ../stil-hrast.png" | xargs -P 4 -L 1 bash -c 'u "$0" "$1"'
ls -la *.png
