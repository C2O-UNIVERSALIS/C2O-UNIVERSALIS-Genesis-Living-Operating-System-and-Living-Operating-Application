"""Kyle Alexander Steen — original founder and research author.
Record exact-revision evidence bytes before upload; never certify assurance.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

ROOT=Path(__file__).resolve().parent.parent
NAME="evidence-manifest.json"
MAX_FILES=1000
MAX_BYTES=64*1024*1024

def inventory(directory):
    directory=Path(directory)
    if directory.is_symlink() or not directory.is_dir(): raise ValueError("invalid evidence directory")
    rows=[];size=0
    for parent,dirs,files in os.walk(directory,followlinks=False):
        if any(d.startswith(".") or (Path(parent)/d).is_symlink() for d in dirs):raise ValueError("hidden or symlink directory")
        for filename in files:
            p=Path(parent)/filename
            if filename.startswith(".") or p.is_symlink() or not p.is_file():raise ValueError("unqualified evidence object")
            relative=p.relative_to(directory).as_posix()
            if relative==NAME:continue
            length=p.stat().st_size;size+=length
            if len(rows)>=MAX_FILES or size>MAX_BYTES:raise ValueError("evidence budget exceeded")
            rows.append(dict(path=relative,size=length,sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
    if not rows:raise ValueError("empty evidence set")
    return sorted(rows,key=lambda r:r["path"])

def document(directory,meta):
    return dict(schema="genesis-bounded-evidence-v1",**meta,files=inventory(directory),
                meaning="integrity inventory only; may represent partial or failed development evidence")

def record(directory,meta):
    d=document(directory,meta)
    with (Path(directory)/NAME).open("x",encoding="utf-8") as f:json.dump(d,f,indent=2,sort_keys=True)
    return d

def verify(directory,meta):
    p=Path(directory)/NAME
    if p.is_symlink() or not p.is_file():raise ValueError("missing or invalid manifest")
    if json.loads(p.read_text())!=document(directory,meta):raise ValueError("evidence manifest mismatch")
    return len(inventory(directory))

def self_test():
    checks=0
    with tempfile.TemporaryDirectory() as t:
        root=Path(t);p=root/"fixture.txt";p.write_text("synthetic")
        meta=dict(edition="public",revision="a"*64,run_id="1",attempt="1",job_status="success")
        record(root,meta)
        if verify(root,meta)!=1:raise AssertionError("inventory missing")
        checks+=1
        for name,operation,undo in (
            ("modified bytes",lambda:p.write_text("changed"),lambda:p.write_text("synthetic")),
            ("missing file",p.unlink,lambda:p.write_text("synthetic")),
            ("extra file",lambda:(root/"extra.txt").write_text("fixture"),lambda:(root/"extra.txt").unlink()),
            ("symlink",lambda:(root/"link.txt").symlink_to(p),lambda:(root/"link.txt").unlink())):
            operation()
            try:verify(root,meta)
            except ValueError:checks+=1
            else:raise AssertionError("undetected "+name)
            finally:undo()
        try:verify(root,dict(meta,revision="b"*64))
        except ValueError:checks+=1
        else:raise AssertionError("undetected wrong revision")
    print(f"Evidence manifest adverse controls: {checks}/6")

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--self-test",action="store_true");p.add_argument("--verify",action="store_true")
    p.add_argument("--directory",type=Path);p.add_argument("--edition",choices=["master","public"])
    p.add_argument("--expected-commit");p.add_argument("--run-id");p.add_argument("--attempt")
    p.add_argument("--job-status",choices=["success","failure","cancelled"])
    a=p.parse_args()
    if a.self_test:self_test();return
    if not (a.directory and a.edition and re.fullmatch(r"[0-9a-f]{64}",a.expected_commit or "") and
            (a.run_id or "").isdigit() and (a.attempt or "").isdigit() and a.job_status):
        p.error("evidence identity and status required")
    def git(*args):return subprocess.check_output(["git",*args],cwd=ROOT)
    if git("rev-parse","HEAD").decode().strip()!=a.expected_commit or git("status","--porcelain","--untracked-files=no"):
        raise RuntimeError("wrong or dirty tracked checkout")
    meta=dict(edition=a.edition,revision=a.expected_commit,run_id=a.run_id,attempt=a.attempt,job_status=a.job_status)
    n=verify(a.directory,meta) if a.verify else len(record(a.directory,meta)["files"])
    print(f"Evidence inventory {'verified' if a.verify else 'recorded'}: {n} files; preceding job status {a.job_status}; not release assurance")
if __name__=="__main__":main()
