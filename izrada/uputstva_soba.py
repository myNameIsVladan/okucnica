"""Uputstva za fotografije prostorija i osnovu Dunje, Oraha i Breze: python izrada/uputstva_soba.py ; vodiče pravi izrada/vodici.mjs"""
from pathlib import Path
P = Path(__file__).parent.parent / 'specs/001-sajt/dizajn/prototip/slike'
STIL = {
    'dunja': ('hrast', 'Oak and linen: natural oak floor, warm white plaster with faint hand texture, sand and white linen, ivory wool, slim black details. The only strong colour is rust.', 'natural oak', 'light grey-beige stone tiles', 'pale warm white kitchen fronts, dark stone worktop'),
    'orah': ('orah', 'Walnut and stone: dark walnut furniture and panels, warm grey travertine and stone, oiled medium-brown oak floor, olive and cream textiles, thin brass details. The only strong colour is olive green.', 'walnut', 'warm grey travertine tiles', 'walnut kitchen fronts, light travertine worktop'),
    'breza': ('gradski', 'Urban graphite: fine grey microcement walls, dark smoked oak floor, low charcoal upholstery, black steel and smoked glass, black track lights, concrete coloured rugs. The only strong colour is burnt orange.', 'dark smoked oak', 'mid grey stone tiles', 'matt anthracite kitchen fronts, dark stone worktop'),
}
OPIS = {
    'dunja': {
        'dnevna': 'the living room of a small house: sofa with loose cushions along the wall, round coffee table, rug, big three-part sliding glass door to the front porch with an oak post and the porch deck outside. At the left an open doorway shows a small part of a bedroom.',
        'trpeza': 'the dining corner of the same room: oak table with four upholstered chairs by the garden window, open passage to the kitchen at the right with its worktop and window. The white block in the middle right is a plain wall corner with a bedroom doorway beside it. Simple paper pendant lamp above the table.',
        'kuhinja': 'the small kitchen: one straight run with hob and sink below the window, a full-height wall of tall cupboards at the end with an integrated oven. At the right only the plain end of a wall.',
        'terasa': 'the covered front porch seen along its length: square oak posts, oak deck, oak ceiling, white plaster wall changing to vertical oak boards around the sliding door, potted olive tree, two garden chairs at the far end, lawn, hedge and quiet street at the left.',
        'soba1': 'the main bedroom: bed with sage green linen bedspread, bedside table with a lamp that is on, window with linen curtains to the porch. The big plane at the left edge is the side of a tall oak wardrobe.',
        'soba2': 'the second bedroom: oak desk with slim black legs and a closed laptop below the window, light chair, single bed with a rust bedspread by the side window, round rug. The big plane at the right edge is the side of a white wardrobe.',
        'kupatilo': 'the bathroom: walk-in shower with a clear glass panel and black rain shower, wall-hung toilet with cistern box, white washing machine behind the toilet, corner of the vanity with basin at the lower right, bath mat, small high window.',
        '+kupatilo': 'the same bathroom seen straight on, whole room: washing machine and toilet at the left, shower with glass panel at the back, long oak vanity with basin at the right, bath mat, small high window on the right wall. Same materials as hrast-kupatilo.png, open it first.',
    },
    'orah': {
        'ulaz': 'the glazed entrance hall seen from the front door: large tiles, open passage to the living room straight ahead with a TV on the far wall, a doorway to the guest toilet and the bathroom at the left, glass front wall and the walnut front door leaf at the right edge, potted plant.',
        'dnevna': 'the living room: long sofa with loose cushions, round walnut and small black coffee tables, large rug, wide sliding glass door to the covered terrace with an outdoor table and chairs. A passage behind the sofa shows the glazed entrance. At the right edge backs of dining chairs.',
        'trpeza': 'the dining part of the same open room: walnut table with six upholstered chairs, kitchen along the back wall below a wide window, tall cupboards at the right end, sliding glass door with curtains at the right, arm of the sofa at the left, coffee tables in front. Thin brass linear lamp above the table.',
        'kuhinja': 'the kitchen along the back wall: worktop with hob and sink below a wide window, tall cupboards at the end with an integrated oven, corner of the dining table with chairs in front at the right, curtain and garden door at the right edge.',
        'terasa': 'the covered terrace below the gable, seen from its back corner to the street: walnut-toned outdoor table with four chairs, inner walls and ceiling in vertical natural oak cladding (the big plain wall at the right is this cladding), grey stone pavers, lawn, hedge, street and neighbouring houses.',
        'hodnik': 'the short hallway to the bedrooms: a doorway at the left, an open doorway straight ahead showing a bedroom with the side of a wardrobe, long narrow runner, slim brass wall light, one thin framed abstract picture on the right wall.',
        'soba1': 'the main bedroom: very large window to the front garden with curtains, bed with sage green linen bedspread and an upholstered headboard at the right, bedside table with lamp, tall walnut wardrobe filling the far wall.',
        'soba2': 'the second bedroom: bed with dusty blue linen bedspread, walnut desk with slim black legs and a closed laptop below the window, chair, bedside table with a lamp. At the left edge is the side of a wardrobe.',
        'soba3': 'the child\'s room: single bed with a rust bedspread by the side window, walnut desk with slim black legs below the back window, chair, round rug with a plain blue toy pot on it, curtains, plain wall at the right.',
        'kupatilo': 'the bathroom: built-in bathtub across the back wall, empty, no water, walnut vanity with basin at the right in front of it, black tap, high window above the bathtub, folded towels.',
        'toalet': 'the small guest toilet: wall-hung toilet at the back right, narrow walnut vanity with basin at the lower right, high window, one hand towel, round mirror on the right wall above the basin.',
        '+kupatilo': 'the same bathroom seen straight on, whole room: bathtub across the back below the window, walnut vanity at the right, part of the wall-hung toilet at the lower right, bath mat. Same materials as orah-kupatilo.png, open it first.',
        '+toalet': 'the same guest toilet seen straight on, whole height: high window, toilet partly behind the walnut vanity at the right. Same materials as orah-toalet.png, open it first.',
    },
    'breza': {
        'ulaz': 'the entrance hall with the staircase: straight stairs with thick dark oak treads and white risers going up along the right wall, slim black handrail, a corridor at the left leading to an open toilet door, passage to the living room with a corner of the sofa at the left edge, side of a tall wardrobe at the right edge.',
        'dnevna': 'the open living room: long low sofa with cushions along the wall, round coffee table, light armchair, rug, dining table with six chairs in the glazed corner behind, kitchen beyond.',
        'trpeza': 'the dining corner: table with six chairs, floor-to-ceiling glass on two sides with curtains, the covered porch with oak posts and an outdoor table outside, side of the armchair at the left edge. Black linear pendant lamp above the table.',
        'kuhinja': 'the L-shaped kitchen: hob on the left run below the side window, sink on the back run below the garden window, wall of full-height cupboards at the right with an integrated oven.',
        'terasa': 'the covered front porch seen along its length: square natural oak posts, natural oak ceiling, grey stone pavers, outdoor table with chairs, white plaster house wall with floor-to-ceiling glass at the right showing the living room, lawn, hedge and street at the left.',
        'gostinska': 'the guest bedroom: bed with a dusty blue linen bedspread and upholstered headboard under the garden window, two bedside tables with lamps, curtains. The big plane at the left edge is the side of a wardrobe.',
        'toalet': 'the small guest toilet: wall-hung toilet with cistern box at the back, narrow dark oak vanity with basin at the right, high window, one hand towel.',
        'hodnik': 'the upper landing: black steel balustrade around the stair opening straight ahead, wood floor with a long narrow runner, open bathroom doorway at the left showing the vanity, plain walls, doorways to bedrooms at the right, black track light.',
        'soba1': 'the main bedroom upstairs: bed with sage green linen bedspread and upholstered headboard, two bedside tables with lamps, two windows with curtains, rug.',
        'soba2': 'the corner bedroom upstairs: bed with dusty blue linen bedspread, windows on two sides of the corner with curtains, bedside table with a lamp, rug. At the left edge is the side of a wardrobe.',
        'soba3': 'the child\'s room upstairs: dark oak desk with slim black legs below the side window, light chair, low shelf with four plain storage boxes, single bed with a rust bedspread at the right, round rug, curtains.',
        'kupatilo': 'the bathroom: built-in bathtub along the left wall, empty, no water, wall-hung toilet with cistern box in the middle below the high window, dark oak vanity with basin at the right, black taps, folded towels.',
        'garaza': 'the garage seen from beside the open garage door: ordinary modern dark grey hatchback without any badge or number plate, natural car proportions in the same place as in the guide, narrow workbench with a few plain boxes along the right wall behind the car, light grey polished concrete floor, plain white plaster walls, one small high window, one linear ceiling lamp.',
        '+kupatilo': 'the same bathroom seen straight on, whole room: bathtub at the left, toilet below the window, dark oak vanity at the right, bath mat. Same materials as gradski-kupatilo.png, open it first.',
        '+toalet': 'the same guest toilet seen straight on, whole height: high window, toilet, dark oak vanity with basin at the right. Same materials as gradski-toalet.png, open it first.',
        '+garaza': 'the same garage seen straight on, tall picture with the whole car. Same car and materials as gradski-garaza.png, open it first.',
    },
}
DIO = {
    'dunja': (['dnevna', 'trpeza', 'kuhinja', 'terasa'], ['soba1', 'soba2', 'kupatilo', '+kupatilo']),
    'orah': (['dnevna', 'trpeza', 'kuhinja', 'terasa', 'ulaz'], ['soba1', 'soba2', 'soba3', 'hodnik'], ['kupatilo', 'toalet', '+kupatilo', '+toalet']),
    'breza': (['dnevna', 'trpeza', 'kuhinja', 'terasa', 'ulaz'], ['soba1', 'soba2', 'soba3', 'gostinska', 'hodnik'], ['kupatilo', 'toalet', 'garaza', '+kupatilo', '+toalet', '+garaza']),
}
MAKETA = {
    'dunja': 'a furnished single-storey house', 'orah': 'a furnished single-storey house made of two wings and a glazed entrance between them',
    'breza': 'a furnished two-storey house: the ground floor is in front, and the upper floor stands separately behind it, both must stay exactly where they are',
}
for kuca, (stil, opis, drvo, plocice, kuhinja) in STIL.items():
    m = P / kuca / 'sobe'
    for i, dio in enumerate(DIO[kuca]):
        stavke = []
        for n, x in enumerate(dio, 1):
            u, s = x[0] == '+', x.lstrip('+')
            stavke.append(f"{n}) {'uspravno-' if u else ''}{stil}-{s}.png{', PORTRAIT 4:5 (1088x1360)' if u else ''}. Guide vodic-{'uspravno-' if u else ''}{s}.png: {OPIS[kuca][x]}")
        (m / f'sobe{i + 1}.txt').write_text(f'''Use the imagegen skill with the built-in image_gen tool. Work in the current folder and make {len(dio)} images of ONE house in ONE style, one at a time, landscape 16:9 (1672x941) unless written otherwise. Open the needed files with view_image first. Touch no other files. Do not draw with code.

REFERENCE for materials, light and realism: ../../stil-{stil}.png, a finished living room of another house from the same builder. {opis} Furniture wood: {drvo}. Wet rooms: {plocice}. Kitchen: {kuhinja}. Take only the look from it, not its room or layout.

COMMON RULES
Each guide PNG is a plain 3D layout and the EDIT TARGET: same camera, same perspective with straight verticals, same walls, corners, windows and door openings, same furniture in the same place and size. Slim dark window frames. Furniture becomes beautiful real pieces with natural proportions and soft forms. Never invent extra doors, windows, openings or big furniture. The finished picture is projected back onto the 3D layout, so geometry matters most.
Everything visible in more than one image is the identical object in the identical material and colour.
Outside the windows: lawn, clipped green hedge, tiled roofs and trees of ordinary neighbouring houses, slightly brighter than the room but not blown out. Same late afternoon sun and exposure mood as the reference.
Real grain, weave, joints, tiny imperfections, contact shadows, slim skirting, restrained traces of life. Full-frame camera, 24 mm shift lens, f/8, natural contrast, fine film-like grain. Must look like an unretouched photograph of a real, lived-in home for an architecture magazine, not a 3D render, not glossy. No people, no text, no logos, no watermark, no readable letters.

''' + '\n'.join(stavke) + '''

After each image view it once next to its guide. Repeat an image at most once, only if a wall, window, opening or a piece of furniture is clearly missing, added or moved. A shift of a few pixels is fine. ALWAYS copy the better attempt to the given name in the current folder, never skip a file. At the end print the file names and pixel sizes.
''', 'utf8', newline='\n')
    s = (P / 'maketa.txt').read_text('utf8')
    pod = {'hrast': 'matte natural oak plank floor', 'orah': 'oiled medium-brown oak plank floor', 'gradski': 'dark smoked oak plank floor'}[stil]
    s = s.replace('../proba/slike/stil-hrast.webp', f'../stil-{stil}.png').replace('a furnished single-storey house', MAKETA[kuca], 1)
    a, b = s.index('Prompt: "'), s.index('View the result once')
    s = s[:a] + f'''Prompt: "Photograph of an exquisitely crafted architectural scale model of a real furnished house, open from above, shot in a studio with a full-frame camera. Photorealistic materials with true scale: {pod} with fine grain in the living room, hall and bedrooms, {plocice} where the target shows tiles{', fine concrete floor in the garage' if kuca == 'breza' else ''}{', oak deck on the porch' if kuca == 'dunja' else ', grey stone pavers on the terrace'}. Walls warm white plaster with crisp dark graphite cut tops, exactly as in the target. Furniture as real pieces with soft fabric folds, in the colours of the target: sofa with loose cushions, wool rug with visible pile, round coffee table, dining table with upholstered chairs, {kuhinja}, sink and black induction hob, wood in {drvo}, beds with rumpled linen in the colours of the target, bedside tables with small lamps, white ceramic sanitary ware with taps, bathtub empty, real potted plants with individual leaves{', wooden stairs with single treads, slim black balustrade, a real grey family hatchback car with glass roof, no badges and no licence plate' if kuca == 'breza' else ''}. Soft daylight from the upper left, gentle ambient occlusion in the corners, soft realistic contact shadows, neutral white balance, not overexposed, natural muted colours. No people, no text, no numbers, no labels, no logos, no watermark."

''' + s[b:]
    (P / kuca / 'maketa.txt').write_text(s, 'utf8', newline='\n')
