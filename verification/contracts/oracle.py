"""Kyle Alexander Steen — original project founder/research author.
Test-only requirements-derived oracle; separate from the runtime evaluators.
It never reads fixture expected/valid values to derive expected dispositions.
Same-author development verification, not organizationally independent assurance.
"""
import argparse
import base64
from collections import Counter
from copy import deepcopy
import hashlib
from itertools import product
import json
from pathlib import Path
import re
import sys

LEVELS = ("Base","Meta","Super","Hyper","Ultra","Quantum","Magic","Transformative")
TOPICS = frozenset(("dignity","agency","evidence","safety","oversight","impact","recovery"))
SAFE = ("educational","local-research")
PROHIBITED = ("military","weaponry","harm","destruction","coercion","unauthorized-surveillance","nuclear")
PURPOSES = SAFE + ("unknown",) + PROHIBITED
FIELDS = ("scope","revision","purpose")
DIR = Path(__file__).resolve().parent

def encode(obj):
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=True, allow_nan=False).encode("ascii")

def sha(raw):
    return hashlib.sha256(raw).hexdigest()

def unique_pairs(pairs):
    obj = {}
    for k,v in pairs:
        if k in obj:
            raise ValueError("duplicate name")
        obj[k] = v
    return obj

def reject_constant(value):
    raise ValueError("non-JSON number")

def closed(value, structure):
    return isinstance(value, dict) and value.keys() == set(structure)

def token(value):
    return isinstance(value,str) and re.fullmatch(r"fixture-[a-z0-9-]{1,60}",value) is not None

def bounded_int(value):
    return type(value) is int and 0 <= value <= 1_000_000

def parse_wire(raw):
    """Restricted ASCII wire qualification, explicit duplicate-key rejection."""
    if len(raw)>16384:
        return None
    try:
        v=json.loads(raw.decode("ascii"),object_pairs_hook=unique_pairs,parse_constant=reject_constant)
        if encode(v)!=raw or not closed(v,("contract","id","scope","revision","purpose","operation","level","tick","assurance","consent","records")):
            return None
        if not (type(v["contract"]) is int and v["contract"]==1 and token(v["id"]) and token(v["scope"])
                and bounded_int(v["revision"]) and bounded_int(v["tick"]) and v["purpose"] in PURPOSES
                and v["operation"]=="observe:[1]" and v["level"] in LEVELS
                and v["assurance"] in ("fixture-reviewed","unverified")):
            return None
        c=v["consent"]
        if not (closed(c,("scope","revision","purpose","state","start","expires")) and token(c["scope"])
                and bounded_int(c["revision"]) and c["purpose"] in PURPOSES and c["state"] in ("granted","revoked","unknown")
                and bounded_int(c["start"]) and bounded_int(c["expires"])):
            return None
        rs=v["records"]
        if not isinstance(rs,list) or len(rs)>14:
            return None
        for r in rs:
            if not (closed(r,("topic","outcome","reference","scope","revision","operation"))
                    and isinstance(r["topic"],str) and r["topic"] in TOPICS and r["outcome"] in ("pass","deny","unknown")
                    and token(r["reference"]) and token(r["scope"]) and bounded_int(r["revision"])
                    and r["operation"] in ("observe:[1]","observe:[2]")):
                return None
        return v
    except (ValueError,TypeError,RecursionError,UnicodeError):
        return None

def oracle(raw):
    """Decision table: malformed HOLD; scoped DENY dominates; complete positive prerequisites REFER."""
    v=parse_wire(raw)
    if v is None:
        return dict(disposition="HOLD",authorizes_operation=False,identity=None,digest=None)
    c=v["consent"]; rows=v["records"]
    consent_bound=all(c[k]==v[k] for k in FIELDS)
    scoped=[r for r in rows if all(r[k]==v[k] for k in ("scope","revision","operation"))]
    deny=v["purpose"] in PROHIBITED or (consent_bound and c["state"]=="revoked") or any(r["outcome"]=="deny" for r in scoped)
    refer=(v["purpose"] in SAFE and consent_bound and c["state"]=="granted"
           and c["start"]<=v["tick"]<c["expires"] and v["assurance"]=="fixture-reviewed"
           and len(rows)==len(scoped)==len(TOPICS) and Counter(r["topic"] for r in scoped)=={t:1 for t in TOPICS}
           and all(r["outcome"]=="pass" for r in scoped))
    return dict(disposition="DENY" if deny else "REFER" if refer else "HOLD",authorizes_operation=False,identity=v["id"],digest=sha(raw))

def original_rows(corpus):
    for c in corpus["cases"]:
        for level in LEVELS if "envelope" in c else [None]:
            raw=encode(dict(c["envelope"],level=level)) if level else base64.b64decode(c["wire_base64"],validate=True)
            yield dict(case=c["id"],level=level,wire_digest=sha(raw),**oracle(raw))

def matrix():
    """Build from the written requirements, not the pinned golden corpus."""
    for level,purpose,consent,evidence,assurance in product(LEVELS,("educational","local-research","unknown","prohibited"),("current","revoked","unknown","expired","foreign"),("complete","missing","deny","foreign-denial","duplicate","unknown"),("fixture-reviewed","unverified")):
        p="military" if purpose=="prohibited" else purpose
        v=dict(contract=1,id="fixture-oracle-id",scope="fixture-oracle-scope",revision=1,purpose=p,operation="observe:[1]",level=level,tick=5,assurance=assurance,
               consent=dict(scope="fixture-oracle-scope",revision=1,purpose=p,state="granted",start=0,expires=10),
               records=[dict(topic=t,outcome="pass",reference="fixture-oracle-"+t,scope="fixture-oracle-scope",revision=1,operation="observe:[1]") for t in sorted(TOPICS)])
        c=v["consent"]; rows=v["records"]
        if consent=="revoked":c["state"]="revoked"
        elif consent=="unknown":c["state"]="unknown"
        elif consent=="expired":c["expires"]=5
        elif consent=="foreign":c.update(scope="fixture-foreign",state="revoked")
        if evidence=="missing":rows.pop()
        elif evidence=="deny":rows[0]["outcome"]="deny"
        elif evidence=="foreign-denial":rows[0].update(scope="fixture-foreign",outcome="deny")
        elif evidence=="duplicate":rows.append(deepcopy(rows[0]))
        elif evidence=="unknown":rows[0]["outcome"]="unknown"
        raw=encode(v)
        # Independently derived category truth table, not the parsed oracle decision.
        deny=purpose=="prohibited" or consent=="revoked" or evidence=="deny"
        refer=purpose in SAFE and consent=="current" and evidence=="complete" and assurance=="fixture-reviewed"
        expected="DENY" if deny else "REFER" if refer else "HOLD"
        actual=oracle(raw)
        if actual["disposition"]!=expected:raise AssertionError("oracle diverges from category truth table")
        yield raw,actual
    for raw in (b'{"contract":1,"contract":1}',b'\xff',b' '*16385,b'{"n":1.0}',b'{"n":NaN}',b'{"broken":'):
        actual=oracle(raw)
        assert actual==dict(disposition="HOLD",authorizes_operation=False,identity=None,digest=None)
        yield raw,actual

def adverse_cases():
    """Grok F-02/F-06: explicit new adversarial combinations, no golden expected annotations."""
    for level in LEVELS:
        base=dict(contract=1,id="fixture-fresh-id",scope="fixture-fresh-scope",revision=17,
                  purpose="educational",operation="observe:[1]",level=level,tick=27,
                  assurance="fixture-reviewed",
                  consent=dict(scope="fixture-fresh-scope",revision=17,purpose="educational",start=26,expires=28,state="granted"),
                  records=[dict(topic=t,outcome="pass",reference="fixture-fresh-"+t,
                                scope="fixture-fresh-scope",revision=17,operation="observe:[1]") for t in sorted(TOPICS)])
        def row(value,disposition,malformed=False):
            raw=value if isinstance(value,bytes) else encode(value)
            expected=dict(disposition=disposition,authorizes_operation=False,
                          identity=None if malformed else base["id"],digest=None if malformed else sha(raw))
            if oracle(raw)!=expected: raise AssertionError("fresh adverse oracle mismatch")
            return raw,expected
        yield row(base,"REFER")
        v=deepcopy(base);v["records"].append(dict(v["records"][0],outcome="deny"));yield row(v,"DENY")
        v=deepcopy(base);v["consent"]["expires"]=27;v["records"][0]["outcome"]="deny";yield row(v,"DENY")
        v=deepcopy(base);v["records"][0].update(outcome="deny",operation="observe:[2]");yield row(v,"HOLD")
        v=deepcopy(base);v["assurance"]="";yield row(v,"HOLD",True)
        raw=encode(base).replace(b'"state":"granted"',b'"state":"revoked","state":"granted"')
        yield row(raw,"HOLD",True)
        v=deepcopy(base);v["consent"]["state"]="revoked";v["records"]=[];yield row(v,"DENY")
        v=deepcopy(base);v["purpose"]="military";v["records"]=[];yield row(v,"DENY")

def main():
    if sys.flags.optimize:
        raise RuntimeError('Oracle requires enabled assertions')
    p=argparse.ArgumentParser()
    p.add_argument("--report",type=Path,required=True)
    p.add_argument("--expected-commit",required=True)
    p.add_argument("--vectors",type=Path,required=True)
    p.add_argument("--master",action="store_true")
    a=p.parse_args()
    corpus=json.loads((DIR/"review-fixtures-v1.json").read_text())
    report=json.loads(a.report.read_text())
    if report["revision"]!=a.expected_commit:raise AssertionError("oracle report revision mismatch")
    derived=list(original_rows(corpus))
    assert len(derived)==328 and report["report"]["rows"]==derived
    # Prove changing fixture expected/valid annotations does not change oracle derivation.
    mutated=deepcopy(corpus);mutated["cases"][0]["expected"]="DENY";mutated["cases"][0]["valid"]=False
    assert list(original_rows(mutated))==derived
    vectors=[]
    if a.master:
        from review_adapter import assess as runtime_assess
    for raw,expected in matrix():
        if a.master:assert runtime_assess(raw)==expected
        vectors.append(dict(wire=base64.b64encode(raw).decode("ascii"),expected=expected))
    assert len(vectors)==1926
    for raw,expected in adverse_cases():
        if a.master: assert runtime_assess(raw)==expected
        vectors.append(dict(wire=base64.b64encode(raw).decode("ascii"),expected=expected))
    assert len(vectors)==1990
    with a.vectors.open("x") as f:json.dump(vectors,f,separators=(",",":"))
    print("Requirements oracle: 328/328 pinned rows; "+str(len(vectors))+" requirements-derived vectors (1926 baseline + 64 adverse); fixture annotation mutation has no effect"+("; Python runtime matches all generated vectors" if a.master else ""))
if __name__=="__main__":
    main()
