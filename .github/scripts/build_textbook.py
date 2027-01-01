"""Textbook Solutions (owner's orders, 1 Jan 2027). Called by build_seo.py main(); B = the names of build_seo.py.
  /textbook-solutions                                    the books and their chapters
  /textbook-solutions/<book>/class-<n>/<chapter>         one chapter: the book's own numbering, with our own solutions and figures
Chapters with solutions are the files textbook/<book>-<code>.md; all others say "coming later"."""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
BOOKS = [('ncert', 'NCERT', 'Examples, exercises and the miscellaneous exercise'), ('ncert-exemplar', 'NCERT Exemplar', 'Solved examples and the exercise: short answer, long answer and objective questions')]
def build(B):
    import board_syllabus as BS
    urls = ['textbook-solutions']; crumbs, ld = B.trail(('Textbook Solutions', 'textbook-solutions')); desc = 'NCERT and NCERT Exemplar maths solutions, question by question in the numbering of the book, with every step and a figure where it helps.'
    body = B.band(crumbs, 'Textbook Solutions', 'NCERT and NCERT Exemplar maths, question by question in the numbering of the book. Our own solutions, with every step.', (('Free', 'no login needed'), (len(BOOKS), 'books')))
    sec = ''
    for key, name, what in BOOKS:
        for cl, n in ((12, 13), (11, 14)):
            li = ''.join(f'<li><div class="off"><span class="ln-no">{i}</span><span class="ln-cn"><b>{B.E(BS.NAME[f"{cl}N{i}"])}</b><small>{"The first chapter: coming soon" if (cl, i) == (12, 10) else "Coming later"}</small></span></div></li>' for i in range(1, n + 1))
            sec += B.an_sec(f'{key}-class-{cl}', f'{name} Class {cl}', what + '.', f'<ol class="ln-chs">{li}</ol>')
    body += f'<div class="swrap"><main id="main" class="pg-main">{sec}</main></div>'
    B.write('textbook-solutions.html', B.page(B.pick_title('NCERT and Exemplar Maths Solutions, Class 11 and 12', 'NCERT and Exemplar Maths Solutions', 'NCERT Maths Solutions'), desc, f'{B.SITE}/textbook-solutions', body, 0, [ld], up='/', wide=True, noindex=True))
    return urls
