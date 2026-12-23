# Working rules

The game shows the real Pók utcai lakótelep. Only reality goes in.

1. **No source, no object.** Everything placed needs a photo, a measurement or the map behind it. No random or rule-based filling. If something is unknown, leave it out and list it in `docs/naplo.md` as missing.
2. **A photo showing something the game lacks is a finding.** Write it into `docs/hianyzik.md` at once with its position, whatever the task was. Remove the line only when it is built and compared with the photo.
3. **A reported fault is a kind of fault.** Before fixing the place named, add a rule for it to `tests/physical.mjs` or `tools/compare.py`, count it over the whole estate, then fix all of them.
4. **Release only through `tools/release-check.sh`.** Physical faults must be 0 and no agreement score in `tools/baseline.json` may fall. Never raise a limit or lower the baseline to get through; if a rule itself is wrong, fix the rule and say so in the log.
5. **Report the numbers**, including what got worse or was not checked.
6. **Read `docs/visszajelzesek.md` before starting any street, square or hill.** It lists every fault the user has reported, its real cause and the check that catches it. A new report gets a new row there.
