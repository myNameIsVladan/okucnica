"""Uputstva za četiri fotografije naselja: python izrada/uputstva_naselja.py ; vodič je render iz Blendera (renderi/ulica-<kuca>.png)."""
import shutil
from pathlib import Path
P = Path(__file__).parent.parent / 'specs/001-sajt/dizajn/prototip'
KUCE = {
    'dunja': ('a small new single-storey house with a long gable roof and a full-width front porch', 'the long dark flat-tile gable roof with timber barge boards, white plaster gable wall at the left with one tall window, porch with exactly four square oak posts, oak deck and one front step, white plaster around the left front window, vertical oak cladding around the wide three-part sliding door and the right front window, two wall lamps',
              'a small apple tree', 'a light grey gravel-bound concrete path from the step to the street, in exactly the place of the grey path in the guide'),
    'orah': ('a new single-storey house made of two parallel gable volumes joined by a low flat-roofed glazed entrance', 'two steep dark flat-tile gable roofs with slim dark barge boards, left volume in white plaster with one very big front window and two tall windows on the left side, low glazed entrance between the volumes, right volume in vertical oak cladding with a covered terrace cut into its front, outdoor table with benches on that terrace, wall lamps, dark downpipes',
             'a young walnut tree', 'eight large concrete stepping stones from the entrance to the street, in exactly the same places as in the guide'),
    'breza': ('a new two-storey house with a low hip roof, a single-storey porch wrapping its left front corner and an attached garage at the right', 'dark flat-tile hip roof, white plaster, vertical oak cladding on the left front corner of the upper floor, exactly the same windows on both floors, single-storey porch with dark tile lean-to roof on square oak posts, dark entrance door with glass beside it, outdoor table on the porch, flat-roofed garage with a dark sectional door behind the right end of the porch, wall lamps, dark downpipes',
              'a young birch tree', 'driveway of grey concrete pavers in front of the garage and six large concrete stepping stones, in exactly the same places as in the guide'),
}
for ime, (sta, dijelovi, drvo, staza) in KUCE.items():
    m = P / 'slike' / ime
    m.mkdir(exist_ok=True)
    shutil.copy(P / f'renderi/ulica-{ime}.png', m / 'vodic.png')
    (m / 'naselja.txt').write_text(f'''Use the imagegen skill with the built-in image_gen tool. Work in the current folder. Make FOUR images, one at a time, landscape 16:9, 1672x941. Touch no other files. Do not draw with code.

First open vodic.png with view_image: it is the EDIT TARGET, a simple 3D render of {sta} on its plot, with plain boxes standing in for the neighbourhood. Also open ../ravnica.png: a finished photograph of another house from the same builder. It is ONLY the reference for photographic look, light, exposure, sky, quality of materials and kind of neighbourhood. Do not copy that house or its plot.

RULE FOR ALL FOUR: the new house stays EXACTLY as it is in vodic.png: same position in the frame, same size, same perspective, same silhouette, every roof edge, wall corner, post, window, door, step and lamp in the same place to within a few pixels. That means: {dijelovi}. Do not move, crop, widen, simplify or redesign it, add no window, no chimney, no post. Same camera, same horizon height, same lines of street, kerb, sidewalk, path and hedges. The pictures are later matched with the 3D model, so geometry matters most.
Everything must look like an unretouched real-estate photograph from a full-frame camera, 34 mm, f/8, natural colour, real materials: oak boards with grain and slight tone differences, fine plaster, clean flat concrete roof tiles, split-stone plinth, real glass with soft reflections of sky and garden and a dim furnished room with linen curtains behind. Not a 3D render, not a luxury villa. No people, no text, no logos, no licence plates, no watermark.

1) ravnica.png, from vodic.png
"Turn everything AROUND the house into a real photograph. Late afternoon sun from the front left, exactly as the shadows in the guide. Ordinary, well kept suburban neighbourhood in the Pannonian plain in Serbia: real family houses with terracotta tile roofs and pale plaster in the same places as the boxes, each a little different, with chimneys, gutters, windows, garden sheds, fruit trees, walnut and birch trees, a power pole with cables. Flat land, distant line of trees on the horizon, calm sky with light high clouds. The plot: real mown lawn with uneven natural colour, clipped hedges at both sides, {staza}, a narrow strip of river gravel along the plinth, a few low grasses and lavender close to the house that do not cover walls or windows, {drvo} on the left part of the lawn that does not overlap the house, sidewalk with kerb and asphalt street with fine cracks."

Then use ravnica.png (your result) as the EDIT TARGET for the other three, always from ravnica.png, never from a later one:
2) more.png
"Same house, same camera, same late afternoon sun from the front left. Change only the surroundings: a residential neighbourhood on a gentle slope above the Bay of Kotor in Montenegro. Neighbouring family houses in pale stone and light plaster with old orange barrel tile roofs and green wooden shutters, cypresses, olive trees, oleander, dry stone walls instead of hedges. Behind the houses, lower down, a strip of calm blue bay and steep grey limestone mountains in light haze. The lawn is a little drier, with rosemary and lavender by the plinth. The young tree on the left becomes a small olive tree in the same place."
3) planina.png
"Same house, same camera, same late afternoon sun from the front left. Change only the surroundings: a small mountain village at 1400 metres, near Zabljak in Montenegro. Neighbouring houses with steep dark metal and shingle roofs, timber gables and stone ground floors, stacked firewood, simple wooden fences instead of hedges, tall spruce trees, meadows with late summer grass, rugged grey peaks with a few small snow patches behind. Crisp mountain air, a few white clouds. The young tree on the left becomes a young spruce in the same place."
4) vece.png
"Exactly the same house, neighbourhood, trees and camera, about 25 minutes after sunset. Deep blue sky with a faint warm band at the horizon, soft even dusk light, no direct sun and no sun shadows. Warm light from inside the house windows with curtains visible, the wall lamps throw warm light up and down, small low garden lights along the path, some lit windows in the neighbouring houses, one street lamp on. White walls read as cool blue-grey in the shade and warm near the lamps. Realistic exposure, slight natural noise."

After each image view it once next to its edit target. Repeat an image at most once, only if the house moved, changed shape or lost a part, and keep the better attempt. ALWAYS save all four files. At the end print the file names and pixel sizes.
''', 'utf8', newline='\n')
