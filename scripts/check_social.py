from html.parser import HTMLParser
from pathlib import Path
from PIL import Image

class Meta(HTMLParser):
    def __init__(self):
        super().__init__()
        self.values = {}
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag == 'meta':
            key = d.get('property') or d.get('name')
            if key:
                self.values[key] = d.get('content')
        elif tag == 'link' and d.get('rel') == 'canonical':
            self.values['canonical'] = d.get('href')

base = 'https://safal207.github.io/Voice_class/'
for page, url, card in [('index.html', base, 'lessons-v2.jpg'), ('advent/index.html', base+'advent/', 'advent-v2.jpg')]:
    parser = Meta()
    parser.feed((Path('dist')/page).read_text(encoding='utf-8'))
    m = parser.values
    expected = base+'social/'+card
    assert m['canonical'] == m['og:url'] == url
    assert m['og:image'] == m['og:image:secure_url'] == m['twitter:image'] == expected
    assert m['og:image:width'] == '1200' and m['og:image:height'] == '630'
    assert m['og:image:type'] == 'image/jpeg'
    assert m['twitter:card'] == 'summary_large_image'
    assert all(m.get(k) for k in ('og:title','og:description','og:image:alt','twitter:title','twitter:description','twitter:image:alt'))
    asset = Path('dist/social')/card
    with Image.open(asset) as im:
        assert im.format == 'JPEG' and im.size == (1200,630)
        im.verify()
    assert asset.stat().st_size < 500000
    print('PASS:', page, card)
