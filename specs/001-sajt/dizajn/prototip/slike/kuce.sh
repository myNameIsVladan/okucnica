# bash kuce.sh <mapa>/<uputstvo>[:slika.png,slika2.png] ... : pravi slike preko Codexa, po dva posla uporedo (P=3 za tri)
# Kad Codex padne (memorija), posao se ponovi do dva puta i pravi samo slike koje fale.
cd "$(dirname "$0")"
u() { p="${1%%:*}"; s="${1#*:}"; [ "$s" = "$1" ] && s=vodic.png; cd "${p%/*}"; n="${p##*/}"; IFS=, read -ra f <<< "$s"; a=(); for x in "${f[@]}"; do a+=(-i "$x"); done
  for k in 1 2 3; do
    { cat "$n.txt"; echo "IMPORTANT: an earlier run may have been interrupted. Keep every output file that already exists in this folder and make ONLY the missing ones."; } | timeout 3400 codex exec --skip-git-repo-check -s workspace-write -C "$PWD" "${a[@]}" - > "$n-$k.log" 2>&1; r=$?
    echo "$p pokušaj $k kraj $r $(date +%T)"; [ $r -eq 0 ] && break; grep -q "hit your usage limit" "$n-$k.log" && sleep 900 || sleep 20
  done; }
export -f u
printf '%s\n' "$@" | xargs -P "${P:-2}" -L 1 bash -c 'u "$0"'
