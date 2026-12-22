# Static release

The site is root-relative and needs an HTTP server at the root of a domain or subdomain. Paths are query parameters and in-page anchors. No rewrite, backend, environment key or generation service is needed. Do not open dist/index.html via file://. Do not deploy the repository itself.

## Build and serve
```sh
npm ci --ignore-scripts
npm run build
npm run preview -- --host 127.0.0.1 --strictPort
```

The production directory is dist. Local preview is for validation. Check /, /?scent=veil#notes and /?scent=rouge#house, reload, then play and seek the film. Use a new filename for each build to avoid carrying over obsolete files. Extract the archive into a clean web root.

```sh
archive="noire-v2-$(date +%Y%m%d-%H%M%S).zip"
(cd dist && zip -qr "../$archive" .)
unzip -tq "$archive"
```

The delivered `noire-v2-static.zip` has 41 files and a size of 15,381,060 bytes. SHA-256 is `45896d589eb8fc5241d2511d49114e6d373c5bb8f88b37fc938577e02e40be67`. The extracted files matched the fresh production build byte for byte. This checksum identifies this archive only. Modification times can change a rebuilt ZIP.

## Netlify target
The included netlify.toml sets the build command, Node version, npm flags and publish directory. Checked against the [Vite static deploy guide](https://vite.dev/guide/static-deploy.html), [file configuration](https://docs.netlify.com/build/configure-builds/file-based-configuration/) and [headers](https://docs.netlify.com/manage/routing/headers/). For a repository-based deployment keep that file at the project root. For artifact-only hosting configure its headers separately. Cache fingerprinted assets long-term and revalidate the stable media filenames. Keep same-origin script, media and font access and permit inline styles used by the camera. Support byte ranges, video/webm, video/mp4, image/webp and font/woff2.

Validated locally with Python tomllib, the configured build and Vite preview. Root and query routes returned HTML 200. Both film encodings and the master WebP returned 206 with the expected content types and ranges. No remote account, upload, DNS change or live provider build performed. Host-level header application, CDN behavior, field vitals and final device review remain deployment checks. Keep the previous archive for rollback.

## Offline demos · 22 December 2026

The [two private review downloads](https://github.com/Oussema-gif/NOIRE/releases/tag/demos-2.1.0) open from extracted folders. Reproduce them with `npm run demos` and the system `zip` utility. The comparison includes portfolio material. Keep both archives out of the web root. The hosting instructions above apply only to the normal `npm run build` output. Archive sizes and checksums in the earlier release notes describe those historical files.
