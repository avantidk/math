"""The public pages of "I am with you" (owner's order, 1 Jan 2027, v1301): /i-am-with-you and five short self-help pages. Called by build_seo.py.
Rules: simple, calm words; no diagnosis, no advice on medicine, no automatic answers, no countdown and no selling; EVERY page ends with "talk to someone you trust" and the helplines
(care_box() in build_seo.py, the same numbers in care.js). The conversation itself is in the dashboard (#/care, care.js)."""
PAGES = [
 ('a-bad-test', 'After a bad test', 'After a Bad Maths Test: What to Do Next', 'A maths test went wrong? Short, calm steps for today, tomorrow and the week after, and someone to talk to if it feels too heavy.',
  'One test measured one day. It did not measure you.',
  [('Today: let it be', ['Put the paper away for a few hours. Nothing about it changes tonight.', 'Eat something, drink water, walk for ten minutes.', 'Tell one person: “My test went badly and I feel bad.” Saying it makes it smaller.']),
   ('Tomorrow: look at it once, with a pen', ['Sort every lost mark into one of three groups: I did not know it; I knew it but made a slip; I had no time.', 'Count the groups. Most people are surprised how many marks were slips.', 'Pick only ONE topic from the first group. Not five.']),
   ('This week: one small repair', ['Learn that one topic again from the start, slowly, with solved examples.', 'Do five easy questions of it, then five medium ones. Stop there.', 'Next test, compare only with your own last one, not with your friends.'])],
  'If somebody at home is angry about the marks, choose a quiet moment and show them your plan for the week. A plan is easier to hear than a promise.'),
 ('exam-fear', 'Exam fear', 'Exam Fear: Calm Your Mind Before the Paper', 'Fear before a maths exam is normal. Simple breathing, a plan for the night before and for the exam hall, and helplines that answer day and night.',
  'A racing heart before an exam is not a weakness. It is your body getting ready.',
  [('Right now, in two minutes', ['Breathe in through the nose and count to four. Breathe out slowly and count to six. Do it ten times.', 'Put both feet on the floor. Name five things you can see.', 'Say it in words: “I am afraid, and I can still do the first question.”']),
   ('The night before', ['Pack your bag: admit card, pens, water. Then it is out of your head.', 'Read only your own short notes. No new chapter.', 'Put the phone away and lie down, even if sleep comes late. Resting helps too.']),
   ('In the hall', ['Read the paper once and mark the questions you know. Start with the easiest one.', 'Blank? Put the pen down, take three slow breaths, go to another question. It often comes back.', 'One question is a few marks. Leave it and move on.'])],
  'If the fear comes on many days, stops you from eating or sleeping, or gives you sudden attacks of panic, please tell an adult you trust or call Tele-MANAS. This can be helped, and many students get help.'),
 ('feeling-alone', 'Feeling alone', 'Feeling Alone While Studying? Small Steps', 'Hostel, coaching or a new school can feel lonely. Small steps that help today, and people who listen day and night, free of charge.',
  'Many people around you feel the same and do not say it.',
  [('One small step today', ['Send a message to one person, even only “Hi, how are you?”', 'Sit near somebody at lunch or in class. You do not need a clever sentence.', 'Call home and tell one true thing about your day, not only “I am fine”.']),
   ('This week', ['Ask one classmate to solve five questions with you. Working together is the easiest way to start talking.', 'Go out of the room once a day: a walk, a game, a shop.', 'Keep one hour a week for something that is not study and that you like.']),
   ('When somebody is unkind to you', ['It is not your fault. Write down what happened and when.', 'Tell an adult: a parent, a teacher, the warden. If the first one does not listen, tell a second one.', 'If you are under 18, Childline 1098 helps with exactly this.'])],
  'Feeling alone for a long time is heavy. You do not have to wait until it is “bad enough” to talk to someone.'),
 ('sleep', 'Sleep', 'Sleep and Study: How to Rest Better', 'Sleeping badly during exam months? A simple evening plan, what to do when you lie awake, and when to ask for help.',
  'You learn while you sleep: the brain puts away what you studied in the day.',
  [('An evening that helps', ['Choose one time to get up and keep it, also on Sunday.', 'Stop hard questions an hour before bed. Use the last hour for revision or nothing.', 'Keep the phone away from the bed. Use a simple alarm clock if you can.', 'No tea or coffee late in the day.']),
   ('When you lie awake', ['Write the thoughts that turn in your head on paper: “Tomorrow I will look at this.”', 'Breathe out longer than you breathe in, for a few minutes.', 'Still awake after a while? Get up, sit in low light, read something easy, and go back when you feel sleepy.']),
   ('When there is too much to study', ['Seven to nine hours is what most teenagers and young adults need. Cutting it makes the next day slower.', 'A tired hour at night is often worth less than twenty fresh minutes in the morning.'])],
  'If you have slept badly for more than two weeks, or you wake up with fear or a deep sadness, tell a parent and see a doctor, or call Tele-MANAS.'),
 ('a-plan-for-today', 'A plan for today', 'A Simple Study Plan for a Hard Day', 'Too much to do and no idea where to start? One calm plan for today with three small blocks, and how to go on tomorrow.',
  'You do not need a plan for the whole year. You need one for today.',
  [('Before you start (five minutes)', ['Write everything that worries you on one sheet.', 'Put a star on ONE thing that matters most today.', 'Choose one more, small and easy. The rest waits on the sheet.']),
   ('Three blocks', ['Block 1, 40 minutes: the star. Phone in another room. Then 10 minutes away from the desk.', 'Block 2, 40 minutes: ten questions of one topic, easy ones first. Then a real break with food or a walk.', 'Block 3, 30 minutes: look at what went wrong in block 2, and write two lines about what you learned.']),
   ('In the evening', ['Tick what you did. Say it loudly: “This is done.”', 'Write the star for tomorrow.', 'Stop. Resting is part of the plan.'])],
  'Some days even one block is too much. Then do ten minutes, or tell someone how you feel. Both count.')]
def build(g):
    E, out = g.E, []
    def shell(path, title, desc, crumbs, hero, body):
        ld = [{'@context': 'https://schema.org', '@type': 'WebPage', 'name': title, 'url': f'{g.SITE}/{path}', 'description': desc, 'inLanguage': g.LANG}, g.crumb_ld(*crumbs)]
        nav = ' &rsaquo; '.join([f'<a href="{u}">{E(n)}</a>' for n, u in crumbs[:-1]] + [f'<span aria-current="page">{E(crumbs[-1][0])}</span>'])
        html = f'<main id="main" class="swrap cwp"><nav class="pg-crumbs cw-cr" aria-label="Breadcrumb">{nav}</nav>{hero}{body}</main>'
        g.write(path + '.html', g.page(title + ' | अंक-IT', desc, f'{g.SITE}/{path}', html, 1 if '/' in path else 0, ld, wide=True)); out.append(path)
    act = '<div class="cw-acts"><a class="when-out" href="#login" rel="nofollow" data-login data-next="#/care">Write to Ankit</a><button type="button" class="when-out" data-guest>Write as a guest</button><a class="when-in" href="/dashboard#/care">Write to Ankit</a><a href="#help">Helplines</a></div>'
    trust = '<section class="cw-trust"><h2>Talk to someone you trust</h2><p>{}</p><p>A parent, an older brother or sister, a teacher, a friend, a neighbour: choose the person who listens best. You can start with “Can I tell you something? I am not feeling well these days.”</p></section>'
    links = lambda cur='': '<section class="cw-more"><h2>Short pages that help</h2><ul>' + ''.join(f'<li><a href="/i-am-with-you/{s}"><b>{E(n)}</b><span>{E(q)}</span></a></li>' for s, n, _, _, q, _, _ in PAGES if s != cur) + '</ul></section>'
    for s, n, title, desc, quote, parts, end in PAGES:
        secs = ''.join(f'<section class="cw-sec"><h2>{E(h)}</h2><ul class="cw-steps">{"".join(f"<li>{E(x)}</li>" for x in xs)}</ul></section>' for h, xs in parts)
        shell('i-am-with-you/' + s, title, desc, (('Home', '/'), ('I am with you', '/i-am-with-you'), (n, '/i-am-with-you/' + s)),
              f'<header class="cw-hero"><h1>{E(n)}</h1><p>{E(quote)}</p>{act}</header>', f'<div class="cw-cols">{secs}</div>{trust.format(E(end))}<div id="help">{g.care_box()}</div>{links(s)}')
    how = [('You write', 'Choose a topic, or just start: studies, exam stress, feeling low, family, career, anything. In Hindi, Hinglish or English. With a free login the whole conversation stays in one place. As a guest you leave your mail address or mobile number.'),
           ('Ankit reads it', 'A real person, no machine. It can take a day or two, so please use the helplines above when something cannot wait.'),
           ('The answer comes to you', 'It appears in the same conversation, and a small number in your menu tells you. A guest gets the answer by mail or phone.')]
    body = (f'<div id="help">{g.care_box()}</div><section class="cw-sec"><h2>How it works</h2><ol class="cw-steps">{"".join(f"<li><b>{E(a)}.</b> {E(b)}</li>" for a, b in how)}</ol></section>{links()}'
            '<section class="cw-sec"><h2>Good to know</h2><ul class="cw-steps"><li><b>Private.</b> Only you and Ankit can read it. You can delete a conversation at any time. More in the <a href="/privacy">privacy policy</a>.</li>'
            '<li><b>Free to begin.</b> Your first three questions are free, and writing on in a conversation is not a new question. Later questions need Premium.</li><li><b>A heavy day is always free.</b> If you feel low, choose “Feeling low”: it never counts and is never stopped.</li>'
            '<li><b>What this is not.</b> Ankit is a maths teacher, not a doctor or a counsellor, and this is not an emergency service.</li></ul></section>')
    shell('i-am-with-you', 'I Am With You: Talk About Studies and Stress', 'Studies, exam stress, family or a bad day: write privately to Ankit and get a personal answer. With free helplines that are open day and night.', (('Home', '/'), ('I am with you', '/i-am-with-you')),
          f'<header class="cw-hero"><h1>I am with you</h1><p>Studies, stress, family, the future, or a day that went wrong: you do not have to carry it alone. Write to me in your own words. I read it and I answer you.</p><p><b>Ankit</b></p>{act}</header>', body)
    return out[::-1]
