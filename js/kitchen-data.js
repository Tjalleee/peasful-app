// Facts for the label reader, the vegetable garden and the grain helper. One line each, easy to correct.
// E numbers: number|name in English|Dutch|German|a: from animals, m: can be from animals or plants.
export const ENUMBERS = `
120|cochineal, carmine|cochenille, karmijn|Cochenille, Karmin|a
304|ascorbyl palmitate|ascorbylpalmitaat|Ascorbylpalmitat|m
322|lecithin, sometimes from egg|lecithine, soms uit ei|Lecithin, manchmal aus Ei|m
422|glycerol|glycerol|Glycerin|m
431|polyoxyethylene stearate|polyoxyethyleenstearaat|Polyoxyethylenstearat|m
432|polysorbate 20|polysorbaat 20|Polysorbat 20|m
433|polysorbate 80|polysorbaat 80|Polysorbat 80|m
434|polysorbate 40|polysorbaat 40|Polysorbat 40|m
435|polysorbate 60|polysorbaat 60|Polysorbat 60|m
436|polysorbate 65|polysorbaat 65|Polysorbat 65|m
441|gelatine|gelatine|Gelatine|a
442|ammonium phosphatides|ammoniumfosfatiden|Ammoniumphosphatide|m
445|glycerol esters of wood rosin|glycerolesters van houthars|Glycerinester aus Wurzelharz|m
470|salts of fatty acids|zouten van vetzuren|Salze von Speisefettsäuren|m
471|mono- and diglycerides|mono- en diglyceriden|Mono- und Diglyceride|m
472|esters of mono- and diglycerides|esters van mono- en diglyceriden|Ester von Mono- und Diglyceriden|m
473|sucrose esters|sucrose-esters|Zuckerester|m
474|sucroglycerides|sucroglyceriden|Zuckerglyceride|m
475|polyglycerol esters|polyglycerolesters|Polyglycerinester|m
476|polyglycerol polyricinoleate|polyglycerolpolyricinoleaat|Polyglycerin-Polyricinoleat|m
477|propylene glycol esters|propyleenglycolesters|Propylenglycolester|m
479|heated soya oil with fatty acids|verhitte sojaolie met vetzuren|Erhitztes Sojaöl mit Fettsäuren|m
481|sodium stearoyl lactylate|natriumstearoyllactylaat|Natriumstearoyllactylat|m
482|calcium stearoyl lactylate|calciumstearoyllactylaat|Calciumstearoyllactylat|m
483|stearyl tartrate|stearyltartraat|Stearyltartrat|m
491|sorbitan monostearate|sorbitaanmonostearaat|Sorbitanmonostearat|m
492|sorbitan tristearate|sorbitaantristearaat|Sorbitantristearat|m
493|sorbitan monolaurate|sorbitaanmonolauraat|Sorbitanmonolaurat|m
494|sorbitan monooleate|sorbitaanmono-oleaat|Sorbitanmonooleat|m
495|sorbitan monopalmitate|sorbitaanmonopalmitaat|Sorbitanmonopalmitat|m
542|bone phosphate|beenderfosfaat|Knochenphosphat|a
570|fatty acids|vetzuren|Fettsäuren|m
572|magnesium stearate|magnesiumstearaat|Magnesiumstearat|m
627|disodium guanylate|dinatriumguanylaat|Dinatriumguanylat|m
631|disodium inosinate|dinatriuminosinaat|Dinatriuminosinat|m
635|disodium ribonucleotides|dinatriumribonucleotiden|Dinatriumribonucleotid|m
640|glycine|glycine|Glycin|m
901|beeswax|bijenwas|Bienenwachs|a
904|shellac|schellak|Schellack|a
910|cysteine, sometimes from feathers|cysteïne, soms uit veren|Cystein, manchmal aus Federn|m
913|lanolin, from wool|lanoline, uit wol|Lanolin, aus Wolle|a
920|cysteine, sometimes from feathers|cysteïne, soms uit veren|Cystein, manchmal aus Federn|m
921|cystine, sometimes from feathers|cystine, soms uit veren|Cystin, manchmal aus Federn|m
966|lactitol, from milk sugar|lactitol, uit melksuiker|Lactit, aus Milchzucker|a
1105|lysozyme, from egg|lysozym, uit ei|Lysozym, aus Ei|a
1518|glyceryl triacetate|glyceryltriacetaat|Glycerintriacetat|m
`;
// Words on packets that hide something animal: words as they are printed|what it is in English|Dutch|German|a or m
export const HIDDEN = `
whey,suero de leche,lactosuero,lactosérum,petit-lait,whey powder,wei,weipoeder,wei-eiwit,molke,molkenpulver,molkeneiweiß,süßmolkenpulver|from milk|uit melk|aus Milch|a
casein,caseína,caseinato,caséine,caséinate,protéines de lait,proteínas de la leche,proteína de leche,caseinate,caseïne,caseïnaat,natriumcaseïnaat,kasein,kaseinat,natriumkaseinat,milk protein,melkeiwit,milcheiweiß,milchprotein|milk protein|melkeiwit|Milcheiweiß|a
lactose,lactosa,laktose,melksuiker,milchzucker|milk sugar|melksuiker|Milchzucker|a
milk powder,leche en polvo,lait en poudre,poudre de lait,melkpoeder,mager melkpoeder,magere melkpoeder,volle melkpoeder,milchpulver,magermilchpulver,vollmilchpulver|milk|melk|Milch|a
butterfat,grasa láctea,grasa butírica,matière grasse laitière,beurre concentré,botervet,butterreinfett,butterfett,ghee,milk fat,melkvet,milchfett|fat from milk|melkvet|Milchfett|a
albumen,clara de huevo,yema de huevo,albúmina,blanc d'œuf,blanc d'oeuf,jaune d'œuf,jaune d'oeuf,albumine,egg white,eiwitpoeder,kippenei-eiwit,eiklar,eiweißpulver,hühnereiweiß,egg powder,eipoeder,volleipulver,egg yolk,eigeel,eidooier,eigelb,free-range eggs,scharreleieren|from egg|uit ei|aus Ei|a
honey,miel,honing,honig|made by bees|gemaakt door bijen|von Bienen gemacht|a
beeswax,cera de abeja,cera de abejas,cire d'abeille,bijenwas,bienenwachs|made by bees|gemaakt door bijen|von Bienen gemacht|a
royal jelly,jalea real,própolis,gelée royale,propolis,koninginnengelei,gelée royale|made by bees|gemaakt door bijen|von Bienen gemacht|a
gelatine,gelatina,gélatine,gelatin,runtergelatine,rundergelatine,varkensgelatine,rindergelatine,schweinegelatine,speisegelatine|from skin and bones|uit huid en botten|aus Haut und Knochen|a
collagen,colágeno,collagène,collageen,kollagen|from skin and bones|uit huid en botten|aus Haut und Knochen|a
carmine,carmín,cochinilla,carmin,cochineal,karmijn,cochenille,karmin|red colour from insects|rode kleur uit insecten|roter Farbstoff aus Insekten|a
shellac,goma laca,gomme-laque,gomme laque,schellak,schellack|resin made by insects|hars van insecten|Harz von Insekten|a
lanolin,lanolina,lanoline|grease from wool|vet uit wol|Fett aus Wolle|a
isinglass,cola de pescado,colle de poisson,vislijm,hausenblase|from fish|uit vis|aus Fisch|a
rennet,cuajo,présure,stremsel,dierlijk stremsel,tierisches lab,kälberlab|from the stomach of calves|uit de maag van kalveren|aus dem Kälbermagen|a
lard,manteca de cerdo,saindoux,graisse de porc,reuzel,varkensvet,schmalz,schweineschmalz,schweinefett|pork fat|varkensvet|Schweinefett|a
tallow,sebo,suif,grasa animal,graisse animale,graisse de bœuf,suet,rundvet,talg,rindertalg,rinderfett,animal fat,dierlijk vet,tierisches fett|animal fat|dierlijk vet|tierisches Fett|a
fish oil,aceite de pescado,huile de poisson,salsa de pescado,sauce de poisson,visolie,fischöl,fish sauce,vissaus,fischsauce,fish extract,visextract|from fish|uit vis|aus Fisch|a
bone broth,caldo de carne,caldo de pollo,bouillon de viande,bouillon de poule,extrait de viande,chicken fat,kippenvet,hühnerfett,chicken extract,kippenextract,hühnerfleischextrakt,beef extract,rundvleesextract,rindfleischextrakt|from meat|uit vlees|aus Fleisch|a
pepsin,pepsina,pepsine|from the stomach of pigs|uit de maag van varkens|aus dem Schweinemagen|a
vitamin d3,vitamina d3,vitamine d3,vitamine d3,cholecalciferol,colecalciferol|often from wool, sometimes from lichen|vaak uit wol, soms uit korstmos|oft aus Wolle, manchmal aus Flechten|m
natural flavouring,aroma natural,aromas naturales,arôme naturel,arômes naturels,natural flavoring,natuurlijk aroma,natuurlijke aroma's,natürliches aroma,natürliche aromen|can come from anything, ask the maker|kan overal vandaan komen, vraag de maker|kann von allem kommen, frag den Hersteller|m
stearic acid,ácido esteárico,acide stéarique,stearinezuur,stearinsäure|from plants or animals|uit planten of dieren|aus Pflanzen oder Tieren|m
mono- and diglycerides,mono y diglicéridos,mono- et diglycérides,mono et diglycérides,mono- en diglyceriden,mono- und diglyceride,mono- en diglyceriden van vetzuren|from plants or animals|uit planten of dieren|aus Pflanzen oder Tieren|m
glycerine,glicerina,glycérine,glycérol,glycerin,glycerol|from plants or animals|uit planten of dieren|aus Pflanzen oder Tieren|m
omega-3,omega 3|often from fish, sometimes from algae|vaak uit vis, soms uit algen|oft aus Fisch, manchmal aus Algen|m
l-cysteine,l-cisteína,cisteína,l-cystéine,cystéine,cysteine,cysteïne,l-cystein,cystein|sometimes from feathers|soms uit veren|manchmal aus Federn|m
`;
// Words on packets for what people leave out.
export const LABEL_WORDS = {
  gluten: 'trigo|cebada|centeno|avena|espelta|sémola|blé|froment|orge|seigle|avoine|épeautre|semoule|malta(?!o)|wheat|barley|rye|oats?|spelt|semolina|gluten|malt(?!o)|tarwe|tarwebloem|gerst|rogge|haver|gerstemout|griesmeel|weizen|weizenmehl|gerste|roggen|hafer|dinkel|grieß|gerstenmalz',
  nuts: 'nuez(?! moscada)|nueces|almendras?|avellanas?|anacardos?|pistachos?|cacahuetes?|frutos secos|noix(?! (?:de )?(?:muscade|coco))|amandes?|noisettes?|cajou|pistaches?|cacahu[eè]tes?|arachides?|fruits à coque|nuts?(?!meg)|almonds?|hazelnuts?|walnuts?|cashews?|pecans?|pistachios?|macadamias?|peanuts?|noten|amandel(?:en)?|hazelno(?:o)?t(?:en)?|walno(?:o)?t(?:en)?|pinda(?:\'s)?|nüsse|mandeln?|haselnüsse|haselnuss|walnüsse|walnuss|cashew|erdnüsse|erdnuss|pistazien',
  soy: 'soya?|soja|sojabonen|sojabohnen|sojalecithin|sojalecithine|soybeans?|tofu|edamame', sesame: 'sésamo|sésame|sesame|sesam|tahini|sesamzaad|sesamsamen', mustard: 'mostaza|moutarde|mustard|mosterd|mosterdzaad|senf|senfsamen', celery: 'apio|céleri|celery|celeriac|selderij|selderie|knolselderij|sellerie', lupin: 'altramu(?:z|ces)|lupin|lupine|lupinemeel|lupinenmehl|lupinen', sulphites: 'sulfitos?|dióxido de azufre|anhydride sulfureux|sulphites?|sulfites?|sulphur dioxide|sulfur dioxide|sulfiet(?:en)?|zwaveldioxide|sulfite|schwefeldioxid|e22[0-8]',
};
// Growing food: id|sow inside|sow outside|harvest|days until the first harvest|cm apart|cm deep|where: w windowsill, b balcony, g garden. Months for north-west Europe.
export const GARDEN = `
carrot||3-6|6-10|90|5|1|bg
beetroot||4-7|6-10|80|10|2|bg
radish||3-9|4-10|28|3|1|wbg
spinach||3-9|4-11|45|10|2|bg
lettuce|2-4|4-8|5-10|55|25|1|wbg
rocket||4-9|5-10|35|15|1|wbg
chard|3-4|4-7|6-11|60|30|2|bg
kale|3-5|4-6|9-3|100|45|1|g
white-cabbage|2-4|4-5|7-11|110|50|1|g
broccoli|3-4|4-6|7-10|90|45|1|g
cauliflower|2-4|4-5|7-10|100|50|1|g
brussels-sprouts|3-4|4-5|10-2|180|60|1|g
kohlrabi|2-4|4-7|5-10|60|25|1|bg
leek|2-4|3-5|9-3|150|15|1|g
onion||3-4|8-9|140|10|2|g
spring-onion||3-8|5-10|70|3|1|wbg
garlic||10-11|6-7|240|15|5|bg
peas||3-5|6-7|90|8|4|bg
mangetout||3-5|6-7|80|8|4|bg
broad-beans||2-4|6-7|110|20|5|g
green-beans|4-5|5-7|7-9|70|15|3|bg
courgette|4-5|5-6|7-10|65|90|2|g
cucumber|4-5|5-6|7-9|70|50|2|bg
pumpkin|4-5|5-6|9-10|110|120|2|g
sweetcorn|4-5|5-6|8-9|95|35|3|g
tomato|2-4||7-10|120|50|1|wbg
red-pepper|2-3||7-10|140|45|1|wb
chilli|2-3||7-10|140|40|1|wb
aubergine|2-3||8-10|150|50|1|b
potato||4-5|7-9|100|35|10|bg
fennel|4-5|5-7|8-10|95|25|1|g
celeriac|2-3||10-11|200|35|1|g
parsnip||3-5|10-3|180|12|2|g
swede||5-6|10-2|130|25|1|g
turnip||4-8|6-10|60|15|1|bg
pak-choi|4-5|6-8|6-10|45|20|1|bg
lamb-s-lettuce||7-9|9-3|70|8|1|bg
endive||6-7|8-10|85|30|1|g
purslane||5-8|6-9|45|10|1|bg
basil|3-5|6-6|6-9|60|20|1|wb
parsley|2-4|4-7|6-11|80|15|1|wbg
coriander||4-8|6-9|50|10|1|wbg
dill||4-7|6-9|55|15|1|wbg
chives|3-4|4-6|5-10|85|20|1|wbg
`;
// Cooking grains and pulses: id|cups of water for one cup dry|how many times heavier once cooked
export const WATER = `
rice|1.5|2.8
brown-rice|2|2.7
basmati-rice|1.5|2.8
sushi-rice|1.2|2.4
bulgur|2|2.8
couscous|1|2.4
quinoa|2|2.8
buckwheat|2|2.6
millet|2|2.8
spelt|3|2.3
pearl-barley|3|2.8
polenta|4|4.5
oats|2|4
red-lentils|2.5|2.5
brown-lentils|3|2.4
green-lentils|3|2.4
black-lentils|3|2.4
split-peas|3|2.4
mung-beans|3|2.4
chickpeas|4|2.4
white-beans|4|2.4
black-beans|4|2.4
kidney-beans|4|2.4
pinto-beans|4|2.4
butter-beans|4|2.4
black-eyed-beans|4|2.4
`;
