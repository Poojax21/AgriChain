"""AgriChain Central Multi-Crop Registry & Inspection Taxonomy.

Authoritative catalog of all 48 supported agricultural commodities:
- 15 Existing Baseline Crops (fully trained and supported)
- 33 Newly Expanded Commodities across Fruits, Vegetables, Grains, Pulses and Cash Crops
"""

from typing import Dict, List, Optional
from dataclasses import dataclass, asdict


@dataclass
class CropDefinition:
    id: str
    name: str
    category: str
    scientific_name: str
    inspection_status: str  # "SUPPORTED" or "DATA_REQUIRED"
    inspection_type: str    # "freshness_rot" or "grain_defect"
    grading_taxonomy: List[str]
    defect_types: List[str]
    default_unit: str = "kg"
    reference_shelf_life_days: str = "7-14 days"
    description: str = ""


# Full 48-Crop Registry
CROPS_CATALOG: Dict[str, CropDefinition] = {
    # =========================================================================
    # 1. FRUITS (19 total: 7 existing + 12 new)
    # =========================================================================
    # Existing Baseline Fruits (SUPPORTED)
    "apple": CropDefinition(
        id="apple",
        name="Apple",
        category="Fruits",
        scientific_name="Malus domestica",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["bitter_pit", "scab", "surface_rot", "bruise", "sunscald"],
        reference_shelf_life_days="30-90 days",
        description="Temperate pome fruit. Graded on surface firmness, skin discoloration, and internal necrosis.",
    ),
    "banana": CropDefinition(
        id="banana",
        name="Banana",
        category="Fruits",
        scientific_name="Musa acuminata",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["crown_rot", "anthracnose", "over_ripening", "peel_blemish"],
        reference_shelf_life_days="5-10 days",
        description="Tropical climacteric fruit. Graded based on peel ripening color, dark freckles, and fungal decay.",
    ),
    "guava": CropDefinition(
        id="guava",
        name="Guava",
        category="Fruits",
        scientific_name="Psidium guajava",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["anthracnose", "stylar_end_rot", "fruit_fly_scars", "soft_rot"],
        reference_shelf_life_days="4-8 days",
        description="Tropical myrtle fruit. Graded on skin firmness, fungal lesions, and fruit fly punctures.",
    ),
    "lime": CropDefinition(
        id="lime",
        name="Lime",
        category="Fruits",
        scientific_name="Citrus aurantiifolia",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["stem_end_rot", "green_mold", "rind_breakdown", "canker"],
        reference_shelf_life_days="14-28 days",
        description="Citrus species. Graded on rind oil gland integrity, desiccation, and blue/green Penicillium mold.",
    ),
    "orange": CropDefinition(
        id="orange",
        name="Orange",
        category="Fruits",
        scientific_name="Citrus sinensis",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["green_mold", "blue_mold", "sour_rot", "brown_rot"],
        reference_shelf_life_days="21-45 days",
        description="Citrus hesperidium fruit. Graded on rind firmness, calyx health, and Penicillium fungal growth.",
    ),
    "pomegranate": CropDefinition(
        id="pomegranate",
        name="Pomegranate",
        category="Fruits",
        scientific_name="Punica granatum",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["heart_rot", "rind_splitting", "black_spot", "sunburn"],
        reference_shelf_life_days="30-60 days",
        description="Aril-bearing fruit. Graded on leathery pericarp uniformity, fungal spots, and micro-cracks.",
    ),
    "mango": CropDefinition(
        id="mango",
        name="Mango",
        category="Fruits",
        scientific_name="Mangifera indica",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["anthracnose_spots", "stem_end_rot", "sap_burn", "spongy_tissue"],
        reference_shelf_life_days="7-14 days",
        description="King of tropical fruits. Graded on skin coloration, lenticel spotting, and fungal decay.",
    ),
    "strawberry": CropDefinition(
        id="strawberry",
        name="Strawberry",
        category="Fruits",
        scientific_name="Fragaria × ananassa",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["gray_mold_botrytis", "rhizopus_rot", "bruising", "sepal_desiccation"],
        reference_shelf_life_days="3-7 days",
        description="Aggregate accessory fruit. Highly perishable; graded on calyx greenness and Botrytis cinerea mycelium.",
    ),

    # 12 NEW EXPANDED FRUITS
    "papaya": CropDefinition(
        id="papaya",
        name="Papaya",
        category="Fruits",
        scientific_name="Carica papaya",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["anthracnose", "stem_end_rot", "phomopsis_rot", "skin_freckles"],
        reference_shelf_life_days="5-10 days",
        description="Tropical berry fruit. Graded on skin yellowing index, sunken necrotic lesions, and soft rot.",
    ),
    "pineapple": CropDefinition(
        id="pineapple",
        name="Pineapple",
        category="Fruits",
        scientific_name="Ananas comosus",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["black_rot", "internal_browning", "butt_rot", "crown_wilt"],
        reference_shelf_life_days="10-18 days",
        description="Multiple composite fruit. Graded on eye coloration, shell browning, and basal mold infection.",
    ),
    "grapes": CropDefinition(
        id="grapes",
        name="Grapes",
        category="Fruits",
        scientific_name="Vitis vinifera",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["botrytis_bunch_rot", "berry_shatter", "desiccation", "sour_rot"],
        reference_shelf_life_days="14-30 days",
        description="Bunch berry fruit. Graded on rachis greenness, skin bloom wax, and berry slip-skin rot.",
    ),
    "watermelon": CropDefinition(
        id="watermelon",
        name="Watermelon",
        category="Fruits",
        scientific_name="Citrullus lanatus",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["blossom_end_rot", "anthracnose_scab", "sunscald", "ground_spot_decay"],
        reference_shelf_life_days="14-21 days",
        description="Large pepo fruit. Graded on rind integrity, ground spot yellowing, and hollow-heart symptoms.",
    ),
    "avocado": CropDefinition(
        id="avocado",
        name="Avocado",
        category="Fruits",
        scientific_name="Persea americana",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["cercospora_spot", "stem_end_rot", "body_rot", "chilling_injury"],
        reference_shelf_life_days="7-14 days",
        description="Single-seeded berry rich in healthy fats. Graded on exocarp darkening, firmness, and fungal spots.",
    ),
    "pear": CropDefinition(
        id="pear",
        name="Pear",
        category="Fruits",
        scientific_name="Pyrus communis",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["brown_rot", "scab", "superficial_scald", "stem_puncture"],
        reference_shelf_life_days="20-45 days",
        description="Pome fruit. Graded on neck softness, skin russeting vs fungal lesions, and core breakdown.",
    ),
    "peach": CropDefinition(
        id="peach",
        name="Peach",
        category="Fruits",
        scientific_name="Prunus persica",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["brown_rot_monilinia", "rhizopus_rot", "split_pit", "bruise"],
        reference_shelf_life_days="5-10 days",
        description="Stone fruit with velvety skin. Graded on Monilinia fructicola spores, suture bruising, and firmness.",
    ),
    "plum": CropDefinition(
        id="plum",
        name="Plum",
        category="Fruits",
        scientific_name="Prunus domestica",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["brown_rot", "russet_cracks", "bacterial_spot", "softening"],
        reference_shelf_life_days="7-14 days",
        description="Drupe fruit with epicuticular wax bloom. Graded on surface wax completeness and decay lesions.",
    ),
    "lychee": CropDefinition(
        id="lychee",
        name="Lychee",
        category="Fruits",
        scientific_name="Litchi chinensis",
        inspection_status="DATA_REQUIRED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["pericarp_browning", "downy_blossom_rot", "skin_cracking"],
        reference_shelf_life_days="3-6 days",
        description="Subtropical soapberry fruit. Pericarp browns rapidly post-harvest; requires rapid cold-chain.",
    ),
    "fig": CropDefinition(
        id="fig",
        name="Fig",
        category="Fruits",
        scientific_name="Ficus carica",
        inspection_status="DATA_REQUIRED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["sour_rot", "ostiole_splitting", "black_mold_aspergillus"],
        reference_shelf_life_days="2-5 days",
        description="Delicate syconium fruit. Extremely tender; graded on eye opening and Aspergillus niger mold.",
    ),
    "chikoo": CropDefinition(
        id="chikoo",
        name="Chikoo (Sapodilla)",
        category="Fruits",
        scientific_name="Manilkara zapota",
        inspection_status="DATA_REQUIRED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["pestalotiopsis_leaf_spot", "soft_rot", "chilling_necrosis"],
        reference_shelf_life_days="4-8 days",
        description="Brown-skinned tropical berry with sweet malty flesh. Graded on latex scabs and softness.",
    ),
    "jackfruit": CropDefinition(
        id="jackfruit",
        name="Jackfruit",
        category="Fruits",
        scientific_name="Artocarpus heterophyllus",
        inspection_status="DATA_REQUIRED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["rhizopus_soft_rot", "fruit_splitting", "rind_browning"],
        reference_shelf_life_days="6-10 days",
        description="Largest tree-borne fruit. Graded on spike softening, hollow sound, and Rhizopus artocarpi mold.",
    ),

    # =========================================================================
    # 2. VEGETABLES (19 total: 7 existing + 12 new)
    # =========================================================================
    # Existing Baseline Vegetables (SUPPORTED)
    "tomato": CropDefinition(
        id="tomato",
        name="Tomato",
        category="Vegetables",
        scientific_name="Solanum lycopersicum",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["blossom_end_rot", "early_blight", "cracking", "alternaria_rot"],
        reference_shelf_life_days="7-14 days",
        description="Solanaceous fruit-vegetable. Graded on calyx firmness, radial splitting, and Alternaria decay.",
    ),
    "potato": CropDefinition(
        id="potato",
        name="Potato",
        category="Vegetables",
        scientific_name="Solanum tuberosum",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["late_blight", "greening_solanine", "dry_rot", "sprouting", "scab"],
        reference_shelf_life_days="30-90 days",
        description="Starchy stem tuber. Graded on chlorophyll greening, eye sprouting, and Fusarium dry rot.",
    ),
    "bellpepper": CropDefinition(
        id="bellpepper",
        name="Bell Pepper",
        category="Vegetables",
        scientific_name="Capsicum annuum",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["bacterial_soft_rot", "sunscald", "botrytis", "anthracnose"],
        reference_shelf_life_days="10-18 days",
        description="Crisp sweet pepper. Graded on pod turgidity, calyx greenness, and Erwinia soft rot.",
    ),
    "cucumber": CropDefinition(
        id="cucumber",
        name="Cucumber",
        category="Vegetables",
        scientific_name="Cucumis sativus",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["belly_rot", "chilling_injury", "yellowing", "bacterial_spot"],
        reference_shelf_life_days="7-14 days",
        description="Cucurbit vine crop. Graded on deep green color, rind firmness, and Rhizoctonia belly rot.",
    ),
    "carrot": CropDefinition(
        id="carrot",
        name="Carrot",
        category="Vegetables",
        scientific_name="Daucus carota subsp. sativus",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["black_rot", "soft_rot", "crown_rot", "cavity_spot", "root_splitting"],
        reference_shelf_life_days="20-45 days",
        description="Taproot vegetable. Graded on root straightness, vibrant carotene color, and crown rot.",
    ),

    # 12 NEW EXPANDED VEGETABLES
    "onion": CropDefinition(
        id="onion",
        name="Onion",
        category="Vegetables",
        scientific_name="Allium cepa",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["neck_rot_botrytis", "black_mold", "sprouting", "translucent_scale"],
        reference_shelf_life_days="30-90 days",
        description="Layered allium bulb. Graded on tunic papery dryness, neck tightness, and Aspergillus niger mold.",
    ),
    "cauliflower": CropDefinition(
        id="cauliflower",
        name="Cauliflower",
        category="Vegetables",
        scientific_name="Brassica oleracea var. botrytis",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["curd_browning", "alternaria_black_rot", "riciness", "leaf_yellowing"],
        reference_shelf_life_days="7-14 days",
        description="Brassica inflorescence. Graded on compact ivory curd density and Alternaria specks.",
    ),
    "cabbage": CropDefinition(
        id="cabbage",
        name="Cabbage",
        category="Vegetables",
        scientific_name="Brassica oleracea var. capitata",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["black_rot_xanthomonas", "soft_rot", "tipburn", "peppering"],
        reference_shelf_life_days="21-60 days",
        description="Dense leafy head brassica. Graded on wrapper leaf firmness and Xanthomonas black rot veins.",
    ),
    "brinjal": CropDefinition(
        id="brinjal",
        name="Brinjal (Eggplant)",
        category="Vegetables",
        scientific_name="Solanum melongena",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["phomopsis_blight", "calyx_rot", "fruit_borer_holes", "surface_dulling"],
        reference_shelf_life_days="7-12 days",
        description="Solanaceous glossy fruit. Graded on deep purple skin gloss, calyx freshness, and Phomopsis blight.",
    ),
    "okra": CropDefinition(
        id="okra",
        name="Okra (Lady's Finger)",
        category="Vegetables",
        scientific_name="Abelmoschus esculentus",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["pod_blackening", "fiber_toughening", "tip_snapping", "enation_mosaic"],
        reference_shelf_life_days="4-7 days",
        description="Mucilaginous seed pod. Graded on tip snap brittleness, absence of black bruising, and pod tenderness.",
    ),
    "green_chilli": CropDefinition(
        id="green_chilli",
        name="Green Chilli",
        category="Vegetables",
        scientific_name="Capsicum frutescens",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["anthracnose_spots", "calyx_detachment", "shriveling", "rot"],
        reference_shelf_life_days="10-18 days",
        description="Pungent capsicum pod. Graded on skin turgidity, calyx attachment, and Colletotrichum anthracnose.",
    ),
    "sweet_potato": CropDefinition(
        id="sweet_potato",
        name="Sweet Potato",
        category="Vegetables",
        scientific_name="Ipomoea batatas",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["black_rot", "soft_rot_rhizopus", "sprouting", "scurf"],
        reference_shelf_life_days="30-60 days",
        description="Tuberous convolvulaceae root. Graded on root cortex firmness, curing status, and Ceratocystis fimbriata.",
    ),
    "beetroot": CropDefinition(
        id="beetroot",
        name="Beetroot",
        category="Vegetables",
        scientific_name="Beta vulgaris",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["internal_black_spot", "scab", "leaf_spot", "root_rot"],
        reference_shelf_life_days="20-45 days",
        description="Taproot with betalain pigments. Graded on crown tightness, root firmness, and surface scab.",
    ),
    "radish": CropDefinition(
        id="radish",
        name="Radish",
        category="Vegetables",
        scientific_name="Raphanus sativus",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["pithiness_sponginess", "black_root", "cracking", "foliage_wilt"],
        reference_shelf_life_days="7-14 days",
        description="Brassicaceae root. Graded on crispness, absence of pithy cavitation, and clean root tip.",
    ),
    "pumpkin": CropDefinition(
        id="pumpkin",
        name="Pumpkin",
        category="Vegetables",
        scientific_name="Cucurbita moschata",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["fusarium_fruit_rot", "black_rot", "rind_softening", "stem_detachment"],
        reference_shelf_life_days="60-120 days",
        description="Winter squash cultivar. Graded on lignified rind hardness, corky dry peduncle, and lack of soft spots.",
    ),
    "zucchini": CropDefinition(
        id="zucchini",
        name="Zucchini",
        category="Vegetables",
        scientific_name="Cucurbita pepo",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["choanephora_wet_rot", "chilling_pitting", "skin_bruising", "scarring"],
        reference_shelf_life_days="7-12 days",
        description="Summer squash variety. Graded on glossy tender epicarp, firm blossom end, and no chilling injury pits.",
    ),
    "garlic": CropDefinition(
        id="garlic",
        name="Garlic",
        category="Vegetables",
        scientific_name="Allium sativum",
        inspection_status="SUPPORTED",
        inspection_type="freshness_rot",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["penicillium_blue_mold", "clove_sprouting", "waxy_breakdown", "dry_rot"],
        reference_shelf_life_days="60-180 days",
        description="Allium bulb of clustered cloves. Graded on intact protective sheath, firm cloves, and no blue mold.",
    ),

    # =========================================================================
    # 3. GRAINS, PULSES & CASH CROPS (10 total: 2 existing + 8 new + 1 cash crop)
    # =========================================================================
    # Existing Baseline Grains (SUPPORTED)
    "basmati_rice": CropDefinition(
        id="basmati_rice",
        name="Basmati Rice",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Oryza sativa",
        inspection_status="SUPPORTED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["broken_grain", "discolored_grain", "chalky_kernel", "insect_damage", "foreign_matter"],
        reference_shelf_life_days="180-365 days",
        description="Long aromatic grain. Graded on grain elongation ratio, chalkiness index, and broken grain fraction.",
    ),
    "wheat": CropDefinition(
        id="wheat",
        name="Wheat",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Triticum aestivum",
        inspection_status="SUPPORTED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["shriveled_grain", "black_point", "insect_bored", "foreign_seeds", "sprouted_grain"],
        reference_shelf_life_days="180-365 days",
        description="Major cereal grain. Graded on test weight, kernel vitreousness, black point fungus, and weevil boring.",
    ),

    # 8 NEW GRAINS & PULSES + 1 CASH CROP
    "maize": CropDefinition(
        id="maize",
        name="Maize",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Zea mays",
        inspection_status="SUPPORTED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["aflatoxin_mold", "ear_rot_fusarium", "weevil_damage", "cracked_kernels"],
        reference_shelf_life_days="180-365 days",
        description="Golden cereal corn. Graded on moisture level, Fusarium ear rot, and Aspergillus flavus fluorescence.",
    ),
    "soybean": CropDefinition(
        id="soybean",
        name="Soybean",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Glycine max",
        inspection_status="DATA_REQUIRED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["purple_seed_stain", "split_cotyledons", "moldy_seeds", "green_damage"],
        reference_shelf_life_days="120-270 days",
        description="Oilseed legume. Graded on oil content, Cercospora kikuchii stain, and seed coat crack percentage.",
    ),
    "chickpea": CropDefinition(
        id="chickpea",
        name="Chickpea",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Cicer arietinum",
        inspection_status="DATA_REQUIRED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["brucid_beetle_holes", "discolored_testa", "split_seeds", "fungal_stain"],
        reference_shelf_life_days="180-365 days",
        description="Desi and Kabuli pulse. Graded on 100-seed weight, Callosobruchus maculatus damage, and seed integrity.",
    ),
    "lentils": CropDefinition(
        id="lentils",
        name="Lentils",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Lens culinaris",
        inspection_status="DATA_REQUIRED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["wrinkled_seed_coat", "weevil_perforation", "foreign_matter", "split_decorticated"],
        reference_shelf_life_days="180-365 days",
        description="Lens-shaped edible legume. Graded on cotyledon color purity, broken seeds, and seed-coat blemishes.",
    ),
    "kidney_beans": CropDefinition(
        id="kidney_beans",
        name="Kidney Beans",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Phaseolus vulgaris",
        inspection_status="DATA_REQUIRED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["anthracnose_specks", "insect_hollows", "split_skins", "moisture_staining"],
        reference_shelf_life_days="180-365 days",
        description="Red kidney pulse (Rajma). Graded on deep red pigmentation, seed size uniformity, and bruchid boring.",
    ),
    "groundnut": CropDefinition(
        id="groundnut",
        name="Groundnut",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Arachis hypogaea",
        inspection_status="DATA_REQUIRED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["aflatoxin_mold", "shriveled_pods", "shell_cracks", "pod_rot"],
        reference_shelf_life_days="90-180 days",
        description="Subterranean legume pod. Graded on shelling percentage, kernel fullness, and Aspergillus aflatoxins.",
    ),
    "pearl_millet": CropDefinition(
        id="pearl_millet",
        name="Pearl Millet",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Pennisetum glaucum",
        inspection_status="DATA_REQUIRED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["ergot_sclerotia", "smut_spores", "grain_mildew", "foreign_seeds"],
        reference_shelf_life_days="180-365 days",
        description="Nutritious climate-resilient millet (Bajra). Graded on ergot alkaloid absence and grain cleanliness.",
    ),
    "sorghum": CropDefinition(
        id="sorghum",
        name="Sorghum",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Sorghum bicolor",
        inspection_status="DATA_REQUIRED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["grain_mold_curvularia", "head_smut", "weevil_damage", "chaff_content"],
        reference_shelf_life_days="180-365 days",
        description="Drought-tolerant cereal (Jowar). Graded on panicle grain mold, endosperm hardness, and tannin level.",
    ),
    "turmeric": CropDefinition(
        id="turmeric",
        name="Turmeric",
        category="Grains, Pulses & Cash Crops",
        scientific_name="Curcuma longa",
        inspection_status="DATA_REQUIRED",
        inspection_type="grain_defect",
        grading_taxonomy=["Good", "Mixed", "Bad"],
        defect_types=["rhizome_rot_pythium", "internal_softening", "weevil_boring", "mold"],
        reference_shelf_life_days="120-240 days",
        description="Golden aromatic cash rhizome. Graded on curcumin core pigmentation, finger hardness, and Pythium rot.",
    ),
}


def get_crop_by_name(name: str) -> Optional[CropDefinition]:
    """Resolve crop definition by name or alias, case-insensitively."""
    if not name:
        return None
    cleaned = name.strip().lower().replace(" ", "_").replace("-", "_")
    # Direct ID match
    if cleaned in CROPS_CATALOG:
        return CROPS_CATALOG[cleaned]
    # Name match
    for crop in CROPS_CATALOG.values():
        if crop.name.lower() == name.strip().lower():
            return crop
        # Handle variants like "Rice" -> "Basmati Rice", "Ladyfinger" -> "Okra", etc.
        if cleaned in crop.id or crop.id in cleaned:
            return crop
    return None


def get_all_crops() -> List[Dict]:
    """Returns serialized catalog for API consumers."""
    return [asdict(crop) for crop in CROPS_CATALOG.values()]


def get_crops_by_category() -> Dict[str, List[Dict]]:
    """Groups crops by category for frontend selectors."""
    categories: Dict[str, List[Dict]] = {
        "Fruits": [],
        "Vegetables": [],
        "Grains, Pulses & Cash Crops": [],
    }
    for crop in CROPS_CATALOG.values():
        cat = crop.category
        if cat not in categories:
            categories[cat] = []
        categories[cat].append(asdict(crop))
    return categories
