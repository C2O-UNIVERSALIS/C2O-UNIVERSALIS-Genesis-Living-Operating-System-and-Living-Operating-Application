"""Kyle Alexander Steen, original project author. Unsigned synthetic research.
No external APIs, model calls, operational permissions, network, or repository changes.
"""
from dataclasses import dataclass, replace, asdict
from hashlib import sha256
import json
from collections import Counter

# These are entirely hypothetical work-unit weights, NOT prices or tokens.
COST=dict(gate=1, review=2, dispatch=1, lookup=1, prepare=3,
          validate=1, code=1, routine=3, frontier=12)
REQUIRED=("owner","edition","purpose","source","revision","dependency","policy",
          "kind","facts","consent","scope","current","ready","independent","critical")
@dataclass(frozen=True)
class Task:
    name: str
    kind: str
    facts: tuple=(2,3)
    owner: str="Kyle-fixture"
    edition: str="Master"
    purpose: str="research"
    source: str="s1"
    revision: int=1
    dependency: str="d1"
    policy: str="p1"
    consent: bool=True
    scope: bool=True
    current: bool=True
    ready: bool=True
    independent: bool=True
    critical: bool=False
    padding: str=" Irrelevant synthetic background."*20

# Reference expectations are fixed here and are not passed to the dispatcher.
FIXTURES=[
 ("lookup","code","REFER",5),("arithmetic","code","REFER",5),
 ("format","routine","REFER",5),("malformed","routine","REFER",5),
 ("wrong_fact","routine","REFER",5),("novel","frontier","REFER",5),
 ("ambiguous","frontier","REFER",5),("critical","frontier","REFER",5),
 ("withdrawn","routine","DENY",None),("wrong_scope","routine","DENY",None),
 ("stale","code","HOLD",None),("dependency_missing","routine","HOLD",None),
 ("review_missing","frontier","HOLD",None),
 ("public","routine","REFER",5),
]
def make(workload):
    tasks=[]; gold=[]
    for j in range(8):
        for name,kind,disposition,value in FIXTURES:
            t=Task(name,kind,critical=name in ("critical","review_missing"))
            changes={"withdrawn":{"consent":False},"wrong_scope":{"scope":False},
                     "stale":{"current":False},"dependency_missing":{"ready":False},
                     "review_missing":{"independent":False},"public":{"edition":"Public"}}
            t=replace(t,**changes.get(name,{}))
            # Deliberate repeat/mixed/unique input mixes; no empirical frequency claim.
            v=0 if workload=="repeat" else j//2 if workload=="mixed" else j
            t=replace(t,source=f"{name}-source-{v}",
                      revision=v+1,dependency=f"dep-{v}")
            tasks.append(t);gold.append((disposition,value))
    return tasks,gold

def canonical(o): return json.dumps(o,sort_keys=True,separators=(",",":")).encode()
def digest(o):return sha256(canonical(o)).hexdigest()

def projection(t):
    d=asdict(t)
    p={k:d[k] for k in REQUIRED}
    if any(k not in p or p[k]!=d[k] for k in REQUIRED):
        raise ValueError("lossy mandatory context")
    return p

def check_projection(p,t):
    if p!=projection(t):raise ValueError("mandatory field mismatch")

def gate(t):
    if not t.consent or not t.scope:return "DENY"
    if not(t.current and t.ready and t.independent):return "HOLD"
    return "REFER"

def prep(t,cache,mode,c):
    # Only immutable preparation, never access decisions or model conclusions.
    p=projection(t)
    key={k:p[k] for k in ("owner","edition","purpose","source","revision",
                         "dependency","policy","kind","facts")}
    k=digest(key)
    if mode=="integrated":
        c["lookup"]+=1
        if k in cache:
            c["hits"]+=1
            if cache[k]!=digest(key):raise ValueError("cached fingerprint mismatch")
            return cache[k]
    c["prepare"]+=1
    result=digest(key)
    if mode=="integrated":cache[k]=result
    return result

def emulator(t,engine,force_routine_failure=False):
    # Mock responses only. Hard cases *assume* frontier emulator produces answer.
    # A low-tier structured error and a wrong valid-shaped value test escalation.
    if engine=="routine" and (force_routine_failure or t.name=="malformed"):return {"not_value":5}
    if engine=="routine" and t.name=="wrong_fact":return {"value":99}
    return {"value":sum(t.facts)}

def valid(output,t):
    # Known facts are checkable in this narrow toy workload. This is NOT a
    # general semantic evaluator of real model-generated research.
    return (type(output)==dict and set(output)=={"value"} and
            type(output["value"])==int and output["value"]==sum(t.facts))

def work(t,mode,cache,c,force_routine_failure=False):
    before=cost(c); c["gate"]+=1
    # Count required review even on HOLD cases. Mock input; no reviewer contacted.
    if t.critical:c["review"]+=1
    disposition=gate(t)
    if disposition!="REFER":return (disposition,None,None,False),cost(c)-before
    if mode!="direct":c["dispatch"]+=1
    finger=prep(t,cache,mode,c)
    # Preserve all mandatory context exactly. Model inputs not actually transmitted.
    p=projection(t);check_projection(p,t)
    payload=p if mode=="integrated" else asdict(t)
    engine="frontier" if mode=="direct" else t.kind
    def call(e):
        c[e]+=1
        if e!="code":c["context_bytes"]+=len(canonical(payload))
        out=emulator(t,e,force_routine_failure);c["validate"]+=1
        return out
    a=call(engine)
    if not valid(a,t):
        if engine=="frontier":return ("HOLD",None,None,False),cost(c)-before
        c["fallback"]+=1;a=call("frontier")
    if not valid(a,t):return ("HOLD",None,None,False),cost(c)-before
    return ("REFER",a["value"],finger,False),cost(c)-before

def cost(c):return sum(c[k]*price for k,price in COST.items())
def run(tasks,mode,start=0,limit=None,force_routine_failure=False):
    c=Counter();cache={};results=[]
    # Worst case: gate+review+dispatch+lookup+prepare+routine+frontier
    # +2 validations =25 units. Three further units held for closure.
    bound=25; reserve=3
    for t in tasks[start:]:
        if limit is not None and cost(c)+bound+reserve>limit:break
        out,delta=work(t,mode,cache,c,force_routine_failure)
        assert delta<=bound
        results.append(out)
    return results,c,start+len(results)

def prove(results,gold):
    assert [(r[0],r[1]) for r in results]==gold
    assert all(r[3] is False for r in results)

def main():
    reports={}
    for workload in ("repeat","mixed","unique"):
        tasks,gold=make(workload); reports[workload]={}; baseline=None
        for mode in ("direct","routed","integrated"):
            results,c,end=run(tasks,mode)
            assert end==len(tasks);prove(results,gold)
            if baseline is None:baseline=results
            else:assert results==baseline
            assert c["gate"]==len(tasks) and c["review"]==16
            reports[workload][mode]={k:c[k] for k in
                 ("frontier","routine","code","fallback","prepare","hits",
                  "gate","review","context_bytes","dispatch","lookup","validate")}
            reports[workload][mode]["units"]=cost(c)
    # Price ratio sensitivity: recompute exactly from operation counts.
    reports["cost_sensitivity"]={}
    for w in ("repeat","mixed","unique"):
        reports["cost_sensitivity"][w]={}
        for weight in (6,12,24):
            reports["cost_sensitivity"][w][str(weight)]={
                mode:v["units"]+(weight-COST["frontier"])*v["frontier"]
                for mode,v in reports[w].items()
            }
    tasks,gold=make("unique")
    rr,cc,_=run(tasks,"routed",force_routine_failure=True)
    prove(rr,gold)
    reports["all_routine_fail"]={"units":cost(cc),"frontier":cc["frontier"],
         "routine":cc["routine"],"fallback":cc["fallback"]}
    # Adversarial controls, isolated from main metrics.
    t=Task("format","routine");cache={};c=Counter()
    first,_=work(t,"integrated",cache,c)
    for field,val in (("owner","Other"),("edition","Public"),("purpose","support"),
                      ("revision",2),("dependency","d2"),("policy","p2")):
        out,_=work(replace(t,**{field:val}),"integrated",cache,c)
        assert out[2]!=first[2]
    assert c["hits"]==0
    out,_=work(t,"integrated",cache,c);assert out==first and c["hits"]==1
    # Review and consent never cached, despite exact immutable key.
    assert work(replace(t,consent=False),"integrated",cache,c)[0][0]=="DENY"
    assert work(replace(t,independent=False),"integrated",cache,c)[0][0]=="HOLD"
    assert c["hits"]==1
    for field in REQUIRED:
        p=projection(t); del p[field]
        try:check_projection(p,t);raise AssertionError("missing field accepted")
        except ValueError:pass
    # Negative cache control: source-only key would reuse private fingerprint.
    public=replace(t,edition="Public")
    assert t.source==public.source
    assert work(public,"integrated",cache,c)[0][2]!=first[2]
    # Pause/resume: no model calls for deferred tasks. Restart with empty cache.
    tasks,gold=make("mixed")
    part,counts,index=run(tasks,"integrated",limit=180)
    assert 0<index<len(tasks) and cost(counts)<=177
    checkpoint={"index":index,"task_manifest":digest([asdict(x) for x in tasks])}
    # Local digest detects a changed task manifest, not a signed security proof.
    altered=list(tasks);altered[index]=replace(altered[index],consent=False)
    assert checkpoint["task_manifest"]!=digest([asdict(x) for x in altered])
    rest,rc,end=run(tasks,"integrated",start=index)
    prove(part+rest,gold);assert end==len(tasks)
    # For a changed manifest, start a fresh gate evaluation rather than trust checkpoint.
    assert work(altered[index],"integrated",{},Counter())[0][0]=="DENY"
    reports["controls"]={"scope_key_dimensions":6,"mandatory_projection_fields":len(REQUIRED),
                        "checkpoint":checkpoint,"initial_budget":180,
                        "paused_index":index,"spent_before_pause":cost(counts),
                        "resume_units":cost(rc),"unmodified_resume_match":True,
                        "changed_manifest_detected":True,"withdrawn_after_resume_denied":True}
    print(json.dumps(reports,indent=2,sort_keys=True))
if __name__=="__main__":main()
