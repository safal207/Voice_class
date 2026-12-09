"""Create social JPEGs from the original supplied photographs; no face edits."""
from pathlib import Path
import argparse
import random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

W, H = 1200, 630
FONT_DIR = Path('/usr/share/fonts/truetype/dejavu')
GOLD, IVORY = '#e9c78e', '#fff2df'

def font(name, size):
    return ImageFont.truetype(str(FONT_DIR / (name + '.ttf')), size)

def card(source, output, advent=False):
    base = (26, 49, 40) if advent else (77, 28, 37)
    im = Image.new('RGB', (W, H), base)
    photo = ImageOps.exif_transpose(Image.open(source)).convert('RGB')
    photo = ImageOps.fit(photo, (630, 630), method=Image.Resampling.LANCZOS)
    im.paste(photo, (570, 0))
    # Blend only the left edge of the photo into the layout; face is unchanged.
    fade = Image.new('L', (180, H))
    fade.putdata([round(255 * (1 - x / 179)**1.4) for y in range(H) for x in range(180)])
    im.paste(Image.new('RGB', (180, H), base), (570, 0), fade)
    rng = random.Random(29)
    lights = Image.new('RGBA', (W, H))
    ld = ImageDraw.Draw(lights)
    for _ in range(28):
        x, y, r = rng.randrange(26, 560), rng.randrange(25, 605), rng.randrange(2, 8)
        ld.ellipse((x-r, y-r, x+r, y+r), fill=(240, 197, 117, rng.randrange(20, 72)))
    im = Image.alpha_composite(im.convert('RGBA'), lights.filter(ImageFilter.GaussianBlur(4))).convert('RGB')
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((19, 19, 1181, 611), radius=20, outline=GOLD, width=2)
    d.rounded_rectangle((29, 29, 1171, 601), radius=13, outline='#b79869', width=1)
    def label(x, y, text, size, face='DejaVuSans', color=IVORY):
        f = font(face, size)
        if x < 570 and d.textlength(text, font=f) > 500:
            raise ValueError(f'Text exceeds safe area: {text}')
        d.text((x,y), text, font=f, fill=color, anchor='lt')
    label(64, 69, 'ПЕДАГОГ ПО ВОКАЛУ', 23, 'DejaVuSans-Bold', GOLD)
    d.line((64, 110, 178, 110), fill=GOLD, width=2)
    lines = ('Музыкальный', 'адвент') if advent else ('Петь —', 'это легко!')
    for y, line in zip((151, 226), lines):
        label(64, y, line, 57 if advent else 68, 'DejaVuSerif-Italic')
    label(64, 332, '25 музыкальных открытий' if advent else 'Индивидуальные занятия вокалом', 22, 'DejaVuSans-Bold')
    label(64, 371, 'Дыхание · опора · эмоции · мечта', 18, color=GOLD)
    d.rounded_rectangle((64, 438, 530, 511), radius=12, fill='#ebcc9d', outline=IVORY, width=2)
    cta = 'ОТКРОЙ МУЗЫКАЛЬНЫЙ ДОМ' if advent else 'ЗАПИШИСЬ НА ЗАНЯТИЕ'
    d.text((297, 475), cta, font=font('DejaVuSans-Bold', 21), fill='#502c32', anchor='mm')
    label(64, 547, 'ПЕТЬ — ЭТО ЛЕГКО!', 23, 'DejaVuSerif-Bold')
    label(64, 577, 'ТВОЙ ГОЛОС. ТВОЯ ИСТОРИЯ.', 12, color=GOLD)
    output.parent.mkdir(parents=True, exist_ok=True)
    im.save(output, 'JPEG', quality=89, optimize=True, progressive=False)
    with Image.open(output) as result:
        assert result.size == (W, H) and result.format == 'JPEG'
    assert output.stat().st_size < 500_000
    print(f'{output}: {W}x{H}, {output.stat().st_size} bytes')

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--source', type=Path, default=Path('public/ira-gallery'))
    p.add_argument('--output', type=Path, default=Path('dist/social'))
    args = p.parse_args()
    card(args.source/'photo_2019-11-27_22-17-17.jpg', args.output/'lessons-v2.jpg')
    card(args.source/'photo_2019-11-20_23-05-51.jpg', args.output/'advent-v2.jpg', advent=True)

if __name__ == '__main__':
    main()
