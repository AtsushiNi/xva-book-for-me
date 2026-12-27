#!/bin/bash
# 読み上げと表示確認に使うものを animation/.cache に入れる（約90MB、Git管理外）。Linux x64、Python 3.10以上
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p .cache/dl; cd .cache
get(){ [ -f "dl/$2" ] || { curl -sSfL --retry 3 -o "dl/$2.part" "$1"; mv "dl/$2.part" "dl/$2"; }; echo "$3  dl/$2" | sha256sum -c --quiet; }
V=https://github.com/VOICEVOX
W=voicevox_core-0.16.1-cp310-abi3-manylinux_2_34_x86_64.whl
get $V/voicevox_core/releases/download/0.16.1/$W $W 8a5495f7a478c966c6b512243273a3b512210ad4e50a0dd0392ec63a928032f9
get $V/onnxruntime-builder/releases/download/voicevox_onnxruntime-1.17.3/voicevox_onnxruntime-linux-x64-1.17.3.tgz ort.tgz 72b5287fdd48dc833a9929f6e9e3826e793b54ce1202181be93f63823a222f58
get $V/voicevox_vvm/releases/download/0.16.0/2.vvm 2.vvm 4c97ff029895a819cee3ad431a77284d6af7e097ac42faa5af1c87d2bc5a9b5c
get https://github.com/r9y9/open_jtalk/releases/download/v1.11.1/open_jtalk_dic_utf_8-1.11.tar.gz dic.tgz fe6ba0e43542cef98339abdffd903e062008ea170b04e7e2a35da805902f382a
get https://registry.npmjs.org/katex/-/katex-0.16.11.tgz katex.tgz 8c5494c5f7d8e8bf73ff3fe64d4bd09a340e4878b7eec9bbd9ef8d8f3e24193f
for x in ort dic katex; do mkdir -p $x; tar xzf dl/$x.tgz -C $x --strip-components=1; done
[ -x venv/bin/python ] || python3 -m venv venv
venv/bin/pip -q --disable-pip-version-check install "./dl/$W"
command -v ffmpeg >/dev/null || { echo 'ffmpeg がありません'; exit 1; }
echo '準備完了'
