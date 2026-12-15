# source this before setup.sh or words.py: lets Whisper download when its file host is reachable, else fails fast (no hang)
export HF_HUB_DISABLE_XET=1
if curl -sS -o /dev/null -m 10 https://us.aws.cdn.hf.co/ 2>/dev/null; then unset HF_HUB_OFFLINE; else export HF_HUB_OFFLINE=1; fi
