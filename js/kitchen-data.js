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
