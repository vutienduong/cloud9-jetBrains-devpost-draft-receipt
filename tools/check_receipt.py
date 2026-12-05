"""Independently replay a Draft Receipt JSON file with no JavaScript runtime."""

import argparse
import json
import sys
from pathlib import Path

ROLES = ["TOP","JUNGLE","MID","BOT","SUPPORT"]
METRICS = ["Initiation","Early pressure","Late pressure"]


def require(ok,message):
    if not ok:
        raise ValueError(message)


def replay(data):
    require(data["format"] == "draft-receipt/v1","Unknown receipt format")
    require(data["roles"] == ROLES and data["metrics"] == METRICS,"Unexpected roles or scoring criteria")
    game, weights, plans = data["game"], data["weights"], data["plans"]
    require(game == 3, "Unexpected game for this fixture")
    require(len(weights) == 3 and all(type(v) is int and 0 <= v <= 5 for v in weights) and any(weights),
            "Invalid coach weights")
    require(sorted(x["number"] for x in data["history"]) == [1,2],"Expected ordered history for games 1 and 2")
    excluded = {}
    for entry in data["history"]:
        for team, names in entry["teams"].items():
            require(len(names) == len(ROLES),"Malformed past lineup")
            for role, name in zip(ROLES,names,strict=True):
                origin = {"game":entry["number"],"team":team,"role":role,"source":entry["source"]}
                excluded.setdefault(name,[]).append(origin)
    declared = {x["name"]:x["origins"] for x in data["excluded"]}
    require(declared == excluded and len(declared) == len(data["excluded"]),
            "Exclusion ledger does not match historical picks")
    current_bans = set(data["currentBans"])
    require(len(plans) == 2 and len(data["coachInputs"]) == 2, "Expected two alternatives")
    results = []
    for names, inputs in zip(plans,data["coachInputs"],strict=True):
        require(len(names) == len(ROLES) and len(set(names)) == len(ROLES) and len(inputs) == len(ROLES),
                "Expected five distinct picks")
        totals = [0,0,0]
        for role, name, champion in zip(ROLES,names,inputs,strict=True):
            require(name not in excluded and name not in current_bans, "Unavailable pick: " + name)
            require(name == champion["name"] and role == champion["role"], "Coach inputs do not match lineup")
            scores=champion["scores"]
            require(len(scores) == 3 and all(type(s) is int and 0 <= s <= 5 for s in scores),"Invalid coach score")
            totals=[a+b for a,b in zip(totals,scores,strict=True)]
        results.append({"issues":[],"totals":totals,"score":sum(a*b for a,b in zip(totals,weights,strict=True))})
    a,b = (result["score"] for result in results)
    recommendation = "tie" if a == b else "A" if a > b else "B"
    require(data["comparison"] == {"recommendation":recommendation,"results":results},
            "Declared totals or recommendation do not replay")
    return a,b,recommendation


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("receipt",type=Path)
    args=parser.parse_args()
    try:
        a,b,choice=replay(json.loads(args.receipt.read_text(encoding="utf-8")))
    except (OSError,ValueError,TypeError,KeyError) as error:
        print(f"Receipt rejected: {error}",file=sys.stderr)
        return 1
    print(f"Receipt verified: A={a} B={b} result={choice}. Self-contained inputs; no independent authenticity claim.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
