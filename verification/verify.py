"""IA-01/VVAR-01 continuation: bounded, reproducible regression execution.
Kyle Alexander Steen — original project founder and research author.
AI-assisted, unsigned. Does not grant authority or independent assurance.
"""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
import importlib.metadata
import json
import os
from pathlib import Path
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "verification" / "manifest.json"
HEX = re.compile(r"[0-9a-f]{40}|[0-9a-f]{64}")


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def git_blob(data: bytes, expected: str) -> str:
    if not HEX.fullmatch(expected):
        raise ValueError("invalid Git blob pin")
    payload = b"blob " + str(len(data)).encode("ascii") + b"\0" + data
    return (hashlib.sha1(payload) if len(expected) == 40
            else hashlib.sha256(payload)).hexdigest()


def safe_file(root: Path, name: str) -> Path:
    path = root / name
    if Path(name).is_absolute() or ".." in Path(name).parts:
        raise ValueError(f"invalid repository path: {name}")
    if not path.is_file() or not path.resolve().is_relative_to(root.resolve()):
        raise ValueError(f"missing or out-of-scope required input: {name}")
    if path.is_symlink():
        raise ValueError(f"unexpected symlink: {name}")
    return path


def input_fingerprints(root: Path, pins: dict, snapshot: bool) -> dict:
    if not pins:
        raise ValueError("empty source inventory")
    result = {}
    for name, expected in sorted(pins.items()):
        data = safe_file(root, name).read_bytes()
        observed = git_blob(data, expected)
        if snapshot and observed != expected:
            raise ValueError(f"baseline blob mismatch: {name}")
        result[name] = {"sha256": sha(data), "size": len(data),
                        "baseline_blob": expected, "observed_blob": observed}
    return result


def exact_inventory(expected: list[str], observed: list[str], label: str) -> None:
    a, b = Counter(expected), Counter(observed)
    if not a or any(n != 1 for n in a.values()) or any(n != 1 for n in b.values()) or a != b:
        raise ValueError(f"{label} differs; missing={list((a-b).elements())}; "
                         f"unexpected={list((b-a).elements())}; "
                         f"duplicate={sorted(k for k,v in b.items() if v>1)}")


def test_ids(suite: unittest.TestSuite) -> list[str]:
    ids = []
    for item in suite:
        if isinstance(item, unittest.TestSuite):
            ids.extend(test_ids(item))
        else:
            ids.append(item.id())
    return ids


def check_core_result(result: unittest.TestResult, expected: int) -> bool:
    return (expected > 0 and result.testsRun == expected and result.wasSuccessful()
            and not result.skipped and not result.expectedFailures
            and not result.unexpectedSuccesses)


def core_worker() -> int:
    """Discover once, verify exact identities, then execute the complete loaded suite."""
    config = json.loads(MANIFEST.read_text(encoding="utf-8"))["core"]
    loader = unittest.TestLoader()
    suite = loader.discover(str(ROOT / config["directory"]), pattern="test_*.py")
    ids = test_ids(suite)
    if loader.errors:
        print(json.dumps({"discovery_errors": loader.errors, "discovered": ids}))
        return 1
    try:
        exact_inventory(config["test_ids"], ids, "Core test IDs")
    except ValueError as exc:
        print(json.dumps({"inventory_error": str(exc), "discovered": ids}))
        return 1
    result = unittest.TextTestRunner(verbosity=2, failfast=False).run(suite)
    ok = check_core_result(result, len(config["test_ids"]))
    print(json.dumps({"discovered": sorted(ids), "tests_run": result.testsRun,
                      "failures": len(result.failures), "errors": len(result.errors),
                      "skipped": len(result.skipped),
                      "expected_failures": len(result.expectedFailures),
                      "unexpected_successes": len(result.unexpectedSuccesses),
                      "passed": ok}))
    return 0 if ok else 1


def run_command(label: str, argv: list[str], root: Path, out: Path, timeout: int) -> dict:
    status, code = "error", None
    stdout, stderr = b"", b""
    try:
        completed = subprocess.run(argv, cwd=root, capture_output=True, timeout=timeout,
                                   check=False, env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1"})
        stdout, stderr, code = completed.stdout, completed.stderr, completed.returncode
        status = "passed" if code == 0 else "failed"
    except subprocess.TimeoutExpired as exc:
        stdout, stderr = exc.stdout or b"", exc.stderr or b""
        status = "timeout"
    except OSError as exc:
        stderr = str(exc).encode("utf-8")
    logs = {}
    for stream, data in (("stdout", stdout), ("stderr", stderr)):
        name = label + "." + stream + ".txt"
        (out / name).write_bytes(data)
        logs[stream] = {"file": name, "sha256": sha(data), "bytes": len(data)}
    print(f"{label}: {status} (exit {code})", flush=True)
    return {"name": label, "argv": argv, "status": status, "exit_code": code, "logs": logs}


def run_isolated(label: str, argv: list[str], config: dict, out: Path,
                 timeout: int, expected_inputs: dict) -> dict:
    # Some existing tests intentionally produce a local image. Do not run them
    # against tracked files; use fresh, explicitly scoped copies for every check.
    with tempfile.TemporaryDirectory(prefix="genesis-regression-") as tmp:
        root = Path(tmp)
        tools = ["verification/verify.py", "verification/manifest.json",
                 "verification/test_verify.py"]
        for name in [*config["baseline_inputs"], *tools]:
            target = root / name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(safe_file(ROOT, name), target)
        before = input_fingerprints(root, config["baseline_inputs"], False)
        if before != expected_inputs:
            raise ValueError("isolated copy differs from inspected inputs")
        result = run_command(label, argv, root, out, timeout)
        allowed = set(config["generated_outputs"].get(label, []))
        result["generated_outputs"] = {}
        try:
            after = input_fingerprints(root, config["baseline_inputs"], False)
            changed = {k: after[k] for k in after if after[k] != before[k]}
            result["changed_inputs"] = sorted(changed)
            added = {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()} - set(before) - set(tools)
            result["unexpected_files"] = sorted(added - allowed)
            if set(changed) - allowed or result["unexpected_files"]:
                raise ValueError("unexpected mutation or output in disposable test copy")
            for name in sorted(allowed):
                if not (root / name).is_file() and result["status"] != "passed":
                    continue
                data = safe_file(root, name).read_bytes()
                result["generated_outputs"][name] = {"sha256": sha(data), "size": len(data)}
            if any(safe_file(root, name).read_bytes() != safe_file(ROOT, name).read_bytes()
                   for name in tools):
                raise ValueError("verification tool mutated in disposable test copy")
        except (ValueError, OSError) as exc:
            result["status"] = "failed"
            result["input_error"] = str(exc)
        return result


def git(root: Path, *args: str) -> str:
    return subprocess.check_output(["git", "-C", str(root), *args], text=True).strip()


def ensure_clean_revision(root: Path, expected: str | None, names: list[str]) -> str:
    if Path(git(root, "rev-parse", "--show-toplevel")).resolve() != root.resolve():
        raise ValueError("runner must be inside its own repository checkout")
    revision = git(root, "rev-parse", "HEAD")
    if expected and revision != expected:
        raise ValueError("checked-out commit does not match requested revision")
    if git(root, "status", "--porcelain", "--untracked-files=no"):
        raise ValueError("tracked working tree is modified")
    tracked = set(git(root, "ls-files", "--", *names).splitlines())
    if tracked != set(names):
        raise ValueError(f"untracked required inputs: {sorted(set(names)-tracked)}")
    return revision


def preflight(config: dict, snapshot: bool, expected: str | None) -> tuple[dict, dict]:
    if sys.flags.optimize or sys.version_info[:2] != (3, 12):
        raise ValueError("use Python 3.12 with assertions enabled")
    node = subprocess.check_output(["node", "--version"], text=True).strip()
    if not node.startswith("v24."):
        raise ValueError("use Node.js 24")
    deps = {}
    for name, version in config["python_dependencies"].items():
        installed = importlib.metadata.version(name)
        if installed != version:
            raise ValueError(f"dependency {name}: expected {version}, got {installed}")
        deps[name] = installed
    for name, version in config["node_dependencies"].items():
        expression = "require(" + json.dumps(name + "/package.json") + ").version"
        installed = subprocess.check_output(["node", "-p", expression], cwd=ROOT,
                                            text=True).strip()
        if installed != version:
            raise ValueError(f"dependency {name}: expected {version}, got {installed}")
        deps[name] = installed
    pins = config["baseline_inputs"]
    names = list(pins) + ["verification/verify.py", "verification/manifest.json",
                          "verification/test_verify.py"]
    if snapshot and expected:
        raise ValueError("a baseline snapshot is not a Git checkout; do not supply --expected-commit")
    revision = config["baseline_revision"] if snapshot else ensure_clean_revision(ROOT, expected, names)
    node_dir = ROOT / config["node_directory"]
    scripts = [str(p.relative_to(ROOT).as_posix()) for p in node_dir.glob("verify_*.cjs")]
    exact_inventory([p for p in config["node_scripts"] if Path(p).name.startswith("verify_")],
                    scripts, "Node verification inventory")
    if config["core"]:
        directory = config["core"]["directory"]
        found = [p.relative_to(ROOT).as_posix() for p in (ROOT / directory).rglob("test_*.py")]
        exact_inventory(config["core"]["files"], found, "Core test-file inventory")
    for name in config["node_scripts"]:
        if name not in pins:
            raise ValueError(f"Node script not in source inventory: {name}")
    if config["core"] and any(name not in pins for name in config["core"]["files"]):
        raise ValueError("Core test file not in source inventory")
    inputs = input_fingerprints(ROOT, pins, snapshot)
    tools = {name: sha(safe_file(ROOT, name).read_bytes()) for name in names[-3:]}
    if config["core"] and not config["core"]["test_ids"]:
        raise ValueError("empty Core test ID inventory")
    return ({"mode": "scoped-baseline-blob-snapshot" if snapshot else "clean-git-checkout",
             "revision": revision, "revision_is_checkout": not snapshot,
             "python": platform.python_version(), "node": node, "platform": platform.system(),
             "machine": platform.machine(), "dependencies": deps, "tool_sha256": tools},
            inputs)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True, help="new evidence directory outside repository")
    parser.add_argument("--expected-commit")
    parser.add_argument("--baseline-snapshot", action="store_true",
                        help="verify scoped historical source blobs; not a checkout claim")
    args = parser.parse_args()
    out = args.out.resolve()
    if out.is_relative_to(ROOT.resolve()):
        parser.error("use a new evidence directory outside the repository")
    out.mkdir(parents=True, exist_ok=False)
    report = {"schema": "genesis-bounded-regression-v1", "status": "blocked",
              "release_disposition": "HOLD", "independent_assurance": "pending",
              "results": []}
    try:
        config = json.loads(MANIFEST.read_text(encoding="utf-8"))
        report["edition"] = config["edition"]
        report["excluded_lanes"] = config["excluded_lanes"]
        report["execution_scope"] = "fresh disposable scoped input copy per check"
        report["environment"], report["inputs"] = preflight(
            config, args.baseline_snapshot, args.expected_commit)
        commands = [("runner-self-tests", [sys.executable, "verification/test_verify.py"], 60)]
        if config["core"]:
            commands.append(("python-core", [sys.executable, "-B", "verification/verify.py",
                                              "--core-worker"], 300))
        commands.extend(("node-" + Path(path).stem, ["node", path], 120)
                        for path in config["node_scripts"])
        for label, argv, timeout in commands:
            report["results"].append(run_isolated(label, argv, config, out, timeout, report["inputs"]))
        # Refuse a PASS if test execution changed a scoped input or tracked file.
        if report["inputs"] != input_fingerprints(ROOT, config["baseline_inputs"], args.baseline_snapshot):
            raise ValueError("input bytes changed during verification")
        if not args.baseline_snapshot:
            ensure_clean_revision(ROOT, report["environment"]["revision"], list(config["baseline_inputs"]))
        report["status"] = "passed" if all(r["status"] == "passed" for r in report["results"]) else "failed"
    except (ValueError, OSError, KeyError, TypeError, subprocess.SubprocessError,
            importlib.metadata.PackageNotFoundError) as exc:
        report["status"] = "blocked"
        report["blocker"] = str(exc)
        print(f"Verification blocked: {exc}", file=sys.stderr)
    (out / "report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"Bounded regression: {report['status']}; release HOLD; independent assurance pending.")
    return 0 if report["status"] == "passed" else 1


if __name__ == "__main__":
    if sys.argv[1:] == ["--core-worker"]:
        raise SystemExit(core_worker())
    raise SystemExit(main())
