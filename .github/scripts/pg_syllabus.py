"""Exams after graduation (M.Sc. entrance, JRF): IIT JAM, later CSIR-NET and GATE (owner's order, 2 Jan 2027). Their chapters and subtopics are our own, kept in bank/meta/jam-chapters.json and jam-topics.json,
and are TOTALLY SEPARATE from the JEE / school chapters: never in /maths/<chapter>, never in a count of school questions. A new exam = one row in EXAMS (+ its bank code in BOOK)."""
import json, os
EXAMS = {'IIT JAM': 'iit-jam'}   # exam field of the records -> address
_ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'bank', 'meta')
CHAPTERS = []
for _f in ('jam',):
    _p = os.path.join(_ROOT, f'{_f}-chapters.json')
    if os.path.exists(_p): CHAPTERS += [{'code': c['chapter_code'], 'no': c['order'], 'cls': 13, 'name': c['chapter'], 'part': c['section_name'].split(': ', 1)[-1]} for c in json.load(open(_p, encoding='utf-8'))]
CH = {c['code']: c for c in CHAPTERS}
def slug(code):
    import re
    return re.sub(r'[^a-z0-9]+', '-', CH[code]['name'].lower()).strip('-')
