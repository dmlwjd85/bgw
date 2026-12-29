#!/usr/bin/env bash
# 목소리 창고 설치: 파이썬 환경과 Qwen3-TTS를 VOICE_HOME(기본 ~/.voice-studio)에 깐다.
#   bash setup.sh          → 창고 목소리로 녹음하는 데 필요한 것만 (약 8GB)
#   bash setup.sh all      → 새 목소리를 만드는 모델과 남녀 판별기까지 (약 19GB)
set -e
H="${VOICE_HOME:-$HOME/.voice-studio}"; mkdir -p "$H"; D="$(cd "$(dirname "$0")" && pwd)"
command -v ffmpeg >/dev/null || { echo "ffmpeg가 없어요. 먼저 깔아 주세요."; exit 1; }
if [ ! -x "$H/v/bin/python" ]; then
  python3 -m venv "$H/v"; "$H/v/bin/pip" install -q -U pip
  if command -v nvidia-smi >/dev/null 2>&1; then "$H/v/bin/pip" install -q torch torchaudio
  else "$H/v/bin/pip" install -q torch torchaudio --index-url https://download.pytorch.org/whl/cpu; fi
  "$H/v/bin/pip" install -q qwen-tts==0.1.1 faster-whisper praat-parselmouth pyloudnorm rapidfuzz soundfile huggingface_hub
fi
"$H/v/bin/python" "$D/studio.py" fetch base asr ${1:+custom design sex}
echo "준비 끝: $H"
