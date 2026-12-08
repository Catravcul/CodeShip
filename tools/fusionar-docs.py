# Uso: python3 tools/fusionar-docs.py T3 57  (en el worktree, tras un merge con choques en el plan y el CHANGELOG).
# Se queda con los dos lados; en el plan, cada fila al estado más avanzado y la de <Tid> en «🟩 PR #<n>»; en el
# CHANGELOG, una sola sección por día. Ver docs/agentes.md.
import glob
import re, sys
tid, pr = sys.argv[1], sys.argv[2]
rank = lambda l: 3 if '🟩' in l else 2 if '🟨' in l else 1
def fix(p, table):
    L = open(p).read().split('\n'); out = []; i = 0
    while i < len(L):
        if L[i].startswith('<<<<<<<'):
            j = L.index('=======', i); k = next(n for n in range(j, len(L)) if L[n].startswith('>>>>>>>'))
            a, b = L[i+1:j], L[j+1:k]
            if table:
                key = lambda l: (re.match(r'\| \*\*(T\w+)', l) or [None, l])[1]
                best = {}
                for l in a + b:
                    kk = key(l)
                    if kk not in best or rank(l) > rank(best[kk]): best[kk] = l
                seen = []
                for l in a + b:
                    if key(l) not in seen: seen.append(key(l)); out.append(best[key(l)])
            else:
                out += a + b
            i = k + 1
        else:
            out.append(L[i]); i += 1
    t = '\n'.join(out)
    if table:
        t = '\n'.join(re.sub(r'\| [^|]*\|$', f'| 🟩 PR #{pr} |', l) if l.startswith(f'| **{tid} ') else l for l in t.split('\n'))
    else:
        for day in sorted(set(re.findall(r'^## (\d{4}-\d{2}-\d{2})$', t, re.M))):
            h = '## ' + day
            while t.count(h + '\n') > 1:
                a = t.index(h + '\n'); b = t.index(h + '\n', a + 5)
                t = t[:b].rstrip('\n') + '\n' + t[b + len(h + '\n'):].lstrip('\n')
    open(p, 'w').write(t)
fix(sorted(glob.glob('docs/plan-*.md'))[-1], True); fix('CHANGELOG.md', False)
