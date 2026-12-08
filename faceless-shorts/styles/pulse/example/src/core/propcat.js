// Prop catalogue (no three.js, so node tools can read it too): name → Poly Haven id + the words a script might use.
// See props.js for how scripts use props.
// name, Poly Haven id, extra words (the name and the id's words always count). hand: how to sit in a hand (see hold()).
const C = (name, ph, words = '', o = {}) => ({ name, ph, words: words ? words.split(' ') : [], ...o });
export const CATALOG = [
  // small everyday things Poly Haven doesn't have: built in code (props.js CODE), ph starts with '@'
  C('mug', '@mug', 'coffee cup tea latte', { hand: 'grip' }), C('phone', '@phone', 'smartphone mobile cellphone texting scrolling call', { hand: 'grip' }),
  C('glass', '@glass', 'water drink', { hand: 'grip' }), C('plate', '@plate', 'dinner meal'), C('donut', '@donut', 'doughnut donuts sweet', { hand: 'grip' }),
  C('burger', '@burger', 'hamburger fastfood junk', { hand: 'grip' }), C('pizza', '@pizza', 'slice', { hand: 'grip' }), C('book', '@book', 'novel read reading', { hand: 'grip' }),
  C('money', '@money', 'cash banknote dollars bill pay', { hand: 'grip' }), C('bottle', '@bottle', 'water plastic', { hand: 'grip' }),
  C('tv', '@tv', 'television telly screen watching netflix'), C('fridge', '@fridge', 'refrigerator freezer'), C('toilet', '@toilet', 'loo wc bathroom'),
  // seating
  C('armchair', 'ArmChair_01', 'chair'), C('sofa', 'sofa_02', 'couch'), C('old_sofa', 'Sofa_01', 'couch'), C('modern_sofa', 'sofa_03', 'couch'),
  C('lounge_chair', 'mid_century_lounge_chair', 'chair'), C('modern_armchair', 'modern_arm_chair_01', 'chair'), C('dining_chair', 'dining_chair_02', 'chair'),
  C('wooden_chair', 'WoodenChair_01', 'throne', { fit: { h: 1.3 } }), C('bar_stool', 'bar_chair_round_01', 'stool bar'), C('school_chair', 'SchoolChair_01', 'chair school'),
  C('plastic_chair', 'plastic_monobloc_chair_01', 'chair'), C('rocking_chair', 'Rockingchair_01', 'grandma grandpa'), C('ottoman', 'Ottoman_01', 'footstool'),
  C('stool', 'wooden_stool_01', ''), C('metal_stool', 'metal_stool_01', 'stool'), C('bench', 'painted_wooden_bench', ''), C('street_seat', 'modular_street_seating', 'bench'),
  C('wheelchair', 'wheelchair_01', 'hospital'), C('barber_chair', 'BarberShopChair_01', 'barber haircut'),
  // tables, desks
  C('dining_table', 'dining_table', 'table dinner'), C('table', 'WoodenTable_01', ''), C('round_table', 'round_wooden_table_01', 'table'),
  C('coffee_table', 'coffee_table_round_01', 'table'), C('modern_coffee_table', 'modern_coffee_table_01', 'table'), C('side_table', 'side_table_01', 'table'),
  C('office_desk', 'metal_office_desk', 'desk office'), C('school_desk', 'SchoolDesk_01', 'desk school'), C('picnic_table', 'wooden_picnic_table', 'picnic park'),
  C('patio_set', 'outdoor_table_chair_set_01', 'garden patio terrace'), C('nightstand', 'ClassicNightstand_01', 'bedside'),
  // storage, beds, decor
  C('bookshelf', 'wooden_bookshelf_worn', 'books shelf library'), C('shelf', 'Shelf_01', ''), C('display_shelves', 'wooden_display_shelves_01', 'shop store'),
  C('metal_shelves', 'steel_frame_shelves_01', 'garage storage warehouse', { fit: { h: 1.9 } }), C('drawers', 'drawer_cabinet', 'cabinet'), C('cabinet', 'modern_wooden_cabinet', 'cupboard'),
  C('bed', 'GothicBed_01', ''), C('old_bed', 'old_bed_frame', 'bed'), C('day_bed', 'vintage_day_bed', 'bed'),
  C('plant', 'potted_plant_01', 'pot'), C('plant2', 'potted_plant_02', 'pot'), C('plant3', 'potted_plant_04', 'pot'), C('vase', 'ceramic_vase_01', 'flowers'),
  C('pillows', 'throw_pillows_01', 'cushion'), C('mirror', 'ornate_mirror_01', ''), C('picture', 'fancy_picture_frame_01', 'frame painting'),
  C('wall_picture', 'hanging_picture_frame_01', 'frame painting'), C('photo_frame', 'standing_picture_frame_01', 'photo'), C('grandfather_clock', 'vintage_grandfather_clock_01', 'clock'),
  C('wall_clock', 'wall_clock', 'clock'), C('alarm_clock', 'alarm_clock_01', 'alarm'), C('ceiling_fan', 'ceiling_fan', 'fan hot'),
  C('ceiling_lamp', 'modern_ceiling_lamp_01', 'lamp light'), C('desk_lamp', 'desk_lamp_arm_01', 'lamp light'), C('chandelier', 'Chandelier_01', 'fancy'),
  C('hanging_lamp', 'hanging_industrial_lamp', 'lamp light'), C('lightbulb', 'lightbulb_01', 'idea bulb'),
  // electronics
  C('old_tv', 'Television_01', 'retro crt'), C('crt_tv', 'television_02', 'retro crt', { fit: { w: 0.7 } }), C('laptop', 'classic_laptop', 'computer'),
  C('console', 'gaming_console', 'games gaming playstation'), C('gamepad', 'gamepad', 'controller games gaming', { hand: 'grip' }), C('boombox', 'boombox', 'music radio'),
  C('camera', 'Camera_01', 'photo'), C('video_camera', 'vintage_video_camera', 'film'), C('cash_register', 'CashRegister_01', 'shop till money'),
  C('microwave', 'vintage_microwave', '', { fit: { w: 0.5 } }), C('stove', 'electric_stove', 'cooker cook cooking'), C('kettle', 'vintage_electric_kettle', 'tea kitchen'),
  C('payphone', 'korean_public_payphone_01', 'telephone'), C('security_camera', 'security_camera_01', 'cctv'), C('megaphone', 'Megaphone_01', 'loud'),
  C('watch', 'digital_wrist_watch', 'time'), C('cassette_player', 'portable_cassette_player', 'music walkman'),
  // food and kitchen
  C('bananas', 'bananas', 'banana fruit'), C('apple', 'food_apple_01', 'fruit', { hand: 'grip' }), C('avocado', 'food_avocado_01', 'fruit'), C('kiwi', 'food_kiwi_01', 'fruit'),
  C('lemon', 'lemon', 'fruit sour'), C('lime', 'food_lime_01', 'fruit'), C('pear', 'food_pears_asian_01', 'fruit'), C('pomegranate', 'food_pomegranate_01', 'fruit'),
  C('croissant', 'croissant', 'bread breakfast pastry bakery'), C('carrot_cake', 'carrot_cake', 'cake dessert'), C('cake', 'strawberry_chocolate_cake', 'chocolate dessert birthday'),
  C('buns', 'hamburger_buns', 'bread burger'), C('sweet_potato', 'sweet_potato', 'potato vegetable'), C('onion', 'yellow_onion', 'vegetable'), C('ginger', 'food_ginger_01', '', { fit: { h: 0.08 } }),
  C('cheese', 'CheeseBox_01', ''), C('wine', 'wine_bottles_01', 'bottle bottles alcohol drinks'), C('cans', 'russian_food_cans_01', 'can tin canned'),
  C('ration', 'long_life_food', 'food supplies'), C('tea_set', 'tea_set_01', 'tea teapot cup'), C('jug', 'jug_01', 'water pitcher'), C('bowl', 'wooden_bowl_01', ''),
  C('cutting_board', 'wooden_cutting_board', 'chop kitchen'), C('spoon', 'wooden_spoon', 'cook', { hand: 'grip' }), C('pan', 'brass_pan_01', 'frying cook'),
  C('pot', 'pot_enamel_01', 'cook soup'), C('thermos', 'plastic_thermos', 'flask coffee'), C('coffee_cart', 'CoffeeCart_01', 'coffee cafe'),
  // office, school, study
  C('notebook', 'binder_notebook', 'binder homework'), C('clipboard', 'clipboard', 'notes doctor', { hand: 'grip' }), C('notepads', 'office_notepads', 'notes paper'),
  C('stationery', 'stationery_supplies', 'pens pencils'), C('stapler', 'vintage_stapler', 'office'), C('chalkboard', 'standing_chalkboard_01', 'menu sign'),
  C('encyclopedia', 'book_encyclopedia_set_01', 'books'), C('magnifier', 'magnifying_glass_01', 'magnifying clue detective', { hand: 'grip' }),
  C('chess', 'chess_set', 'game'), C('projector_screen', 'projector_screen', 'presentation'), C('wet_floor', 'WetFloorSign_01', 'slip slippery caution'),
  // medical, science
  C('first_aid', 'medical_box', 'medical medicine kit'), C('crutches', 'vintage_crutches_01', 'injury broken leg'), C('microscope', 'industrial_microscope', 'science lab'),
  C('chemistry_set', 'chemistry_set', 'science lab experiment'), C('bunsen', 'bunsen_burner', 'science lab'),
  // sport, toys, music
  C('football', 'football', 'soccer ball'), C('american_football', 'american_football', 'rugby ball'), C('baseball', 'baseball_01', 'ball', { hand: 'grip' }),
  C('bat', 'baseball_bat', 'baseball', { hand: 'grip' }), C('dartboard', 'dartboard', 'darts'), C('rubber_duck', 'rubber_duck_toy', 'duck bath toy'),
  C('ukulele', 'Ukulele_01', 'guitar music'), C('gnome', 'garden_gnome', 'garden'),
  // home chores
  C('box', 'cardboard_box_01', 'package parcel delivery moving'), C('trash_bag', 'trashbag', 'garbage rubbish'), C('trash_can', 'metal_trash_can', 'bin garbage rubbish'),
  C('broom', 'plastic_broom', 'sweep cleaning', { hand: 'grip' }), C('dustpan', 'dustpan', 'cleaning'), C('basket', 'wicker_basket_01', 'laundry picnic'),
  C('suitcase', 'vintage_suitcase', 'travel trip luggage', { hand: 'grip' }), C('crate', 'wooden_crate_01', 'box'), C('plastic_crate', 'plastic_crate_01', 'box'),
  C('plunger', 'plunger', 'toilet'), C('watering_can', 'watering_can_metal_01', 'garden plants'), C('cleaner', 'multi_cleaner_bottle', 'cleaning spray'),
  // street, outdoors
  C('fire_hydrant', 'fire_hydrant', 'hydrant'), C('street_lamp', 'street_lamp_01', 'lamp'), C('road_barrier', 'concrete_road_barrier', 'barrier roadworks'),
  C('covered_car', 'covered_car', 'car vehicle'), C('utility_box', 'utility_box_01', ''), C('manhole', 'water_manhole_cover', ''), C('aircon', 'exterior_aircon_unit', 'air conditioner'),
  C('shrub', 'shrub_01', 'bush'), C('boulder', 'boulder_01', 'rock'), C('fire_pit', 'stone_fire_pit', 'campfire camping'),
  C('tyre', 'old_tyre', 'tire'),
  // tools
  C('hand_truck', 'hand_truck', 'dolly moving'), C('ladder', 'ladder_sectioned_01', ''), C('toolbox', 'metal_toolbox', 'tools repair'), C('sledgehammer', 'sledgehammer_01', 'hammer', { hand: 'grip' }),
  C('hammer', 'wooden_hammer_01', 'tools', { hand: 'grip' }), C('drill', 'Drill_01', 'tools'), C('flood_lights', 'flood_lights', 'lights construction'), C('binoculars', 'binoculars', 'watch'),
  C('lantern', 'Lantern_01', 'light camping'), C('flashlight', 'vintage_flashlight', 'torch dark', { hand: 'grip' }), C('axe', 'wooden_axe', 'wood'),
];
// what each room kit (rooms.js) puts in its scene: main.js preloads these when script.json "stage" has a set with that name
export const ROOM_PROPS = {
  kitchen: ['stove', 'microwave', 'kettle', 'cutting_board', 'bananas', 'bowl', 'apple', 'dining_chair', 'plant2', 'wall_clock', 'pot', 'mug', 'fridge', 'jug'],
  cafe: ['coffee_cart', 'cash_register', 'croissant', 'cake', 'carrot_cake', 'donut', 'dining_chair', 'hanging_lamp', 'plant', 'plant3', 'mug', 'plate'],
  living: ['sofa', 'coffee_table', 'armchair', 'tv', 'bookshelf', 'side_table', 'desk_lamp', 'plant', 'picture', 'wall_clock', 'vase', 'book', 'mug', 'console'],
  shop: ['cash_register', 'plastic_crate', 'apple', 'bananas', 'lemon', 'cans', 'bottle', 'wet_floor', 'basket', 'security_camera'],
};
export const BY_NAME = Object.fromEntries(CATALOG.map((c) => [c.name, c]));

const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9]+/g, '');
const singular = (w) => (w.endsWith('ies') ? w.slice(0, -3) + 'y' : /(ches|shes|xes|ses)$/.test(w) ? w.slice(0, -2) : w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
// three tiers: the name itself, then the listed words, then words from the Poly Haven id
const STOP = new Set(['food', 'russian', 'long', 'life', 'old', 'modern', 'wooden', 'metal', 'small', 'large', 'set', 'pack', 'basic', 'vintage', 'round', 'square', 'screen', 'floor', 'board', 'aid', 'lights']);
const NAME = new Map(CATALOG.map((c) => [norm(c.name), c]));
const tier = (f) => { const m = new Map(); for (const c of CATALOG) for (const w of f(c)) { const k = norm(w); if (k && !m.has(k)) m.set(k, c); } return m; };
// of a two-word name only the noun counts (sofa_old: sofa, not old)
const LISTED = tier((c) => [c.name.split('_').at(-1), ...c.words].filter((w) => !STOP.has(w))), IDW = tier((c) => (c.ph.startsWith('@') ? [] : c.ph.toLowerCase().split(/_|\d+/).filter((w) => w.length > 2 && !STOP.has(w)).slice(-1)));
/** catalogue names a sentence mentions ("rocking chair" → rocking_chair, "TV" → tv, "coffee" → mug) */
export function propsIn(text) {
  const ws = String(text).split(/\s+/).map(norm).filter(Boolean), out = new Set();
  for (let i = 0; i < ws.length; i++) {
    const two = i < ws.length - 1 ? ws[i] + singular(ws[i + 1]) : null;
    if (two && NAME.has(two)) { out.add(NAME.get(two).name); i++; continue; }
    const w = ws[i], s = singular(w); if (w.length < 2) continue;
    const c = NAME.get(w) || NAME.get(s) || (w.length > 2 && (LISTED.get(w) || LISTED.get(s) || IDW.get(w) || IDW.get(s)));
    if (c) out.add(c.name);
  }
  return [...out];
}
