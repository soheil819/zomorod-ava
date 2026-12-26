"""Exercise the fork's actual download/prebuilt/locale functions in a temp directory."""
import gzip
import pathlib
import shlex
import subprocess
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = (ROOT / "install.sh").read_text()

def functions(start, end):
    return SOURCE[SOURCE.index(start + "() {"):SOURCE.index(end + "() {")]

FUNCTIONS = functions("resolve_main_source_ref", "backup_existing") + functions("install_repo_prebuilt", "install_plugin_files") + functions("safe_restart_pasarguard", "main")
SHA = "a" * 40


class InstallerTests(unittest.TestCase):
    def run_installer_functions(self, lang, bad_ref=False):
        with tempfile.TemporaryDirectory() as temp:
            p = pathlib.Path(temp)
            command = f"""
set -e
REPO_OWNER=soheil819
REPO_NAME=zomorod-pasarguard-ava
SOURCE_REF=main
LANG_CODE={shlex.quote(lang)}
TMP_DIR={shlex.quote(temp)}
TEMPLATE_FILE="$TMP_DIR/installed.html"
RESTART_PANEL=never
REPO_ROOT={shlex.quote(str(ROOT))}
log() {{ :; }}
warn() {{ :; }}
fail() {{ echo "$*" >&2; exit 1; }}
download() {{
    local url="$1" dest="$2" file
    case "$url" in
      "https://api.github.com/repos/soheil819/zomorod-pasarguard-ava/commits/main?"*)
        printf '%s' '{{"sha":"{"invalid" if bad_ref else SHA}"}}' > "$dest" ;;
      "https://raw.githubusercontent.com/soheil819/zomorod-pasarguard-ava/{SHA}/prebuilt/"*)
        file="${{url%%\\?*}}"; file="${{file##*/}}"
        cp "$REPO_ROOT/prebuilt/$file" "$dest" ;;
      *) fail "unexpected URL: $url" ;;
    esac
}}
pasarguard() {{ fail "unexpected restart"; }}
{FUNCTIONS}
resolve_main_source_ref
[[ "$SOURCE_REF" == "{SHA}" ]]
install_template
safe_restart_pasarguard
"""
            result = subprocess.run(["bash", "-c", command], capture_output=True, text=True)
            if bad_ref:
                self.assertNotEqual(result.returncode, 0)
                self.assertFalse((p / "installed.html").exists())
                return
            self.assertEqual(result.returncode, 0, result.stderr)
            installed = (p / "installed.html").read_text()
            raw = gzip.decompress(b"".join(x.read_bytes() for x in sorted((ROOT / "prebuilt").glob("index.html.gz.part-*")))).decode()
            self.assertIn(f'data-zomorod-default-lang="{lang}"', installed)
            self.assertEqual(installed.count('id="zomorod-theme-storage-isolation"'), 1)
            self.assertIn("pro-usage-metric", raw)
            self.assertIn("pro-devices-card", installed)
            self.assertGreater(len(installed), 100_000)

    def test_all_languages_download_the_same_fork_prebuilt(self):
        for lang in ("fa", "en", "ru", "zh"):
            with self.subTest(lang=lang):
                self.run_installer_functions(lang)

    def test_invalid_pin_refuses_install(self):
        self.run_installer_functions("fa", bad_ref=True)
