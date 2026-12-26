#!/usr/bin/env bash
set -Eeuo pipefail

LANG_CODE="fa"
VERSION="latest"
REPO_OWNER="soheil819"
REPO_NAME="zomorod-pasarguard-ava"
PASARGUARD_ROOT="/opt/pasarguard"
ZOMOROD_ROOT="/opt/zomorod"
PYTHON_BOOTSTRAP_DIR="/var/lib/pasarguard/zomorod/python"
TEMPLATE_DIR="/var/lib/pasarguard/templates/subscription"
TEMPLATE_FILE="${TEMPLATE_DIR}/index.html"
ENV_FILE="${PASARGUARD_ROOT}/.env"
TMP_DIR=""
BACKUP_DIR=""
SOURCE_REF="main"
MODE="install"
RESTART_PANEL="never"
INTEGRATION_STAGED=0
INTEGRATION_STATE="partial"

usage() {
  cat <<'EOF'
Zomorod Template + Special Plugin installer for PasarGuard

Usage:
  install.sh [--lang fa|en|ru|zh] [--version latest|<tag>] [--no-restart|--restart]
  install.sh --update [--lang fa|en|ru|zh]

After the first install:
  sudo zomorod update

Safety:
  Default: hot-apply the template and integration without restarting services.
  --no-restart stages new Python routes; they may remain unavailable until a suitable restart.
  --restart explicitly invokes PasarGuard's CLI, which may restart the whole stack.
  The installer never invokes direct Docker lifecycle commands or reboots the host.

Examples:
  install.sh
  install.sh --lang fa --restart  # Fresh install, only when a stack restart is acceptable
  install.sh --lang en --no-restart
EOF
}

log() { printf '\033[1;32m[Zomorod]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[Zomorod]\033[0m %s\n' "$*" >&2; }
fail() { printf '\033[1;31m[Zomorod]\033[0m %s\n' "$*" >&2; exit 1; }

on_error() {
  local rc=$?
  local line=${BASH_LINENO[0]:-unknown}
  local cmd=${BASH_COMMAND:-unknown}
  printf '\033[1;31m[Zomorod]\033[0m installer failed at line %s (exit %s): %s\n' "$line" "$rc" "$cmd" >&2
  exit "$rc"
}
trap on_error ERR

cleanup() {
  if [[ -n "${TMP_DIR}" && -d "${TMP_DIR}" ]]; then rm -rf "${TMP_DIR}" || true; fi
  return 0
}
trap cleanup EXIT

while [[ $# -gt 0 ]]; do
  case "$1" in
    update|--update) MODE="update"; VERSION="latest"; SOURCE_REF="main"; shift ;;
    --no-restart) RESTART_PANEL="never"; shift ;;
    --restart) RESTART_PANEL="explicit"; shift ;;
    --lang) [[ $# -ge 2 ]] || fail "--lang needs a value"; LANG_CODE="$2"; shift 2 ;;
    --version) [[ $# -ge 2 ]] || fail "--version needs a value"; VERSION="$2"; shift 2 ;;
    -h|--help) usage; exit 0 ;;
    *) fail "unknown argument: $1" ;;
  esac
done

case "${LANG_CODE}" in fa|en|ru|zh) ;; *) fail "invalid language: ${LANG_CODE}" ;; esac
[[ ${EUID} -eq 0 ]] || fail "run with sudo/root"
[[ -d "${PASARGUARD_ROOT}" ]] || fail "PasarGuard was not found in ${PASARGUARD_ROOT}"
command -v python3 >/dev/null 2>&1 || fail "python3 is required"
if [[ "${VERSION}" != "latest" ]]; then
  [[ "${VERSION}" =~ ^[A-Za-z0-9._-]+$ ]] || fail "invalid source tag"
  SOURCE_REF="${VERSION}"
fi

TMP_DIR="$(mktemp -d)"
BACKUP_DIR=""

if command -v curl >/dev/null 2>&1; then
  download() { curl -fL --show-error --connect-timeout 20 --max-time 120 --retry 3 --retry-delay 2 -H 'Cache-Control: no-cache' -H 'Pragma: no-cache' "$1" -o "$2"; }
elif command -v wget >/dev/null 2>&1; then
  download() { wget -q --timeout=20 --tries=3 "$1" -O "$2"; }
else
  fail "curl or wget is required"
fi

resolve_main_source_ref() {
  [[ "${SOURCE_REF}" =~ ^[0-9a-f]{40}$ ]] && return 0
  local metadata="${TMP_DIR}/main-commit.json" sha
  if ! download "https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/commits/${SOURCE_REF}?t=$(date +%s)" "${metadata}"; then fail "could not pin the requested fork revision; no installation was performed"; fi
  sha="$(python3 - "${metadata}" <<'PY2'
import json,re,sys
try: value=json.load(open(sys.argv[1],encoding='utf-8')).get('sha','')
except Exception: value=''
print(value if re.fullmatch(r'[0-9a-f]{40}',value) else '')
PY2
)"
  if [[ "${sha}" =~ ^[0-9a-f]{40}$ ]]; then SOURCE_REF="${sha}"; log "pinned install snapshot to ${SOURCE_REF}"; else fail "GitHub did not return a valid commit SHA; no installation was performed"; fi
}

raw_url() { printf 'https://raw.githubusercontent.com/%s/%s/%s/%s?zomorod=%s' "${REPO_OWNER}" "${REPO_NAME}" "${SOURCE_REF}" "$1" "$(date +%s)"; }

backup_existing() {
  log "backing up existing Zomorod/PasarGuard files"
  if [[ -f "${TEMPLATE_FILE}" ]]; then
    cp -a "${TEMPLATE_FILE}" "${BACKUP_DIR}/subscription-index.html" || fail "could not back up subscription template"
  fi
  if [[ -f "${ENV_FILE}" ]]; then
    cp -a "${ENV_FILE}" "${BACKUP_DIR}/pasarguard.env" || fail "could not back up PasarGuard .env"
  fi
  if [[ -f "/var/lib/pasarguard/zomorod/admin-subscriptions.json" ]]; then
    cp -a "/var/lib/pasarguard/zomorod/admin-subscriptions.json" "${BACKUP_DIR}/admin-subscriptions.json" || fail "could not back up namespace state"
  fi
  local existing
  for existing in "${ZOMOROD_ROOT}/plugin" "${ZOMOROD_ROOT}/backend" "${ZOMOROD_ROOT}/uninstall.sh" /usr/local/bin/zomorod; do
    [[ ! -e "$existing" ]] || cp -a "$existing" "${BACKUP_DIR}/" || fail "could not back up existing Zomorod files"
  done
  log "backup stage complete"
  return 0
}

install_repo_prebuilt() {
  local manifest="${TMP_DIR}/index.parts" archive="${TMP_DIR}/index.html.gz" part_file part count index
  log "using repository prebuilt UI to preserve the original Zomorod appearance"
  download "$(raw_url prebuilt/index.parts)" "${manifest}" || return 1
  read -r count < "${manifest}"
  [[ "${count}" =~ ^[1-9][0-9]?$ ]] || return 1
  : > "${archive}"
  for ((index=0; index<count; index++)); do
    printf -v part '%02d' "${index}"
    part_file="${TMP_DIR}/part-${part}"
    download "$(raw_url prebuilt/index.html.gz.part-${part})" "${part_file}" || return 1
    cat "${part_file}" >> "${archive}"
  done
  gzip -t "${archive}" || return 1
  gzip -dc "${archive}" > "${TMP_DIR}/template.html"
}

isolate_subscription_theme_storage() {
  python3 - "${TMP_DIR}/template.html" "${LANG_CODE}" <<'PY'
from pathlib import Path
import re, sys
path=Path(sys.argv[1]); html=path.read_text(encoding="utf-8"); marker="zomorod-theme-storage-isolation"
language=sys.argv[2]
assert language in {'fa','en','ru','zh'}
html=re.sub(r'(<html\b[^>]*?)\s+data-zomorod-default-lang="[^"]*"(?=[^>]*>)',r'\1',html,count=1,flags=re.I)
html=re.sub(r'(<html\b[^>]*)(>)',lambda m:m.group(1)+f' data-zomorod-default-lang="{language}"'+m.group(2),html,count=1,flags=re.I)
html=re.sub(rf'\s*<script id="{marker}">.*?</script>\s*','\n',html,flags=re.S)
block=r'''<script id="zomorod-theme-storage-isolation">
(() => {
  if (window.__zomorodThemeStorageIsolated) return;
  window.__zomorodThemeStorageIsolated = true;
  const sourceKey='theme', scopedKey='zomorod-theme', proto=Storage.prototype;
  const nativeGet=proto.getItem, nativeSet=proto.setItem, nativeRemove=proto.removeItem;
  proto.getItem=function(key){ return nativeGet.call(this,key===sourceKey?scopedKey:key); };
  proto.setItem=function(key,value){ return nativeSet.call(this,key===sourceKey?scopedKey:key,value); };
  proto.removeItem=function(key){ return nativeRemove.call(this,key===sourceKey?scopedKey:key); };
})();
</script>'''
head=re.search(r'<head\b[^>]*>',html,flags=re.I)
if head: html=html[:head.end()]+'\n'+block+html[head.end():]
elif '</head>' in html.lower(): html=re.sub(r'</head>',block+'\n</head>',html,count=1,flags=re.I)
else: html=block+'\n'+html
# Keep the upstream attribution footer intact, but never expose its demo brand
# as the subscription header while Zomorod runtime settings are bootstrapping.
brand_marker='className:"treasury-brand"'
cursor=0
while True:
    brand_at=html.find(brand_marker,cursor)
    if brand_at < 0:
        break
    segment_end=min(len(html),brand_at+700)
    segment=html[brand_at:segment_end]
    segment=re.sub(r'("aria-label":")ganj(")',r'\1زمرد\2',segment,count=1,flags=re.I)
    segment=re.sub(r'(children:")ganj(")',r'\1زمرد\2',segment,count=1,flags=re.I)
    html=html[:brand_at]+segment+html[segment_end:]
    cursor=brand_at+len(segment)
footer_at=html.find('Powered by')
if footer_at >= 0:
    footer_end=min(len(html),footer_at+420)
    footer_segment=html[footer_at:footer_end]
    footer_segment=re.sub(r'(children:")ganj(")',r'\1GANJ\2',footer_segment,count=1)
    html=html[:footer_at]+footer_segment+html[footer_end:]
path.write_text(html,encoding="utf-8")
PY
}

install_template() {
  log "downloading Zomorod-Ava multilingual subscription UI (default: ${LANG_CODE})"
  install_repo_prebuilt || fail "could not download the pinned fork prebuilt template"
  grep -qi '<!doctype html' "${TMP_DIR}/template.html" || fail "downloaded template is not valid HTML"
  [[ $(wc -c < "${TMP_DIR}/template.html") -gt 100000 ]] || fail "downloaded template is unexpectedly small"
  isolate_subscription_theme_storage
  install -m 0644 "${TMP_DIR}/template.html" "${TEMPLATE_FILE}"
}

install_plugin_files() {
  local file
  log "downloading Zomorod plugin and backend files"
  for file in plugin/zomorod-special.js plugin/zomorod-runtime.js plugin/integrate-dashboard.sh plugin/update-from-panel.sh plugin/sitecustomize.py plugin/zomorod-sw.js plugin/zomorod-pwa-client.js backend/zomorod_admin_subscriptions.py backend/zomorod_pwa.py; do
    download "$(raw_url "${file}")" "${TMP_DIR}/$(basename "${file}")" || fail "could not download ${file}"
  done
  install -m 0644 "${TMP_DIR}/zomorod-special.js" "${ZOMOROD_ROOT}/plugin/zomorod-special.js"
  install -m 0644 "${TMP_DIR}/zomorod-runtime.js" "${ZOMOROD_ROOT}/plugin/zomorod-runtime.js"
  install -m 0755 "${TMP_DIR}/integrate-dashboard.sh" "${ZOMOROD_ROOT}/plugin/integrate-dashboard.sh"
  install -m 0755 "${TMP_DIR}/update-from-panel.sh" "${ZOMOROD_ROOT}/plugin/update-from-panel.sh"
  install -m 0644 "${TMP_DIR}/zomorod_admin_subscriptions.py" "${ZOMOROD_ROOT}/backend/zomorod_admin_subscriptions.py"
  # Persist Python routing across container recreation. /var/lib/pasarguard is
  # already the official PasarGuard host volume, so these files exist before
  # python main.py starts in every newly-created panel container.
  install -m 0644 "${TMP_DIR}/sitecustomize.py" "${PYTHON_BOOTSTRAP_DIR}/sitecustomize.py"
  install -m 0644 "${TMP_DIR}/zomorod_admin_subscriptions.py" "${PYTHON_BOOTSTRAP_DIR}/zomorod_admin_subscriptions.py"
  install -m 0644 "${TMP_DIR}/zomorod_pwa.py" "${ZOMOROD_ROOT}/backend/zomorod_pwa.py"
  install -m 0644 "${TMP_DIR}/zomorod_pwa.py" "${PYTHON_BOOTSTRAP_DIR}/zomorod_pwa.py"
  install -m 0644 "${TMP_DIR}/zomorod-sw.js" "${PYTHON_BOOTSTRAP_DIR}/zomorod-sw.js"
  install -m 0644 "${TMP_DIR}/zomorod-pwa-client.js" "${PYTHON_BOOTSTRAP_DIR}/zomorod-pwa-client.js"
}


install_pwa_requirements() {
  # Install optional Web Push dependencies in an isolated persistent directory,
  # outside PasarGuard's own venv. Both PWA and Push remain OFF by default.
  local dest="/var/lib/pasarguard/zomorod/push-deps"
  if [[ -f "${dest}/pywebpush/__init__.py" ]]; then
    return 0
  fi
  mkdir -p "${dest}"
  log "installing isolated Web Push prerequisites (inactive until enabled by Owner)"
  if ! python3 -m pip install --quiet --no-input --disable-pip-version-check \
    --timeout 15 --retries 1 --target "${dest}" 'pywebpush>=2,<3'; then
    warn "Web Push prerequisite installation is pending; PWA remains available and Push stays disabled"
  fi
}

install_cli() {
  log "installing Zomorod update command"
  download "$(raw_url cli/zomorod)" "${TMP_DIR}/zomorod-cli" || fail "could not download cli/zomorod"
  chmod +x "${TMP_DIR}/zomorod-cli"
  install -m 0755 "${TMP_DIR}/zomorod-cli" /usr/local/bin/zomorod
  # Keep the matching uninstaller alongside the installed plugin so uninstall
  # works without GitHub connectivity and does not execute a moving remote URL.
  download "$(raw_url uninstall.sh)" "${TMP_DIR}/zomorod-uninstall" || fail "could not download uninstall.sh"
  bash -n "${TMP_DIR}/zomorod-uninstall" || fail "invalid uninstaller received"
  install -m 0755 "${TMP_DIR}/zomorod-uninstall" "${ZOMOROD_ROOT}/uninstall.sh"
}

configure_pasarguard() {
  log "checking PasarGuard template configuration"
  mkdir -p "$(dirname "${ENV_FILE}")"; touch "${ENV_FILE}"
  python3 - "${ENV_FILE}" <<'PY'
from pathlib import Path
import re, sys
path=Path(sys.argv[1]); text=path.read_text(encoding="utf-8") if path.exists() else ""
values={"CUSTOM_TEMPLATES_DIRECTORY":'"/var/lib/pasarguard/templates/"',"SUBSCRIPTION_PAGE_TEMPLATE":'"subscription/index.html"'}
for key,value in values.items():
    pattern=re.compile(rf"(?m)^\s*{re.escape(key)}\s*=.*$"); line=f"{key}={value}"
    text=pattern.sub(line,text) if pattern.search(text) else text.rstrip()+"\n"+line+"\n"
bootstrap="/var/lib/pasarguard/zomorod/python"
pattern=re.compile(r"(?m)^\s*PYTHONPATH\s*=.*$")
match=pattern.search(text)
if match:
    raw=match.group(0).split("=",1)[1].strip().strip('"').strip("'")
    parts=[part for part in raw.split(":") if part and part != bootstrap]
    value=":".join([bootstrap]+parts)
    text=pattern.sub(f'PYTHONPATH="{value}"',text,count=1)
else:
    text=text.rstrip()+f'\nPYTHONPATH="{bootstrap}"\n'
path.write_text(text,encoding="utf-8")
PY
}

install_systemd_units() {
  command -v systemctl >/dev/null 2>&1 || { warn "systemd not detected; integration will run once only"; return 0; }
  log "updating Zomorod host-level persistence guard"
  local unit
  for unit in zomorod-integrator.service zomorod-integrator.path zomorod-integrator.timer zomorod-panel-update.service zomorod-panel-update.path; do
    download "$(raw_url "systemd/${unit}")" "${TMP_DIR}/${unit}" || fail "could not download systemd/${unit}"
    local target="/etc/systemd/system/${unit}"
    target="/etc/systemd/system/${unit}"
    if [[ -L "${target}" && "$(readlink "${target}" 2>/dev/null || true)" == "/dev/null" ]]; then
      warn "unmasking stale Zomorod unit ${unit}"
      rm -f "${target}"
    fi
    install -m 0644 "${TMP_DIR}/${unit}" "${target}"
  done
  systemctl daemon-reload
  systemctl enable --now zomorod-integrator.path >/dev/null 2>&1 || warn "path watcher could not be enabled"
  systemctl enable --now zomorod-panel-update.path >/dev/null 2>&1 || warn "panel update watcher could not be enabled"
  systemctl enable zomorod-integrator.timer >/dev/null 2>&1 || warn "fallback timer could not be enabled"
  systemctl restart zomorod-integrator.timer >/dev/null 2>&1 || warn "fallback timer could not be restarted"
  # The integrator is deliberately oneshot: path changes trigger it immediately,
  # while a low-frequency timer provides self-healing after container recreation.
  # Keeping it resident and scanning Docker every minute caused needless CPU/I/O.
  systemctl start zomorod-integrator.service >/dev/null 2>&1 || warn "initial reconciliation could not be started"
}

write_install_state() {
  python3 - "${SOURCE_REF}" "${MODE}" "${INTEGRATION_STATE}" <<'PY2'
import json,re,sys
from datetime import datetime, timezone
from pathlib import Path
ref=sys.argv[1]; commit=ref if re.fullmatch(r'[0-9a-f]{40}',ref) else None
p=Path('/var/lib/pasarguard/zomorod/install-state.json'); p.parent.mkdir(parents=True,exist_ok=True)
t=p.with_suffix('.json.tmp'); t.write_text(json.dumps({'commit':commit,'source_ref':ref,'mode':sys.argv[2],'integration_state':sys.argv[3],'installed_at':datetime.now(timezone.utc).isoformat()},indent=2)+'\n',encoding='utf-8'); t.chmod(0o600); t.replace(p)
PY2
}

safe_restart_pasarguard() {
  if [[ "${RESTART_PANEL}" == "never" ]]; then
    log "No restart requested; checking whether the Python routes are already active"
    return 0
  fi

  local pasarguard_cli
  pasarguard_cli="$(command -v pasarguard)" || true
  if [[ -z "${pasarguard_cli}" || ! -x "${pasarguard_cli}" ]]; then
    warn "official pasarguard CLI was not found; no raw Docker fallback will be used"
    warn "run the official PasarGuard panel restart command later to activate Python routes"
    return 0
  fi

  warn "Explicit --restart: the official CLI may restart the entire PasarGuard stack"
  if ! "${pasarguard_cli}" restart --no-logs; then
    warn "official PasarGuard restart failed; installation is kept and routes will activate after a later successful panel restart"
    return 0
  fi

  log "waiting for PasarGuard to become available again"
  local attempt ready=0
  for attempt in $(seq 1 20); do
    if "${pasarguard_cli}" status >/dev/null 2>&1; then
      ready=1
      break
    fi
    sleep 1
  done
  [[ "${ready}" -eq 1 ]] || warn "PasarGuard status did not report ready yet; continuing with integration retries"

  log "re-applying Zomorod integration after the safe panel restart"
  for attempt in $(seq 1 15); do
    if "${ZOMOROD_ROOT}/plugin/integrate-dashboard.sh" >/dev/null 2>&1; then
      INTEGRATION_STAGED=1
    else
      INTEGRATION_STAGED=0
    fi
    if [[ -x /opt/hs-pg/plugin/integrate-dashboard.sh ]]; then
      /opt/hs-pg/plugin/integrate-dashboard.sh >/dev/null 2>&1 || true
    fi
    if [[ "${INTEGRATION_STAGED}" == 1 ]] && "${ZOMOROD_ROOT}/plugin/integrate-dashboard.sh" --check-live; then
      INTEGRATION_STATE="active"
      return 0
    fi
    sleep 1
  done

  warn "Panel restart returned but live Zomorod readiness is still unverified"
  return 0
}

main() {
  if [[ "${MODE}" == "update" ]]; then log "updating Zomorod from latest main (cache bypass enabled)"; else log "installing Zomorod"; fi
  resolve_main_source_ref
  mkdir -p "${ZOMOROD_ROOT}/plugin" "${ZOMOROD_ROOT}/backend" "${TEMPLATE_DIR}" "/var/lib/pasarguard/zomorod" "${PYTHON_BOOTSTRAP_DIR}"
  install -d -m 0700 "${ZOMOROD_ROOT}/backups"
  BACKUP_DIR="$(mktemp -d "${ZOMOROD_ROOT}/backups/$(date +%Y%m%d-%H%M%S).XXXXXX")"
  backup_existing
  install_template
  install_plugin_files
  install_pwa_requirements
  install_cli
  configure_pasarguard
  install_systemd_units

  log "activating Zomorod integration on the installed panel"
  if "${ZOMOROD_ROOT}/plugin/integrate-dashboard.sh"; then INTEGRATION_STAGED=1; else warn "initial integration is incomplete and will be retried automatically"; fi
  if [[ -x /opt/hs-pg/plugin/integrate-dashboard.sh ]]; then
    /opt/hs-pg/plugin/integrate-dashboard.sh >/dev/null 2>&1 || warn "HS-PG reintegration is pending; host guard will retry it"
  fi

  safe_restart_pasarguard
  if [[ "${INTEGRATION_STAGED}" == 1 ]]; then
    if [[ "${INTEGRATION_STATE}" != active ]]; then
      if "${ZOMOROD_ROOT}/plugin/integrate-dashboard.sh" --check-live; then INTEGRATION_STATE="active"; else INTEGRATION_STATE="pending_restart"; fi
    fi
  fi
  write_install_state

  printf '\n'
  case "${INTEGRATION_STATE}" in
    active) log "installation completed; native admin routes and dashboard are active" ;;
    pending_restart) warn "installation staged; native settings/admin store NOT yet verified active. Run sudo zomorod status after a suitable restart." ;;
    partial) warn "installation incomplete; template/dashboard/backend staging failed. The backup and files are retained for repair." ;;
  esac
  printf '  • Subscription template: %s\n' "${TEMPLATE_FILE}"
  printf '  • Plugin files:          %s\n' "${ZOMOROD_ROOT}/plugin"
  printf '  • Backend addon:         %s\n' "${ZOMOROD_ROOT}/backend/zomorod_admin_subscriptions.py"
  printf '  • Namespace data:        %s\n' "/var/lib/pasarguard/zomorod/admin-subscriptions.json"
  printf '  • Backup:                %s\n' "${BACKUP_DIR}"
  printf '  • Settings tab:          Zomorod · Special (Owner + reseller scoped)\n'
  printf '  • Theme storage:         isolated as zomorod-theme\n'
  printf '  • Persistence:           pre-start Python bootstrap + event watcher + low-frequency self-heal\n'
  printf '  • Service lifecycle:     no restart by default; --restart may restart the stack\n'
  printf '  • Update command:        sudo zomorod update\n'
  if [[ "${INTEGRATION_STATE}" == active ]]; then
    printf 'Open PasarGuard → Settings → Zomorod to manage namespaces and preferences.\n'
  elif [[ "${INTEGRATION_STATE}" == partial || "${RESTART_PANEL}" == explicit ]]; then
    return 2
  else
    printf 'Fresh installs: use --restart only if a stack restart is acceptable; otherwise restart later, then verify with sudo zomorod status.\n'
  fi
}

main "$@"
