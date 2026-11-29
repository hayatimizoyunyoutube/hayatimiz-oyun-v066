<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Her güncellemeden önce yedek al

- Kullanıcı talebiyle kod, sürüm, rota veya doküman değişikliği yapılmadan önce mutlaka anlık durum ZIP olarak alınır.
- Yedek adı: `yedek/hayatimiz-oyun-yedek-YYYY-MM-DD-vA.B.C.zip`; `vA.B.C` güncel `package.json` sürümüdür.
- `node_modules`, `.next`, `yedek` ve `.git` ZIP dışında bırakılır; `.env.local` yerel geri dönüş için dahil edilir, asla sohbette veya kaynak kodda gösterilmez.
- ZIP sonrası dosya sayısı, çekirdek dosyalar ve sürüm doğrulanmadan değişikliğe başlanmaz.
- Aynı gün/aynı sürümde birden fazla güncelleme varsa `-1`, `-2` gibi ek son ek kullanılır; önceki yedek üzerine yazılmaz.

