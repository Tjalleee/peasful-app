// What to know in the shop and at home. One line per ingredient: id|where to keep it|French|Spanish|Danish|Italian|months.
// Months are rough, for north-west Europe, from the field or from winter storage. "10-3" runs from October to March.
export const KEEP = `
f|In the fridge, in a cloth or an open bag.|In de koelkast, in een doek of een open zak.|Im Kühlschrank, in einem Tuch oder einer offenen Tüte.
w|In the fridge, wrapped in a damp cloth.|In de koelkast, in een vochtige doek.|Im Kühlschrank, in ein feuchtes Tuch gewickelt.
q|In the fridge, and eat it soon.|In de koelkast, en eet het snel op.|Im Kühlschrank, und bald aufessen.
b|In the fridge, in a paper bag. Plastic makes them wet.|In de koelkast, in een papieren zak. In plastic worden ze nat.|Im Kühlschrank, in einer Papiertüte. In Plastik werden sie feucht.
c|Cool, dark and airy. Not in the fridge.|Koel, donker en luchtig. Niet in de koelkast.|Kühl, dunkel und luftig. Nicht im Kühlschrank.
r|On the counter. The fridge takes the taste away.|Op het aanrecht. In de koelkast gaat de smaak weg.|Auf der Arbeitsfläche. Im Kühlschrank geht der Geschmack verloren.
p|On the counter until it is ripe, then in the fridge.|Op het aanrecht tot het rijp is, daarna in de koelkast.|Auf der Arbeitsfläche, bis es reif ist, dann im Kühlschrank.
x|Cool and dry while it is whole. Once cut, in the fridge.|Koel en droog zolang het heel is. Na het snijden in de koelkast.|Kühl und trocken, solange es ganz ist. Angeschnitten in den Kühlschrank.
j|In a closed jar, dry and dark.|In een gesloten pot, droog en donker.|In einem geschlossenen Glas, trocken und dunkel.
n|In a closed jar, cool and dark. It also freezes well.|In een gesloten pot, koel en donker. Invriezen kan ook goed.|In einem geschlossenen Glas, kühl und dunkel. Einfrieren geht auch gut.
o|In the cupboard. Once open, in the fridge.|In de kast. Na openen in de koelkast.|Im Schrank. Nach dem Öffnen in den Kühlschrank.
k|In the fridge. The packet says how long.|In de koelkast. Op het pak staat hoe lang.|Im Kühlschrank. Auf der Packung steht, wie lange.
h|Upright in a glass of water, like flowers.|Rechtop in een glas water, net als bloemen.|Aufrecht in einem Glas Wasser, wie Blumen.
l|In a cloth or a bread bin. Freeze what you won't eat soon.|In een doek of broodtrommel. Vries in wat je niet snel eet.|In einem Tuch oder Brotkasten. Frier ein, was du nicht bald isst.
e|Closed, dark and not next to the stove.|Dicht, donker en niet naast het fornuis.|Geschlossen, dunkel und nicht neben dem Herd.
`;
export const SHELF = `
onion|c|oignon|cebolla|løg|cipolla|7-4
red-onion|c|oignon rouge|cebolla morada|rødløg|cipolla rossa|7-3
spring-onion|w|oignon nouveau|cebolleta|forårsløg|cipollotto|4-10
shallot|c|échalote|chalota|skalotteløg|scalogno|7-3
garlic|c|ail|ajo|hvidløg|aglio|6-2
leek|f|poireau|puerro|porre|porro|8-4
carrot|f|carotte|zanahoria|gulerod|carota|6-3
parsnip|f|panais|chirivía|pastinak|pastinaca|10-3
beetroot|f|betterave|remolacha|rødbede|barbabietola|7-3
celeriac|f|céleri-rave|apionabo|knoldselleri|sedano rapa|9-4
celery|w|céleri branche|apio|bladselleri|sedano|6-11
turnip|f|navet|nabo|majroe|rapa|5-11
swede|f|rutabaga|colinabo|kålroe|navone|10-3
radish|w|radis|rábano|radise|ravanello|4-10
daikon|f|radis daikon|rábano daikon|kinaradise|daikon|6-11
potato|c|pomme de terre|patata|kartoffel|patata|6-4
sweet-potato|c|patate douce|boniato|sød kartoffel|patata dolce|9-3
jerusalem-artichoke|f|topinambour|tupinambo|jordskok|topinambur|10-3
cassava|c|manioc|yuca|kassava|manioca|
yam|c|igname|ñame|yams|igname|
tomato|r|tomate|tomate|tomat|pomodoro|6-10
red-pepper|f|poivron rouge|pimiento rojo|rød peberfrugt|peperone rosso|7-10
chilli|f|piment|guindilla|chili|peperoncino|7-10
aubergine|f|aubergine|berenjena|aubergine|melanzana|7-10
courgette|f|courgette|calabacín|squash|zucchina|6-10
cucumber|f|concombre|pepino|agurk|cetriolo|5-10
pumpkin|x|potiron|calabaza|græskar|zucca|9-2
sweetcorn|q|maïs doux|maíz dulce|majs|mais dolce|8-9
broccoli|f|brocoli|brócoli|broccoli|broccolo|6-11
cauliflower|f|chou-fleur|coliflor|blomkål|cavolfiore|5-11
romanesco|f|chou romanesco|romanesco|romanesco|broccolo romanesco|8-11
white-cabbage|f|chou blanc|repollo|hvidkål|cavolo cappuccio bianco|7-3
red-cabbage|f|chou rouge|lombarda|rødkål|cavolo rosso|8-3
pointed-cabbage|f|chou pointu|repollo picudo|spidskål|cavolo a punta|5-11
savoy-cabbage|f|chou de Savoie|col de Milán|savoykål|verza|9-3
chinese-cabbage|f|chou chinois|col china|kinakål|cavolo cinese|7-12
brussels-sprouts|f|choux de Bruxelles|coles de Bruselas|rosenkål|cavoletti di Bruxelles|10-3
kale|w|chou frisé|col rizada|grønkål|cavolo riccio|10-3
spinach|w|épinards|espinacas|spinat|spinaci|4-11
chard|w|blettes|acelgas|bladbede|bietole|5-11
pak-choi|w|pak choï|pak choi|pak choi|pak choi|5-10
lettuce|w|laitue|lechuga|salat|lattuga|4-10
rocket|w|roquette|rúcula|rucola|rucola|4-10
chicory|f|endive|endibia|julesalat|cicoria belga|10-4
fennel|f|fenouil|hinojo|fennikel|finocchio|6-11
asparagus|w|asperges|espárragos|asparges|asparagi|4-6
artichoke|w|artichaut|alcachofa|artiskok|carciofo|6-10
green-beans|f|haricots verts|judías verdes|grønne bønner|fagiolini|6-9
peas|q|petits pois|guisantes|ærter|piselli|6-8
mangetout|q|pois mange-tout|tirabeques|sukkerærter|taccole|6-8
broad-beans|f|fèves|habas|hestebønner|fave|6-8
okra|f|gombo|okra|okra|gombo|
bean-sprouts|q|germes de haricot mungo|brotes de soja|bønnespirer|germogli di soia|
rhubarb|w|rhubarbe|ruibarbo|rabarber|rabarbaro|4-6
kohlrabi|f|chou-rave|colirrábano|glaskål|cavolo rapa|5-10
plantain|r|banane plantain|plátano macho|madbanan|platano da cottura|
nettle|q|ortie|ortiga|brændenælde|ortica|3-6
purslane|w|pourpier|verdolaga|portulak|portulaca|6-9
lamb-s-lettuce|w|mâche|canónigos|vårsalat|valeriana|10-4
endive|w|chicorée scarole|escarola|endivie|indivia|6-11
salsify|f|salsifis|salsifí|skorzonerrod|scorzonera|10-3
mushroom|b|champignon de Paris|champiñón|champignon|champignon|1-12
oyster-mushroom|b|pleurote|seta de ostra|østershat|pleurotus|1-12
shiitake|b|shiitaké|shiitake|shiitake|shiitake|1-12
king-oyster-mushroom|b|pleurote du panicaut|seta de cardo|kejserhat|cardoncello|1-12
porcini|b|cèpe|boletus|karljohansvamp|porcino|8-11
chanterelle|b|girolle|rebozuelo|kantarel|gallinaccio|7-10
enoki|b|énoki|enoki|enoki|enoki|
nori|j|nori|nori|nori|nori|
wakame|j|wakamé|wakame|wakame|wakame|
kombu|j|kombu|kombu|kombu|kombu|
samphire|q|salicorne|salicornia|salturt|salicornia|6-8
apple|f|pomme|manzana|æble|mela|8-4
pear|p|poire|pera|pære|pera|8-2
banana|r|banane|plátano|banan|banana|
orange|f|orange|naranja|appelsin|arancia|
lemon|f|citron|limón|citron|limone|
lime|f|citron vert|lima|lime|lime|
grapefruit|f|pamplemousse|pomelo|grapefrugt|pompelmo|
strawberry|q|fraise|fresa|jordbær|fragola|5-8
raspberry|q|framboise|frambuesa|hindbær|lampone|6-9
blueberry|q|myrtille|arándano|blåbær|mirtillo|7-9
blackberry|q|mûre|mora|brombær|mora|7-9
redcurrant|q|groseille|grosella roja|ribs|ribes rosso|6-8
gooseberry|q|groseille à maquereau|grosella espinosa|stikkelsbær|uva spina|6-8
elderberry|q|baie de sureau|baya de saúco|hyldebær|bacca di sambuco|8-10
cherry|q|cerise|cereza|kirsebær|ciliegia|6-8
plum|p|prune|ciruela|blomme|prugna|7-10
peach|p|pêche|melocotón|fersken|pesca|
apricot|p|abricot|albaricoque|abrikos|albicocca|
grape|f|raisin|uva|vindrue|uva|9-10
fig|q|figue|higo|figen|fico|
date|j|datte|dátil|daddel|dattero|
raisin|j|raisin sec|pasa|rosin|uvetta|
cranberry|f|canneberge|arándano rojo|tranebær|mirtillo rosso americano|10-12
mango|p|mangue|mango|mango|mango|
pineapple|x|ananas|piña|ananas|ananas|
papaya|p|papaye|papaya|papaja|papaya|
kiwi|p|kiwi|kiwi|kiwi|kiwi|
pomegranate|x|grenade|granada|granatæble|melagrana|
avocado|p|avocat|aguacate|avocado|avocado|
watermelon|x|pastèque|sandía|vandmelon|anguria|
melon|x|melon|melón|melon|melone|
coconut|x|noix de coco|coco|kokosnød|noce di cocco|
jackfruit|o|jacquier|yaca|jackfrugt|giaca|
quince|c|coing|membrillo|kvæde|mela cotogna|9-11
persimmon|p|kaki|caqui|kaki|cachi|
passion-fruit|r|fruit de la passion|maracuyá|passionsfrugt|frutto della passione|
olive|o|olive|aceituna|oliven|oliva|
sultana|j|raisin de Smyrne|pasa sultana|sultana|uva sultanina|
chickpeas|j|pois chiches|garbanzos|kikærter|ceci|
red-lentils|j|lentilles corail|lentejas rojas|røde linser|lenticchie rosse|
brown-lentils|j|lentilles brunes|lentejas pardinas|brune linser|lenticchie marroni|
green-lentils|j|lentilles vertes|lentejas verdes|grønne linser|lenticchie verdi|
black-lentils|j|lentilles noires|lentejas negras|sorte linser|lenticchie nere|
white-beans|j|haricots blancs|alubias blancas|hvide bønner|fagioli bianchi|
black-beans|j|haricots noirs|frijoles negros|sorte bønner|fagioli neri|
kidney-beans|j|haricots rouges|alubias rojas|kidneybønner|fagioli rossi|
pinto-beans|j|haricots pinto|alubias pintas|pintobønner|fagioli pinto|
butter-beans|j|haricots de Lima|garrofón|smørbønner|fagioli di Lima|
mung-beans|j|haricots mungo|judías mungo|mungbønner|fagioli mungo|
black-eyed-beans|j|haricots à œil noir|alubias carillas|sortøjede bønner|fagioli dall'occhio|
split-peas|j|pois cassés|guisantes partidos|flækærter|piselli spezzati|
edamame|k|edamame|edamame|edamame|edamame|
lupin-beans|o|lupins|altramuces|lupinbønner|lupini|
firm-tofu|k|tofu ferme|tofu firme|fast tofu|tofu compatto|
silken-tofu|k|tofu soyeux|tofu sedoso|silketofu|tofu vellutato|
smoked-tofu|k|tofu fumé|tofu ahumado|røget tofu|tofu affumicato|
tempeh|k|tempeh|tempeh|tempeh|tempeh|
seitan|k|seitan|seitán|seitan|seitan|
soy-mince|j|protéines de soja hachées|soja texturizada fina|sojafars|granulare di soia|
soy-chunks|j|gros morceaux de soja|soja texturizada gruesa|sojastykker|bocconcini di soia|
falafel|k|falafel|falafel|falafel|falafel|
hummus|k|houmous|hummus|hummus|hummus|
rice|j|riz|arroz|ris|riso|
brown-rice|j|riz complet|arroz integral|brune ris|riso integrale|
basmati-rice|j|riz basmati|arroz basmati|basmatiris|riso basmati|
sushi-rice|j|riz à sushi|arroz para sushi|sushiris|riso per sushi|
risotto-rice|j|riz à risotto|arroz para risotto|risottoris|riso per risotti|
oats|j|flocons d'avoine|copos de avena|havregryn|fiocchi d'avena|
pearl-barley|j|orge perlé|cebada perlada|perlebyg|orzo perlato|
bulgur|j|boulgour|bulgur|bulgur|bulgur|
couscous|j|couscous|cuscús|couscous|couscous|
quinoa|j|quinoa|quinoa|quinoa|quinoa|
buckwheat|j|sarrasin|trigo sarraceno|boghvede|grano saraceno|
millet|j|millet|mijo|hirse|miglio|
spelt|j|épeautre|espelta|spelt|farro spelta|
polenta|j|polenta|polenta|polenta|polenta|
spaghetti|j|spaghettis|espaguetis|spaghetti|spaghetti|
penne|j|penne|macarrones|penne|penne|
gnocchi|k|gnocchis|ñoquis|gnocchi|gnocchi|
udon|j|udon|udon|udonnudler|udon|
soba|j|soba|soba|sobanudler|soba|
rice-noodles|j|nouilles de riz|fideos de arroz|risnudler|spaghetti di riso|
bread|l|pain|pan|brød|pane|
flatbread|l|pain plat|pan plano|fladbrød|pane piatto|
tortilla|l|tortilla de blé|tortilla de trigo|tortilla|tortilla|
rice-paper|j|galette de riz|papel de arroz|rispapir|carta di riso|
puff-pastry|k|pâte feuilletée|hojaldre|butterdej|pasta sfoglia|
rye-bread|l|pain de seigle|pan de centeno|rugbrød|pane di segale|
flour|j|farine|harina|mel|farina|
cornstarch|j|fécule de maïs|maicena|majsstivelse|amido di mais|
chickpea-flour|j|farine de pois chiches|harina de garbanzos|kikærtemel|farina di ceci|
yeast|j|levure de boulanger|levadura de panadería|gær|lievito di birra|
baking-powder|j|levure chimique|levadura química|bagepulver|lievito per dolci|
popcorn|j|maïs à pop-corn|maíz para palomitas|popcornmajs|mais per popcorn|
walnut|n|noix|nuez|valnød|noce|9-11
almond|n|amande|almendra|mandel|mandorla|
cashew|n|noix de cajou|anacardo|cashewnød|anacardo|
hazelnut|n|noisette|avellana|hasselnød|nocciola|9-11
peanut|n|cacahuète|cacahuete|jordnød|arachide|
pistachio|n|pistache|pistacho|pistacienød|pistacchio|
pecan|n|noix de pécan|nuez pecana|pekannød|noce pecan|
pine-nuts|n|pignons de pin|piñones|pinjekerner|pinoli|
chestnut|f|châtaigne|castaña|kastanje|castagna|10-12
sesame|n|sésame|sésamo|sesamfrø|sesamo|
sunflower-seeds|n|graines de tournesol|pipas de girasol|solsikkekerner|semi di girasole|
pumpkin-seeds|n|graines de courge|semillas de calabaza|græskarkerner|semi di zucca|
linseed|n|graines de lin|semillas de lino|hørfrø|semi di lino|
chia-seeds|n|graines de chia|semillas de chía|chiafrø|semi di chia|
hemp-seeds|n|graines de chanvre|semillas de cáñamo|hampefrø|semi di canapa|
poppy-seeds|n|graines de pavot|semillas de amapola|birkes|semi di papavero|
basil|r|basilic|albahaca|basilikum|basilico|6-9
parsley|h|persil|perejil|persille|prezzemolo|4-11
coriander|h|coriandre|cilantro|koriander|coriandolo|5-10
mint|h|menthe|hierbabuena|mynte|menta|4-10
dill|h|aneth|eneldo|dild|aneto|5-9
chives|w|ciboulette|cebollino|purløg|erba cipollina|4-10
thyme|w|thym|tomillo|timian|timo|4-10
rosemary|w|romarin|romero|rosmarin|rosmarino|1-12
sage|w|sauge|salvia|salvie|salvia|4-11
oregano|w|origan|orégano|oregano|origano|5-9
bay-leaf|j|feuille de laurier|hoja de laurel|laurbærblad|foglia di alloro|
tarragon|w|estragon|estragón|estragon|dragoncello|5-9
lemongrass|w|citronnelle|hierba limón|citrongræs|citronella|
curry-leaves|w|feuilles de curry|hojas de curry|karryblade|foglie di curry|
wild-garlic|w|ail des ours|ajo de oso|ramsløg|aglio orsino|3-5
marjoram|w|marjolaine|mejorana|merian|maggiorana|5-9
edible-flowers|q|fleurs comestibles|flores comestibles|spiselige blomster|fiori commestibili|4-9
black-pepper|j|poivre noir|pimienta negra|sort peber|pepe nero|
cumin|j|cumin|comino|spidskommen|cumino|
coriander-seed|j|graines de coriandre|semillas de cilantro|korianderfrø|semi di coriandolo|
turmeric|j|curcuma|cúrcuma|gurkemeje|curcuma|
paprika|j|paprika doux|pimentón dulce|paprika|paprika dolce|
smoked-paprika|j|paprika fumé|pimentón ahumado|røget paprika|paprika affumicata|
cinnamon|j|cannelle|canela|kanel|cannella|
nutmeg|j|noix de muscade|nuez moscada|muskatnød|noce moscata|
clove|j|clou de girofle|clavo|kryddernellike|chiodo di garofano|
cardamom|j|cardamome|cardamomo|kardemomme|cardamomo|
star-anise|j|anis étoilé|anís estrellado|stjerneanis|anice stellato|
fennel-seed|j|graines de fenouil|semillas de hinojo|fennikelfrø|semi di finocchio|
mustard-seed|j|graines de moutarde|semillas de mostaza|sennepsfrø|semi di senape|
fenugreek|j|fenugrec|fenogreco|bukkehorn|fieno greco|
garam-masala|j|garam masala|garam masala|garam masala|garam masala|
curry-powder|j|curry en poudre|curry en polvo|karry|curry in polvere|
saffron|j|safran|azafrán|safran|zafferano|
sumac|j|sumac|zumaque|sumak|sommacco|
za-atar|j|zaatar|zaatar|zaatar|zaatar|
sichuan-pepper|j|poivre du Sichuan|pimienta de Sichuan|sichuanpeber|pepe di Sichuan|
black-salt|j|sel noir kala namak|sal negra kala namak|sort salt kala namak|sale nero kala namak|
vanilla|j|vanille|vainilla|vanilje|vaniglia|
caraway|j|carvi|alcaravea|kommen|cumino dei prati|
allspice|j|piment de la Jamaïque|pimienta de Jamaica|allehånde|pimento|
ginger|f|gingembre|jengibre|ingefær|zenzero|
horseradish|w|raifort|rábano picante|peberrod|rafano|9-3
wasabi|k|wasabi|wasabi|wasabi|wasabi|
olive-oil|e|huile d'olive|aceite de oliva|olivenolie|olio d'oliva|
sesame-oil|e|huile de sésame|aceite de sésamo|sesamolie|olio di sesamo|
soy-sauce|o|sauce soja|salsa de soja|sojasauce|salsa di soia|
tamari|o|tamari|tamari|tamari|tamari|
miso|k|miso|miso|miso|miso|
tahini|e|purée de sésame|tahini|tahin|tahina|
peanut-butter|e|beurre de cacahuète|crema de cacahuete|peanutbutter|burro di arachidi|
yeast-flakes|j|levure maltée|levadura nutricional|gærflager|lievito alimentare in scaglie|
tomato-paste|o|concentré de tomate|concentrado de tomate|tomatkoncentrat|concentrato di pomodoro|
chopped-tomatoes|o|tomates concassées|tomate troceado|hakkede tomater|pomodori a pezzetti|
sun-dried-tomato|o|tomate séchée|tomate seco|soltørret tomat|pomodoro secco|
coconut-milk|o|lait de coco|leche de coco|kokosmælk|latte di cocco|
vinegar|e|vinaigre|vinagre|eddike|aceto|
balsamic-vinegar|e|vinaigre balsamique|vinagre balsámico|balsamicoeddike|aceto balsamico|
rice-vinegar|e|vinaigre de riz|vinagre de arroz|riseddike|aceto di riso|
mustard|o|moutarde|mostaza|sennep|senape|
capers|o|câpres|alcaparras|kapers|capperi|
sauerkraut|o|choucroute|chucrut|surkål|crauti|
kimchi|k|kimchi|kimchi|kimchi|kimchi|
gherkin|o|cornichon|pepinillo|syltet agurk|cetriolino|
harissa|o|harissa|harissa|harissa|harissa|
sambal|o|sambal|sambal|sambal|sambal|
sriracha|o|sriracha|sriracha|sriracha|sriracha|
pesto|o|pesto|pesto|pesto|pesto|
hoisin-sauce|o|sauce hoisin|salsa hoisin|hoisinsauce|salsa hoisin|
tamarind|o|tamarin|tamarindo|tamarind|tamarindo|
liquid-smoke|e|fumée liquide|humo líquido|flydende røg|fumo liquido|
vegetable-stock|o|bouillon de légumes|caldo de verduras|grøntsagsbouillon|brodo vegetale|
vegan-mayonnaise|o|mayonnaise végane|mayonesa vegana|vegansk mayonnaise|maionese vegana|
soy-yoghurt|k|yaourt au soja|yogur de soja|sojayoghurt|yogurt di soia|
oat-cream|o|crème d'avoine|nata de avena|havrefløde|panna di avena|
oat-drink|o|boisson à l'avoine|bebida de avena|havredrik|bevanda di avena|
soy-drink|o|boisson au soja|bebida de soja|sojadrik|bevanda di soia|
sunflower-oil|e|huile de tournesol|aceite de girasol|solsikkeolie|olio di semi di girasole|
coconut-oil|e|huile de coco|aceite de coco|kokosolie|olio di cocco|
salsa|o|salsa|salsa mexicana|salsa|salsa messicana|
dark-chocolate|j|chocolat noir|chocolate negro|mørk chokolade|cioccolato fondente|
cocoa|j|cacao|cacao|kakao|cacao|
maple-syrup|o|sirop d'érable|sirope de arce|ahornsirup|sciroppo d'acero|
agave-syrup|e|sirop d'agave|sirope de agave|agavesirup|sciroppo d'agave|
date-syrup|e|sirop de dattes|sirope de dátil|daddelsirup|sciroppo di datteri|
brown-sugar|j|cassonade|azúcar moreno|brun farin|zucchero di canna|
marzipan|j|pâte d'amande|mazapán|marcipan|marzapane|
apple-sauce|o|compote de pommes|compota de manzana|æblemos|composta di mele|
jam|o|confiture|mermelada|marmelade|marmellata|
agar|j|agar-agar|agar-agar|agar-agar|agar-agar|
`;
