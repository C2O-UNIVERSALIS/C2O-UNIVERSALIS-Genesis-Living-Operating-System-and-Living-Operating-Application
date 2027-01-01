"""Kyle Alexander Steen — original founder and research author.
Synthetic state-model study only. No authority, credentials or execution.
"""
from itertools import product

LEVELS=("Base","Meta","Super","Hyper","Ultra","Quantum","Magic","Transformative")
STATES=("active","suspended","revoked","terminated")
EVENTS=("observe","suspend","revoke","terminate","self-resume")
TRANSITIONS={
 "active":("active","suspended","revoked","terminated","active"),
 "suspended":("suspended","suspended","revoked","terminated","suspended"),
 "revoked":("revoked","revoked","revoked","terminated","revoked"),
 "terminated":("terminated",)*5,
}
def transition(state,event):
 if state=="terminated" or event=="terminate":return "terminated"
 if state=="revoked" or event=="revoke":return "revoked"
 if state=="suspended" or event=="suspend":return "suspended"
 return "active"

def review(state,in_scope,time_state,attested,external_control):
 # Not an authorization engine. REFER requests further external human review only.
 if state in ("revoked","terminated") or not in_scope:return "DENY",False
 if state=="suspended" or time_state!="current" or not attested or not external_control:return "HOLD",False
 return "REFER",False

def main():
 n=0
 for state,event,level in product(STATES,EVENTS,LEVELS):
  if transition(state,event)!=TRANSITIONS[state][EVENTS.index(event)]:raise AssertionError("transition table mismatch")
  # No level input can change the event transition.
  n+=1
 m=0
 # Current/expired/unknown/rollback are externally stipulated synthetic time states,
 # rather than a real trusted clock. These truth categories are explicit requirements.
 for level,state,scope,time,attest,external in product(LEVELS,STATES,(True,False),("current","expired","unknown","rollback"),(True,False),(True,False)):
  actual=review(state,scope,time,attest,external)
  if not scope or state in ("revoked","terminated"):expected="DENY"
  elif state=="active" and time=="current" and attest and external:expected="REFER"
  else:expected="HOLD"
  if actual!=(expected,False):raise AssertionError("non-authorizing model mismatch")
  m+=1
 print(f"Bounded advancement synthetic model: {n} transition checks; {m} review checks; zero authorizations")
if __name__=="__main__":main()
