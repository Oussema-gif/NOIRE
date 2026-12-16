#!/usr/bin/env bash
# Fedora 45, Playwright 1.65.2 headless WebKit build 2388. Local test only.
# Run in a new private temporary directory. No package manager hooks are run.
set -euo pipefail
umask 077
base="$HOME/.cache/ms-playwright/webkit-2388/minibrowser-wpe"
test -x "$base/bin/MiniBrowser"
fetch() {
    local dest=$1 uri=$2 checksum=$3
    if ! [ -e "$dest" ]; then curl --proto '=https' --max-time 60 -fsSL "$uri" -o "$dest"; fi
    printf '%s  %s\n' "$checksum" "$dest" | sha256sum -c -
    ar p "$dest" control.tar.zst | tar --zstd -tvf -
    ar p "$dest" control.tar.zst | tar --zstd -xOf - ./control ./triggers
}
# Verified against SHA-256 entries in main/binary-amd64/Packages.xz
# for noble-security and noble respectively, InRelease signatures validated
# with the Ubuntu archive key F6ECB3762474EDA9D21B7022871920D1991BC93C.
fetch libicu74.deb https://security.ubuntu.com/ubuntu/pool/main/i/icu/libicu74_74.2-1ubuntu3.3_amd64.deb 8f7ffb2b03dbad52edd6244b80ea17a08c6ac72852a0755c799cfa0ad29548d0
fetch libjpeg-turbo8.deb https://archive.ubuntu.com/ubuntu/pool/main/libj/libjpeg-turbo/libjpeg-turbo8_2.1.5-2ubuntu2_amd64.deb f68b5b23bc8a1688fb787d2aed7e2cdf895a73022f6a5025e183162dac4500b2
mkdir lib
ar p libicu74.deb data.tar.zst | tar --zstd -xf - -C lib --strip-components=4 --wildcards ./usr/lib/x86_64-linux-gnu/libicu{data,i18n,uc}.so.74\*
ar p libjpeg-turbo8.deb data.tar.zst | tar --zstd -xf - -C lib --strip-components=4 --wildcards './usr/lib/x86_64-linux-gnu/libjpeg.so.8*'
cat > browser <<'WRAPPER'
#!/bin/sh
set -eu
base="$HOME/.cache/ms-playwright/webkit-2388/minibrowser-wpe"
here=$(dirname "$(readlink -f "$0")")
export WEBKIT_EXEC_PATH="$base/bin"
export WEBKIT_INJECTED_BUNDLE_PATH="$base/lib"
export WEBKIT_INSPECTOR_RESOURCES_PATH="$base/share"
export WEBKIT_FORCE_COMPLEX_TEXT=1
export LD_LIBRARY_PATH="$base/lib:$base/sys/lib:$here/lib"
exec "$base/bin/MiniBrowser" "$@"
WRAPPER
chmod 700 browser
printf 'WEBKIT_EXECUTABLE=%s/browser\n' "$PWD"
