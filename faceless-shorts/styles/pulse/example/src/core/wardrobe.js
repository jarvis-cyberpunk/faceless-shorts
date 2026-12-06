// Wardrobe for the realistic cast: every usable MakeHuman garment, shoe, hat, pair of glasses and hairstyle, sorted by
// gender and type, with occasion tags; colour palettes; ready-made outfits. See the lookbook sheets for how they look:
//   styles/pulse/wardrobe-women.jpg, styles/pulse/wardrobe-men.jpg   (rebuild: node tools/mh_lookbook.mjs, then lookbook.html)
// Use in script.json "cast" roles:
//   { "gender": "f", "outfit": "office" }                         a ready outfit (OUTFITS.f.office), tinted from its palette
//   { "gender": "m", "outfit": "gym", "palette": "bold" }         same outfit, other colours
//   { "gender": "f", "dress": "toigo_shift_dress", "shoes": "elvs_caesar_sandals1", "hair": "elvs_hazel_hair",
//     "hat": "fedora01", "glasses": "spamrakuen_tbm_glasses_frames_01", "tint": { "top": "#2F8F83" } }
// Left out on purpose: AGPL-licensed assets (licence terms), costumes (goddess / disco / pirate / elf / joke hats).
// CC-BY items (authors punkduck, Elvaerwyn, 04saken, DredNicolson, culturalibre, MH) need a credit in the description:
// assets/people/credits.json lists the ones a cast actually uses.

// [asset, label, tags]   tags: casual office formal sport summer winter beach night home kid elder
const T = (asset, label, ...tags) => ({ asset, label, tags });
export const WARDROBE = {
  f: {
    tops: [
      T('punkduck_v_neck_top', 'V-neck cami', 'casual', 'summer', 'night'), T('toigo_basic_tucked_t-shirt', 'Basic tee', 'casual', 'home', 'kid'),
      T('joepal_crude_t-shirt_female', 'Loose tee', 'casual', 'home'), T('elvs_ruffle_sleeve_peasant_blouse_1', 'Peasant blouse', 'casual', 'summer', 'elder'),
      T('toigo_fisherman_sweater', 'Chunky sweater', 'winter', 'home', 'elder'), T('punkduck_retro_top', 'Retro top', 'casual'),
      T('mindfront_tank_top_01', 'Tank top', 'summer', 'sport', 'beach'), T('toigo_turtleneck_halter_top', 'Turtleneck halter', 'office', 'night'),
      T('toigo_camisole_top', 'Camisole', 'summer', 'night'), T('punkduck_high_neck_crop_top', 'High-neck crop', 'sport', 'summer'),
      T('punkduck_sleeveless_crop_top', 'Sleeveless crop', 'sport', 'summer'), T('punkduck_spaghetti_strap_tank_top', 'Strappy tank', 'summer', 'home'),
      T('toigo_keyhole_tank_top', 'Keyhole tank', 'summer'), T('elvs_ladies_tank1', 'Ladies tank', 'sport', 'summer'),
      T('toigo_bodice-style_top', 'Bodice top', 'night'), T('punkduck_tube_top', 'Tube top', 'beach', 'night'),
    ],
    bottoms: [
      T('punkduck_female_tight_jeans', 'Skinny jeans', 'casual'), T('elvs_jeans_straight_leg', 'Straight jeans', 'casual', 'kid'), T('elvs_jeans_bootcut', 'Bootcut jeans', 'casual', 'winter'),
      T('mindfront_female_trousers_1', 'Trousers', 'office', 'elder'), T('toigo_wool_pants', 'Wool trousers', 'office', 'winter', 'elder'), T('toigo_harem_pants', 'Harem pants', 'home', 'summer'),
      T('punkduck_female_short_jeans', 'Denim shorts', 'summer', 'beach'), T('elvs_retro_girly_shorts1', 'Retro shorts', 'summer', 'sport'),
    ],
    skirts: [
      T('toigo_long_full_skirt', 'Long full skirt', 'casual', 'elder'), T('toigo_tiered_skirt', 'Tiered skirt', 'casual', 'summer'), T('toigo_tiered_mini_skirt', 'Tiered mini', 'summer', 'night'),
      T('toigo_skirt_with_lace_ruffle', 'Lace-ruffle skirt', 'formal'),
    ],
    dresses: [
      T('toigo_shift_dress', 'Shift dress', 'office', 'formal'), T('toigo_halter_dress_knee_length', 'Halter dress', 'summer'), T('toigo_halter_dress_midi', 'Halter midi', 'summer', 'formal'),
      T('toigo_keyhole_neck_dress', 'Keyhole dress', 'formal', 'night'), T('toigo_camisole_dress_with_full_skirt', 'Cami sundress', 'summer'), T('toigo_dress_with_tiered_skirt', 'Tiered dress', 'summer'),
      T('toigo_halter_dress_with_fluted_skirt', 'Fluted halter dress', 'formal'), T('toigo_strapless_ruffle_top_dress', 'Strapless ruffle dress', 'night'), T('toigo_cut_out_dress', 'Cut-out dress', 'night'),
      T('toigo_bodice_dress_with_lace_ruffle_skirt', 'Bodice lace dress', 'formal'), T('elvs_simple_60s_dress', '60s dress', 'casual'), T('elvs_simple_fashion_dress_1', 'Fashion dress', 'night', 'formal'),
      T('elvs_simple_fashion_dress_2', 'Fashion dress 2', 'night'), T('elvs_halter_dress_long', 'Long halter gown', 'formal', 'night'), T('elvs_halter_dress_mini', 'Halter mini', 'night', 'summer'),
      T('elvs_halter_dress_tiered', 'Tiered halter', 'summer'), T('elvs_frilled_party_dress', 'Party dress', 'night'), T('elvs_double_handkerchief_halter_dress', 'Handkerchief dress', 'summer'),
      T('elvs_fashion_stylized_qipoa', 'Qipao', 'formal'), T('mindfront_kimono', 'Kimono', 'formal', 'home'), T('elvs_sarong_cover_up', 'Sarong', 'beach'), T('elvs_ladies_apron', 'Apron (over clothes)', 'home'),
    ],
    suits: [T('female_casualsuit01', 'Casual set 1', 'casual'), T('female_casualsuit02', 'Casual set 2', 'casual'), T('female_elegantsuit01', 'Business suit', 'office', 'formal'), T('female_sportsuit01', 'Tracksuit', 'sport')],
    shoes: {
      sneakers: [T('punkduck_running_shoes_01', 'Running shoes', 'sport'), T('punkduck_comfortable_sneakers', 'Sneakers', 'casual'), T('punkduck_tennis_shoes', 'Tennis shoes', 'sport', 'casual'), T('culturalibre_sneakers', 'Canvas sneakers', 'casual', 'kid'), T('punkduck_cycling_shoes', 'Cycling shoes', 'sport')],
      flats: [T('toigo_ballet_flats', 'Ballet flats', 'casual', 'office'), T('toigo_ballet_flats_with_bows', 'Flats with bows', 'casual'), T('toigo_ballet_flats_with_flowers', 'Flats with flowers', 'summer'), T('toigo_flats', 'Flats', 'office'), T('elvs_flatshoe_plain1', 'Plain flats', 'office'), T('elvs_flatshoe_bow1', 'Bow flats', 'casual'), T('elvs_flatshoe_buckle_1', 'Buckle flats', 'casual'), T('elvs_flatshoe_pointy1', 'Pointed flats', 'office', 'night'), T('elvs_flatshoe_gemmed1', 'Gem flats', 'night'), T('toigo_mj_cloth_shoes', 'Cloth Mary Janes', 'kid', 'home')],
      formal: [T('mindfront_shoes_oxford_female', 'Oxfords', 'office'), T('mindfront_shoes_monk_strap_female', 'Monk straps', 'office')],
      heels: [T('toigo_stiletto_booties', 'Stiletto booties', 'night'), T('elvs_knee_high_heel_boots1', 'Heeled knee boots', 'night'), T('elvs_wedge_tall_boots1', 'Wedge boots', 'night')],
      sandals: [T('elvs_caesar_sandals1', 'Strap sandals', 'summer', 'beach'), T('elvs_male_flip_flop_sandals1', 'Flip-flops', 'beach', 'home')],
      boots: [T('toigo_ankle_boots_female', 'Ankle boots', 'casual', 'winter'), T('punkduck_female_half-boots', 'Half boots', 'casual', 'winter'), T('punkduck_female_knee_boots', 'Knee boots', 'winter'), T('punkduck_winter_boots', 'Winter boots', 'winter'), T('mindfront_shoes_biker_boots_female', 'Biker boots', 'casual'), T('punkduck_riding_boots', 'Riding boots', 'winter'), T('madmanny_tight_leather_boots', 'Leather boots', 'night')],
      basic: [T('shoes01', 'Basic shoes 1'), T('shoes02', 'Basic shoes 2'), T('shoes03', 'Basic shoes 3'), T('shoes04', 'Basic shoes 4'), T('shoes05', 'Basic shoes 5'), T('shoes06', 'Basic shoes 6')],
    },
    hair: [
      T('long01', 'Long straight'), T('ponytail01', 'Ponytail', 'sport'), T('bob01', 'Bob'), T('bob02', 'Bob 2'), T('braid01', 'Braid'), T('afro01', 'Afro'), T('elvs_micky_afro', 'Space buns'),
      T('elvs_braided_rows', 'Cornrows'), T('elvs_wavy_bob', 'Wavy bob'), T('toigo_blunt_bob_with_bangs', 'Bob with bangs'), T('toigo_blunt_bob', 'Blunt bob'), T('toigo_curled_under_bob', 'Curled bob'), T('toigo_inverted_bob', 'Inverted bob'),
      T('elvs_hazel_hair', 'Long waves'), T('elvs_lara_hair', 'Long braid'), T('o4saken_curly01', 'Long curls'), T('o4saken_long01', 'Long layered'), T('o4saken_chinesebob01', 'Straight bob'), T('elvs_inverted_curly_bob', 'Curly bob'),
      T('elvs_braid_bun', 'Braided bun'), T('elvs_reverse_french_braid_bun', 'French-braid bun'), T('elvs_50s_updo', '50s updo', 'elder'), T('elvs_katherine_hair', 'Side-swept'), T('elvs_adrienne_hair', 'Shoulder length'),
      T('elvs_ashley_may_hair', 'Layered'), T('elvs_daisy_hair', 'Pigtails', 'kid'), T('elvs_short_daisy_hair', 'Short pixie'), T('elvs_that_80s_babe_hair', 'Big 80s'), T('elvs_island_princess_hair', 'Very long'), T('elvs_lady_hippy_hair', 'Long centre part'),
      T('cortu_straight_bangs', 'Straight with bangs'), T('culturalibre_hair_11', 'Hair CL-11'), T('culturalibre_hair_13', 'Hair CL-13'), T('culturalibre_hair_14', 'Hair CL-14'), T('culturalibre_hair_17', 'Hair CL-17'), T('culturalibre_hair_18', 'Hair CL-18'),
    ],
    hats: [T('aethelraed_unraed_cloche_hat', 'Cloche hat'), T('fedora01', 'Fedora')],
    glasses: [T('spamrakuen_tbm_glasses_frames_01', 'Thin frames'), T('spamrakuen_sagerfrogs_glasses_01', 'Glasses 1'), T('spamrakuen_sagerfrogs_glasses_02', 'Glasses 2'), T('toigo_round_glasses_leopard', 'Round glasses')],
  },
  m: {
    tops: [
      T('namuhekam_male_polo_shirt', 'Polo shirt', 'casual', 'office', 'elder'), T('toigo_basic_tucked_t-shirt', 'Basic tee', 'casual', 'kid'), T('elvs_crude_t-shirt_male', 'Loose tee', 'casual', 'home'),
      T('elvs_male_logo_tshirt1', 'Graphic tee', 'casual', 'kid'), T('toigo_fisherman_sweater', 'Chunky sweater', 'winter', 'elder'), T('elvs_male_tankshirt1', 'Tank', 'summer', 'home'),
      T('elvs_male_athletic_tank1', 'Athletic tank', 'sport'), T('elvs_male_muscle_shirt1', 'Muscle shirt', 'sport', 'summer'), T('drednicolson_short-tail_camo_tee', 'Camo tee', 'casual'),
      T('punkduck_sleeveless_shirt', 'Sleeveless shirt', 'summer'),
    ],
    bottoms: [
      T('punkduck_male_classic_jeans', 'Classic jeans', 'casual'), T('mindfront_male_trousers_1', 'Trousers', 'office', 'elder'), T('mindfront_male_trousers_2', 'Chinos', 'office', 'casual'),
      T('elvs_male_trouser', 'Slacks', 'office', 'elder'), T('elvs_male_trouser_with_chain', 'Trousers + chain', 'casual'), T('cortu_cargo_pants', 'Cargo pants', 'casual', 'kid'),
      T('elvs_male_trouser_short_1', 'Shorts', 'summer', 'sport'), T('elvs_male_trouser_short_2', 'Long shorts', 'summer'), T('cortu_jeans_shorts', 'Denim shorts', 'summer'),
      T('elvs_male_swim_shorts1', 'Swim shorts', 'beach'), T('mindfront_male_swimming_trunks_01', 'Swim trunks', 'beach'), T('mindfront_male_swimming_trunks_02', 'Swim trunks 2', 'beach'),
    ],
    suits: [
      T('male_casualsuit01', 'Casual set 1', 'casual'), T('male_casualsuit02', 'Casual set 2', 'casual'), T('male_casualsuit03', 'Casual set 3', 'casual'), T('male_casualsuit04', 'Casual set 4', 'casual'),
      T('male_casualsuit05', 'Casual set 5', 'casual'), T('male_casualsuit06', 'Casual set 6', 'casual'), T('male_elegantsuit01', 'Business suit', 'office', 'formal'), T('male_worksuit01', 'Work overalls', 'home'),
    ],
    shoes: {
      sneakers: [T('punkduck_running_shoes_01', 'Running shoes', 'sport'), T('punkduck_comfortable_sneakers', 'Sneakers', 'casual'), T('punkduck_tennis_shoes', 'Tennis shoes', 'sport'), T('culturalibre_sneakers', 'Canvas sneakers', 'casual', 'kid'), T('punkduck_cycling_shoes', 'Cycling shoes', 'sport')],
      formal: [T('mindfront_shoes_oxford_male', 'Oxfords', 'office', 'formal'), T('mindfront_shoes_monk_strap_male', 'Monk straps', 'office')],
      sandals: [T('elvs_male_flip_flop_sandals1', 'Flip-flops', 'beach', 'home')],
      boots: [T('toigo_ankle_boots_male', 'Ankle boots', 'casual', 'winter'), T('culturalibre_male_boots', 'Work boots', 'winter'), T('mindfront_shoes_biker_boots_male', 'Biker boots', 'casual'), T('punkduck_winter_boots', 'Winter boots', 'winter')],
      basic: [T('shoes01', 'Basic shoes 1'), T('shoes02', 'Basic shoes 2'), T('shoes03', 'Basic shoes 3'), T('shoes04', 'Basic shoes 4'), T('shoes05', 'Basic shoes 5'), T('shoes06', 'Basic shoes 6')],
    },
    hair: [
      T('short01', 'Short 1'), T('short02', 'Short 2'), T('short03', 'Short 3'), T('short04', 'Short 4'), T('elvs_maxwell_hair', 'Swept back'),
      T('cortu_short_messy_hair', 'Messy'), T('elvs_grump_hair', 'Thinning', 'elder'), T('afro01', 'Afro'), T('elvs_keylth_hair', 'Medium'), T('elvs_braided_rows', 'Cornrows'),
    ],
    hats: [T('fedora01', 'Fedora'), T('fedora_cocked', 'Fedora (tilted)')],
    glasses: [T('spamrakuen_tbm_glasses_frames_01', 'Thin frames'), T('spamrakuen_sagerfrogs_glasses_03', 'Glasses 3'), T('spamrakuen_sagerfrogs_glasses_04', 'Glasses 4')],
  },
};

// colour palettes: [top, bottom, accent] (tints multiply the garment texture, so they show best on light garments)
export const PALETTES = {
  everyday: ['#2F8F83', '#3A4A6B', '#E0B04A'], office: ['#F2F0EA', '#2E3440', '#3A5A8B'], sport: ['#C9573F', '#22262B', '#4C8BC9'],
  summer: ['#E9C46A', '#F2F0EA', '#E27D9B'], winter: ['#8A2E3B', '#3B3F45', '#D9CFC2'], night: ['#1E1E24', '#7C5BA6', '#B8365A'],
  earthy: ['#B07A4A', '#5A4632', '#6E7F4E'], pastel: ['#A8D5E2', '#F4C7D0', '#D9E8C4'], bold: ['#D8432F', '#2B59C3', '#F2C12E'], medical: ['#8CC4D0', '#8CC4D0', '#F2F0EA'],
};

// ready outfits: what to wear for a scene; palette tints the top (and the bottom when it is tintable)
export const OUTFITS = {
  f: {
    casual: { top: 'punkduck_v_neck_top', bottom: 'punkduck_female_tight_jeans', shoes: 'punkduck_comfortable_sneakers', palette: 'everyday' },
    tee: { top: 'toigo_basic_tucked_t-shirt', bottom: 'elvs_jeans_straight_leg', shoes: 'culturalibre_sneakers', palette: 'bold' },
    office: { suit: 'female_elegantsuit01', shoes: 'mindfront_shoes_oxford_female', glasses: 'spamrakuen_tbm_glasses_frames_01', palette: 'office' },
    smart: { top: 'toigo_turtleneck_halter_top', bottom: 'toigo_wool_pants', shoes: 'mindfront_shoes_monk_strap_female', palette: 'office' },
    gym: { suit: 'female_sportsuit01', shoes: 'punkduck_running_shoes_01', palette: 'sport' },
    workout: { top: 'punkduck_high_neck_crop_top', bottom: 'elvs_retro_girly_shorts1', shoes: 'punkduck_tennis_shoes', palette: 'sport' },
    summer: { dress: 'toigo_halter_dress_knee_length', shoes: 'elvs_caesar_sandals1', palette: 'summer' },
    sundress: { dress: 'toigo_camisole_dress_with_full_skirt', shoes: 'toigo_ballet_flats', palette: 'pastel' },
    beach: { top: 'mindfront_tank_top_01', bottom: 'punkduck_female_short_jeans', shoes: 'elvs_male_flip_flop_sandals1', palette: 'summer' },
    skirt: { top: 'elvs_ruffle_sleeve_peasant_blouse_1', bottom: 'toigo_tiered_skirt', shoes: 'elvs_flatshoe_bow1', palette: 'earthy' },
    winter: { top: 'toigo_fisherman_sweater', bottom: 'elvs_jeans_bootcut', shoes: 'punkduck_winter_boots', palette: 'winter' },
    night: { dress: 'elvs_simple_fashion_dress_1', shoes: 'elvs_knee_high_heel_boots1', palette: 'night' },
    formal: { dress: 'toigo_shift_dress', shoes: 'elvs_flatshoe_pointy1', palette: 'office' },
    home: { top: 'joepal_crude_t-shirt_female', bottom: 'toigo_harem_pants', shoes: 'toigo_mj_cloth_shoes', palette: 'pastel' },
    doctor: { top: 'toigo_basic_tucked_t-shirt', bottom: 'toigo_wool_pants', shoes: 'punkduck_comfortable_sneakers', palette: 'medical' },
    elder: { top: 'toigo_fisherman_sweater', bottom: 'toigo_long_full_skirt', shoes: 'toigo_flats', palette: 'earthy' },
  },
  m: {
    casual: { top: 'namuhekam_male_polo_shirt', bottom: 'punkduck_male_classic_jeans', shoes: 'punkduck_comfortable_sneakers', palette: 'everyday' },
    tee: { top: 'elvs_crude_t-shirt_male', bottom: 'cortu_cargo_pants', shoes: 'culturalibre_sneakers', palette: 'bold' },
    office: { suit: 'male_elegantsuit01', shoes: 'mindfront_shoes_oxford_male', palette: 'office' },
    smart: { top: 'namuhekam_male_polo_shirt', bottom: 'mindfront_male_trousers_2', shoes: 'mindfront_shoes_monk_strap_male', palette: 'office' },
    gym: { top: 'elvs_male_athletic_tank1', bottom: 'elvs_male_trouser_short_1', shoes: 'punkduck_running_shoes_01', palette: 'sport' },
    summer: { top: 'elvs_male_tankshirt1', bottom: 'cortu_jeans_shorts', shoes: 'elvs_male_flip_flop_sandals1', palette: 'summer' },
    beach: { top: '', bottom: 'elvs_male_swim_shorts1', shoes: 'elvs_male_flip_flop_sandals1', palette: 'summer' },
    winter: { top: 'toigo_fisherman_sweater', bottom: 'punkduck_male_classic_jeans', shoes: 'punkduck_winter_boots', palette: 'winter' },
    work: { suit: 'male_worksuit01', shoes: 'culturalibre_male_boots', palette: 'earthy' },
    street: { top: 'drednicolson_short-tail_camo_tee', bottom: 'elvs_male_trouser_with_chain', shoes: 'mindfront_shoes_biker_boots_male', palette: 'night' },
    home: { top: 'toigo_basic_tucked_t-shirt', bottom: 'elvs_male_trouser_short_2', shoes: 'elvs_male_flip_flop_sandals1', palette: 'pastel' },
    doctor: { top: 'toigo_basic_tucked_t-shirt', bottom: 'mindfront_male_trousers_1', shoes: 'punkduck_comfortable_sneakers', palette: 'medical' },
    elder: { top: 'toigo_fisherman_sweater', bottom: 'elvs_male_trouser', shoes: 'toigo_ankle_boots_male', hat: 'fedora01', palette: 'earthy' },
  },
};

/** garments known to take a colour tint well (light base texture) */
export const TINTABLE = new Set(['punkduck_v_neck_top', 'toigo_basic_tucked_t-shirt', 'namuhekam_male_polo_shirt', 'elvs_crude_t-shirt_male', 'joepal_crude_t-shirt_female', 'toigo_fisherman_sweater',
  'mindfront_tank_top_01', 'elvs_male_tankshirt1', 'punkduck_sleeveless_shirt', 'toigo_camisole_top', 'toigo_turtleneck_halter_top', 'elvs_ruffle_sleeve_peasant_blouse_1', 'toigo_wool_pants',
  'mindfront_male_trousers_1', 'mindfront_female_trousers_1', 'elvs_male_trouser']);

/** every asset name in the wardrobe (for checks) */
export function allAssets() {
  const out = new Set();
  const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && v.asset) out.add(v.asset); else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
  walk(WARDROBE); return [...out];
}

/** a role description with "outfit" / dress / suit / shoes / hat / glasses → { clothes: [first = the top layer], tint } */
export function dress(desc, g) {
  const o = { ...(desc.outfit ? OUTFITS[g][desc.outfit] || {} : {}), ...desc };
  const pal = PALETTES[o.palette] || null, clothes = [], tint = {};
  if (o.dress) clothes.push(o.dress);
  else if (o.suit) clothes.push(o.suit);
  else { if (o.top) clothes.push(o.top); if (o.bottom) clothes.push(o.bottom); }
  if (o.shoes) clothes.push(o.shoes);
  if (o.hat) clothes.push(o.hat);
  if (o.glasses) clothes.push(o.glasses);
  if (pal) {
    const [top, bottom] = [o.dress || o.suit || o.top, o.bottom];
    if (top && TINTABLE.has(top)) tint[top] = pal[0];
    if (bottom && TINTABLE.has(bottom)) tint[bottom] = pal[1];
  }
  if (desc.tint?.top && clothes[0]) tint[clothes[0]] = desc.tint.top;
  if (desc.tint?.bottom && o.bottom) tint[o.bottom] = desc.tint.bottom;
  return { clothes, tint, hair: o.hair };
}
