// What the app needs to know about each ingredient to calculate, sort and suggest. One line each:
// id|shop shelf, role, colour, freezer|taste|ways to cook|may hold|use instead|minutes|numbers|how to choose a fresh one
// Shelf: v fresh, c chilled, t tins, d dry, b bread, n nuts, s spices, o oil and sauces, k baking, r plant drinks. Role: b base, m filling, v vegetable, s sauce, t on top, k flavour, f fruit and sweet.
// Colour: g green, r red, o orange, y yellow, p purple, w white, n brown, k dark. Freezer: y yes, b boil briefly first, c once cooked, n better not.
// Taste: s salty, w sweet, a sour, b bitter, u deep and savoury, f creamy or rich, h hot, c crunchy, g fresh, e earthy, m smoky.
// Ways: r raw, b boil, s steam, f fry, o oven, g grill, p blend, q pickle. Holds: G gluten, N nuts, P peanut, S soy, E sesame, M mustard, C celery, L lupin, U sulphites.
// Minutes: a way and its usual time. Numbers in grams: p one piece, c one cup of 240 ml, s one person. Rough kitchen values.
export const FACTS = `
onion|vkwy|wu|fopgq||shallot,leek,red-onion|f10 o35|p130 c150|f
red-onion|vkpy|wc|rfogq||onion,shallot,spring-onion|f10 o30|p120 c150|f
spring-onion|vkgy|gh|rfgo||chives,leek,shallot|f2 g5|p15 c100|c
shallot|vkpy|wu|rfoq||onion,red-onion|f8 o30|p30 c150|f
garlic|vkwy|uh|rfop||shallot,wild-garlic,chives|f1 o40|p5|f
leek|vvgy|wg|bfosp||onion,spring-onion|f10 b12 o25|p200 c90 s150|a
carrot|vvob|wc|rbsfogpq||parsnip,sweet-potato,pumpkin|b10 s12 f10 o30|p80 c130 s150|a
parsnip|vvwb|we|bsfop||carrot,celeriac,swede|b12 o35 f12|p120 c130 s150|j
beetroot|vvpc|we|rbsopq||carrot,red-cabbage,radish|b40 o60 s40|p120 c135 s150|a
celeriac|vvwb|eg|rbofp||parsnip,turnip,jerusalem-artichoke|b15 o45|p700 c155 s150|b
celery|vvgb|gcs|rbfp|C|fennel,cucumber|f8 b15|p40 c100 s80|g
turnip|vvwb|be|rbofq||swede,radish,kohlrabi|b15 o35|p120 c130 s150|b
swede|vvyb|we|bofp||turnip,parsnip,pumpkin|b20 o40|p500 c140 s150|b
radish|vtrn|hcg|rfoq||daikon,turnip,kohlrabi|f5 o20|p10 c115 s60|a
daikon|vvwn|hgc|rbfq||radish,turnip,kohlrabi|b20 f8|p400 c115 s100|b
potato|vbyc|e|bsfogp||sweet-potato,celeriac,cassava|b20 s25 f15 o45|p150 c150 s250|a
sweet-potato|vboc|we|bsfogp||pumpkin,carrot,potato|b15 s18 f12 o35|p250 c135 s220|a
jerusalem-artichoke|vvnc|we|rbofp||potato,parsnip,artichoke|b15 o35|p60 c150 s150|a
cassava|vbwc|e|bf||potato,plantain,yam|b30|p400 c205 s200|a
yam|vbwc|e|bof||potato,sweet-potato,cassava|b20 o45|p500 c150 s220|a
tomato|vvry|awu|rfogp||chopped-tomatoes,red-pepper,sun-dried-tomato|f8 o30 g6|p100 c180 s120|e
red-pepper|vvry|wg|rfogpq||tomato,carrot,courgette|f8 o30 g12|p160 c150 s120|a
chilli|vkry|h|rfgq||sambal,sriracha,harissa|f1|p10|a
aubergine|vvpc|be|fog||courgette,mushroom|f12 o35 g12|p300 c80 s200|b
courgette|vvgc|g|rfogs||aubergine,cucumber,pumpkin|f6 o20 g8|p200 c125 s180|j
cucumber|vtgn|gc|rq||courgette,radish,celery||p350 c120 s100|a
pumpkin|vvoc|we|bsofp||sweet-potato,carrot|b15 s15 o35 f12|p1000 c120 s200|b
sweetcorn|vvyy|wc|bgfo||peas,carrot|b5 g12 f5|p220 c165 s100|i
broccoli|vvgb|gb|rbsfog||cauliflower,romanesco,green-beans|b4 s5 f7 o20|p350 c90 s180|h
cauliflower|vvwb|we|rbsfogpq||broccoli,romanesco,white-cabbage|b6 s8 f10 o30|p700 c105 s200|h
romanesco|vvgb|wg|rbsfo||cauliflower,broccoli|b6 s7 o25|p600 c105 s180|h
white-cabbage|vvwb|wc|rbfoq||pointed-cabbage,savoy-cabbage,chinese-cabbage|b10 f8 o35|p1000 c90 s150|b
red-cabbage|vvpc|wc|rbfoq||white-cabbage,beetroot|b45 f12|p900 c90 s150|b
pointed-cabbage|vvgb|wg|rbsfog||white-cabbage,savoy-cabbage|b6 f6 o25 g10|p700 c80 s150|h
savoy-cabbage|vvgb|eg|bsfo||kale,pointed-cabbage,white-cabbage|b8 f8|p900 c80 s150|h
chinese-cabbage|vvgn|gc|rfsbq||pak-choi,pointed-cabbage|f4 s5|p700 c75 s150|h
brussels-sprouts|vvgb|be|rbsfo||savoy-cabbage,broccoli,kale|b8 s9 f10 o22|p15 c90 s180|h
kale|vvgb|be|rbsfo||savoy-cabbage,chard,spinach|b10 f6 o12|c65 s120|c
spinach|vvgb|eg|rfbsp||chard,kale,nettle|f2 b1 s3|c30 s150|c
chard|vvgb|eb|bfs||spinach,kale,pak-choi|f5 b4|c35 s150|c
pak-choi|vvgn|g|fsbg||chinese-cabbage,chard,spinach|f4 s5 g5|p150 c70 s150|c
lettuce|vvgn|gc|rg||rocket,endive,lamb-s-lettuce|g2|p300 c50 s60|c
rocket|vtgn|hb|rp||lettuce,purslane,lamb-s-lettuce||c20 s30|c
chicory|vvwn|bc|rfog||endive,rocket,fennel|f10 o25 g6|p130 c90 s130|h
fennel|vvwb|wgc|rfobg||celery,leek,kohlrabi|f12 o30 b12|p250 c90 s150|c
asparagus|vvgb|g|rbsfog||green-beans,broccoli,mangetout|b5 s6 f6 o14 g6|p20 c135 s200|g
artichoke|vvgc|be|bso||jerusalem-artichoke,fennel|b35 s40|p300 s300|h
green-beans|vvgb|gc|bsf||mangetout,broad-beans,asparagus|b10 s12 f12|c110 s150|g
peas|vvgb|wg|rbsfp||edamame,broad-beans,mangetout|b3 s4 f3|c145 s100|i
mangetout|vvgb|wc|rfsb||peas,green-beans|f3 b2 s3|c65 s100|g
broad-beans|vmgb|e|bsp||peas,butter-beans,edamame|b5|c150 s120|a
okra|vvgb|g|fbog||green-beans,courgette|f10 b10 o18|p12 c100 s120|j
bean-sprouts|vtwn|gc|fb||mangetout,daikon,chinese-cabbage|f2 b1|c105 s80|i
rhubarb|vfry|a|bo||gooseberry,cranberry,apple|b8 o20|p60 c120 s120|g
kohlrabi|vvgb|gc|rbofq||turnip,radish,broccoli|b10 o30|p250 c135 s150|j
plantain|vbyc|we|bfog||cassava,potato,banana|b15 f8 o30|p180 c150 s180|i
nettle|vvgb|eg|bfs||spinach,kale|b3 f4|c90 s80|c
purslane|vtgn|ag|rf||lamb-s-lettuce,rocket,lettuce|f2|c45 s50|c
lamb-s-lettuce|vtgn|g|r||lettuce,rocket,purslane||c40 s40|c
endive|vvgn|bc|rfb||chicory,lettuce,kale|f4 b4|p400 c50 s80|c
salsify|vvwc|we|bof||parsnip,artichoke,jerusalem-artichoke|b20 o35|p90 c130 s150|a
mushroom|vvnc|ue|rfogp||oyster-mushroom,shiitake,aubergine|f8 o20 g8|p18 c70 s120|a
oyster-mushroom|vmwc|u|fog||mushroom,king-oyster-mushroom,shiitake|f8 o18 g6|c85 s120|a
shiitake|vvnc|um|fbog||mushroom,oyster-mushroom,porcini|f7 b10 g6|p15 c70 s90|a
king-oyster-mushroom|vmwc|u|fog||oyster-mushroom,firm-tofu,aubergine|f8 o22 g8|p100 s130|a
porcini|vvnc|ue|fo||shiitake,mushroom,chanterelle|f8|p60 c70 s90|a
chanterelle|vvyc|ug|f||oyster-mushroom,porcini,mushroom|f7|c55 s90|a
enoki|vvwn|g|fb||bean-sprouts,oyster-mushroom|f2 b1|c65 s60|a
nori|dtkn|su|r||wakame,samphire||p3|
wakame|dkgn|su|rb||nori,kombu|b2|c10|
kombu|dkkn|us|b||wakame,shiitake|b20|p10|
samphire|vtgb|sc|rbs||capers,asparagus,nori|b1 s2|c80 s40|i
apple|vfrc|wac|rbofpg||pear,quince|b8 o30 f5|p160 c110 s150|a
pear|vfgc|w|rbog||apple,quince|b10 o25|p170 c140 s150|d
banana|vfyy|wf|rfogp||plantain,date,apple-sauce|f3 o15 g5|p120 c150 s110|i
orange|vfoy|wa|rp||grapefruit,lemon||p150 c180 s150|b
lemon|vkyy|a|rogp||lime,vinegar,sumac|g3|p80 c215|b
lime|vkgy|a|rgp||lemon,rice-vinegar,tamarind|g2|p60 c215|b
grapefruit|vfry|ab|rgo||orange,lemon|g4|p300 c230 s150|b
strawberry|vfry|wa|rop||raspberry,cherry|o20|p15 c150 s125|k
raspberry|vfry|aw|rpo||strawberry,blackberry,redcurrant|o15|c125 s100|k
blueberry|vfpy|w|rpo||blackberry,raspberry,cherry|o20|c150 s100|k
blackberry|vfpy|aw|rpo||raspberry,blueberry,elderberry|o18|c145 s100|k
redcurrant|vfry|a|rbp||raspberry,cranberry,gooseberry|b5|c110 s80|k
gooseberry|vfgy|a|rbo||rhubarb,redcurrant,grape|b8 o20|c150 s100|a
elderberry|vfky|ab|b||blackberry,blueberry|b15|c145 s60|i
cherry|vfry|wa|rbo||plum,raspberry,grape|b8 o25|p8 c140 s120|i
plum|vfpy|wa|rbogp||cherry,apricot,peach|b8 o20 g5|p70 c165 s130|d
peach|vfoy|w|rogpb||apricot,mango,plum|o20 g5 b5|p150 c155 s150|d
apricot|vfoy|wa|rogpb|U|peach,plum,mango|o18 g4 b6|p40 c155 s120|d
grape|vfgy|w|rof||cherry,raisin,blueberry|o18 f3|p5 c150 s125|a
fig|vfpy|w|rog|U|date,plum|o15 g4|p50 c150 s100|d
date|nfny|wf|rpb||fig,raisin,date-syrup||p8 c150 s30|
raisin|nfny|w|rb|U|sultana,date,cranberry||c150 s25|
cranberry|vfry|ab|bo||redcurrant,cherry,pomegranate|b8 o20|c100 s50|a
mango|vfoy|wa|rgpf||peach,pineapple,papaya|g4|p350 c165 s150|d
pineapple|vfyy|wa|rgofp||mango,orange|g6 o20 f5|p1000 c165 s150|e
papaya|vfoy|w|rp||mango,melon||p500 c145 s150|d
kiwi|vfgy|aw|rp||gooseberry,grape,passion-fruit||p70 c180 s100|d
pomegranate|vtry|awc|r||redcurrant,cranberry,grape||p280 c175 s50|b
avocado|vtgy|f|rgp||hummus,edamame,olive|g3|p150 c150 s75|d
watermelon|vfry|w|rgpq||melon,cucumber|g4|p5000 c150 s250|b
melon|vfoy|w|rpg||watermelon,papaya,mango|g3|p1000 c155 s200|e
coconut|vtwy|wf|rop||coconut-milk,almond||p400 c80 s25|b
jackfruit|tmwy|g|bfo||oyster-mushroom,artichoke,soy-chunks|b15 f10 o25|c165 s120|
quince|vfyc|ab|bo||pear,apple|b40 o60|p250 s150|e
persimmon|vfoy|w|rop||mango,apricot,peach|o18|p170 s150|i
passion-fruit|vfyy|aw|rp||kiwi,lime,pineapple||p25 c235 s40|b
olive|ttgn|sf|rof||capers,sun-dried-tomato,gherkin||p4 c135 s25|
sultana|nfyy|w|rb|U|raisin,date,apricot||c150 s25|
chickpeas|dmyy|e|bofp||white-beans,butter-beans,green-lentils|b75 o30 f8|c200 s70|
red-lentils|dmoy|e|bp||split-peas,mung-beans,brown-lentils|b15|c190 s70|
brown-lentils|dmny|e|bp||green-lentils,black-lentils,kidney-beans|b25|c190 s70|
green-lentils|dmgy|e|b||black-lentils,brown-lentils|b28|c190 s70|
black-lentils|dmky|eu|b||green-lentils,brown-lentils,black-beans|b25|c190 s70|
white-beans|dmwy|f|bpo||butter-beans,chickpeas|b75|c200 s70|
black-beans|dmky|eu|bpf||kidney-beans,pinto-beans,black-lentils|b75|c185 s70|
kidney-beans|dmry|e|bp||pinto-beans,black-beans|b75|c185 s70|
pinto-beans|dmny|ef|bpf||kidney-beans,black-beans|b75|c190 s70|
butter-beans|dmwy|f|bpo||white-beans,broad-beans,chickpeas|b75|c180 s70|
mung-beans|dmgy|e|bp||red-lentils,split-peas,green-lentils|b35|c205 s70|
black-eyed-beans|dmwy|e|bp||white-beans,pinto-beans|b50|c165 s70|
split-peas|dmgy|we|bp||red-lentils,mung-beans|b50|c195 s70|
edamame|cmgy|gu|bsp|S|peas,broad-beans,chickpeas|b5 s6|c155 s100|
lupin-beans|tmyn|sb|r|L|butter-beans,olive||c165 s60|
firm-tofu|cmwy|f|rfogbp|S|tempeh,seitan,chickpeas|f10 o30 g10|c250 s120|
silken-tofu|cmwn|f|rpbs|S|soy-yoghurt,cashew,white-beans|b3 s8|c250 s100|
smoked-tofu|cmny|mu|rfog|S|firm-tofu,tempeh,seitan|f6 o20 g8|s100|
tempeh|cmny|ue|fogs|S|firm-tofu,seitan,black-beans|f8 o22 g8 s12|c165 s100|
seitan|cmny|u|fogb|GS|tempeh,king-oyster-mushroom,soy-chunks|f7 g7 o20|s100|
soy-mince|dmny|u|bf|S|brown-lentils,walnut,mushroom|b8 f8|c80 s35|
soy-chunks|dmny|u|bfo|S|seitan,jackfruit,tempeh|b12 f8|c50 s35|
falafel|cmgy|ec|fo|GE|chickpeas,tempeh|f6 o20|p20 s100|
hummus|csyn|fe|r|E|tahini,white-beans,avocado||c245 s50|
rice|dbwy|w|bs||brown-rice,quinoa,couscous|b14|c190 s75|
brown-rice|dbny|e|b||rice,pearl-barley,spelt|b32|c190 s75|
basmati-rice|dbwy|g|b||rice,bulgur,quinoa|b11|c185 s75|
sushi-rice|dbwn|w|b||risotto-rice,rice|b15|c200 s75|
risotto-rice|dbwn|f|b||pearl-barley,sushi-rice|b18|c200 s80|
oats|dbny|w|rbop|G|millet,buckwheat,quinoa|b5 o25|c90 s50|
pearl-barley|dbny|e|b|G|spelt,risotto-rice,brown-rice|b30|c200 s75|
bulgur|dbny|e|b|G|couscous,quinoa,millet|b12|c140 s70|
couscous|dbyy|w|s|G|bulgur,millet,quinoa|s5|c175 s70|
quinoa|dbyy|eg|b||millet,bulgur,brown-rice|b15|c170 s70|
buckwheat|dbny|eb|bo||quinoa,millet,brown-rice|b15|c170 s70|
millet|dbyy|w|b||quinoa,couscous,rice|b18|c200 s70|
spelt|dbny|e|b|G|pearl-barley,brown-rice,bulgur|b35|c175 s75|
polenta|dbyy|w|bfog||gnocchi,millet,potato|b10 f8 g8|c155 s60|
spaghetti|dbyn|w|b|G|penne,rice-noodles,courgette|b10|s90|
penne|dbyn|w|bo|G|spaghetti,gnocchi|b11|c100 s90|
gnocchi|cbwy|wf|bfo|GU|penne,potato|b3 f8 o20|c150 s180|
udon|dbwy|w|bf|G|spaghetti,rice-noodles,soba|b9|s90|
soba|dbnn|e|b|G|udon,rice-noodles,spaghetti|b5|s80|
rice-noodles|dbwn|w|bf||soba,spaghetti,udon|b4|s75|
bread|bbny|w|rogf|G|flatbread,rye-bread,tortilla|o8 g3|p35 s70|
flatbread|bbwy|w|rogf|G|tortilla,bread|o5 g2 f3|p80 s80|
tortilla|bbyy|w|ofg|G|flatbread,rice-paper,lettuce|f1 o8|p45 s90|
rice-paper|dbwn|g|rf||nori,lettuce,tortilla|f6|p10 s30|
puff-pastry|cbyy|fc|o|G|flatbread,tortilla|o22|p45 s70|
rye-bread|bbky|ea|ro|G|bread,flatbread|o6|p45 s90|
flour|kbwy|w|ofb|G|spelt,chickpea-flour,cornstarch||c125|
cornstarch|kswy|w|b||flour,agar||c120|
chickpea-flour|kmyy|eb|fob||flour,red-lentils|f5 o30|c95 s50|
yeast|kkny|e|o||baking-powder||p7|
baking-powder|kkwn|s|o||yeast||p16|
popcorn|dtyn|c|f||almond,rice-paper|f4|c200 s30|
walnut|ntny|bfc|rof|N|pecan,hazelnut,sunflower-seeds|o8 f4|p4 c100 s25|
almond|ntny|wfc|rofp|N|hazelnut,cashew,sunflower-seeds|o9 f5|p1 c140 s25|
cashew|ntwy|wf|rofp|N|almond,sunflower-seeds,white-beans|o9 f4|p2 c130 s25|
hazelnut|ntny|wfc|rofp|N|almond,walnut,pumpkin-seeds|o10 f5|p1 c135 s25|
peanut|ntny|fc|ofb|P|cashew,sunflower-seeds,sesame|o12 f5|p1 c145 s25|
pistachio|ntgy|wfc|rof|N|almond,pumpkin-seeds,cashew|o7 f3|p1 c125 s25|
pecan|ntny|wfc|rof|N|walnut,hazelnut|o8 f4|p2 c100 s25|
pine-nuts|ntwy|fw|rof|N|sunflower-seeds,almond,cashew|f3 o6|c135 s15|
chestnut|vmny|w|bop|N|sweet-potato,hazelnut,white-beans|b25 o25|p10 c145 s80|b
sesame|ntwy|fc|rof|E|sunflower-seeds,poppy-seeds,linseed|f3|c145 s10|
sunflower-seeds|ntny|fc|rofp||pumpkin-seeds,pine-nuts|f4 o8|c140 s20|
pumpkin-seeds|ntgy|fc|rof||sunflower-seeds,pistachio|f4 o8|c130 s20|
linseed|ntny|e|rop||chia-seeds,hemp-seeds||c165 s10|
chia-seeds|ntky|e|r||linseed,agar||c170 s15|
hemp-seeds|ntgy|f|r||sesame,sunflower-seeds,pine-nuts||c160 s20|
poppy-seeds|ntky|e|ro||sesame,chia-seeds||c140 s8|
basil|vkgy|gw|rp||oregano,mint,parsley||c20|c
parsley|vkgy|g|rfp||coriander,chives,celery|f1|c60|c
coriander|vkgy|ga|rp||parsley,mint,basil||c16|c
mint|vkgy|g|rp||basil,coriander||c25|c
dill|vkgy|g|rq||fennel,tarragon,chives||c10|c
chives|vkgy|gh|r||spring-onion,parsley||c48|c
thyme|vkgy|e|fob||oregano,rosemary,marjoram||c40|c
rosemary|vkgy|be|fog||thyme,sage||c28|c
sage|vkgy|be|fo||rosemary,thyme|f1|c30|c
oregano|vkgy|eb|rfo||marjoram,thyme,basil||c20|c
bay-leaf|skgy|be|b||thyme,rosemary||p1|
tarragon|vkgy|gw|r||dill,fennel-seed,basil||c20|c
lemongrass|vkgy|ga|bp||lemon,lime,ginger|b15|p15|a
curry-leaves|vkgy|gb|f||bay-leaf,lime,curry-powder|f1|c10|c
wild-garlic|vkgy|gh|rfp||garlic,chives,spinach|f1|c35|c
marjoram|vkgy|gw|rfo||oregano,thyme||c20|c
edible-flowers|vtyn|g|r||chives,radish||c15|c
black-pepper|skkn|h|||chilli,sichuan-pepper,mustard-seed||c100|
cumin|skny|e|f||coriander-seed,caraway,garam-masala|f1|c95|
coriander-seed|skny|ga|f||cumin,caraway|f1|c80|
turmeric|skyn|eb|f||curry-powder,saffron|f1|c135|
paprika|skry|w|f||smoked-paprika,tomato-paste||c110|
smoked-paprika|skry|mw|f||paprika,liquid-smoke||c110|
cinnamon|skny|w|bo||allspice,nutmeg,cardamom||c125|
nutmeg|skny|w|||allspice,cinnamon||p5 c110|
clove|skny|hw|b||allspice,cinnamon||c100|
cardamom|skgy|gw|bf||cinnamon,nutmeg,ginger||c95|
star-anise|skny|w|b||fennel-seed,clove||p1|
fennel-seed|skgy|w|f||star-anise,caraway,dill|f1|c95|
mustard-seed|skyy|h|fq|M|mustard,horseradish|f1|c180|
fenugreek|skny|b|f||curry-powder,mustard-seed|f1|c175|
garam-masala|skny|e|f||curry-powder,cumin,cinnamon||c105|
curry-powder|skyn|eh|f|MC|garam-masala,turmeric,cumin||c100|
saffron|skrn|b|b||turmeric,paprika|||
sumac|skrn|a|r||lemon,vinegar||c110|
za-atar|skgn|ea|ro|E|thyme,sumac,sesame||c80|
sichuan-pepper|skrn|h|f||black-pepper,chilli|f1|c60|
black-salt|skwn|su|||yeast-flakes,miso||c250|
vanilla|kknn|w|b||almond,maple-syrup,cinnamon||p3|
caraway|skny|eb|fob||cumin,fennel-seed,dill||c105|
allspice|skny|w|b||clove,cinnamon,nutmeg||c95|
ginger|vkyy|h|rfbp||lemongrass,cardamom,horseradish|f1 b10|p30 c95|a
horseradish|vkwy|h|r|U|wasabi,mustard,radish||p100 c240|a
wasabi|okgn|h|r|MS|horseradish,mustard||c240|
olive-oil|osgn|fb|fo||sunflower-oil,avocado,coconut-oil||c215|
sesame-oil|osnn|fu||E|tahini,peanut-butter,sunflower-oil||c220|
soy-sauce|osky|su||GS|tamari,miso,black-salt||c255|
tamari|osky|su||S|soy-sauce,miso||c255|
miso|csny|su|bo|SG|soy-sauce,tamari,yeast-flakes||c275|
tahini|osnn|fb|r|E|cashew,peanut-butter,hummus||c240 s30|
peanut-butter|osnn|fw|r|P|tahini,cashew,almond||c255 s30|
yeast-flakes|kkyn|u|||miso,black-salt,sun-dried-tomato||c60 s10|
tomato-paste|tkry|uw|fb||sun-dried-tomato,chopped-tomatoes|f2|c260|
chopped-tomatoes|tsry|aw|bo||tomato,tomato-paste|b20|c240 s200|
sun-dried-tomato|tkry|uws|rf|U|tomato-paste,olive|f2|p5 c55 s25|
coconut-milk|tswy|fw|b||oat-cream,cashew,soy-yoghurt|b10|c240 s100|
vinegar|osyn|a|q|U|lemon,rice-vinegar,balsamic-vinegar||c240|
balsamic-vinegar|oskn|aw||U|vinegar,date-syrup||c255|
rice-vinegar|oswn|a|q||vinegar,lime||c240|
mustard|okyn|ha||M|horseradish,mustard-seed,wasabi||c250|
capers|ttgn|sa|rf||olive,gherkin,samphire|f2|c140 s10|
sauerkraut|tvyy|as|rbf||kimchi,white-cabbage,gherkin|b20 f8|c140 s80|
kimchi|cvrn|ahs|rfb|S|sauerkraut,chilli,radish|f4|c150 s60|
gherkin|ttgn|as|r|M|capers,cucumber,olive||p30 c145 s30|
harissa|okry|hm|||sambal,sriracha,smoked-paprika||c250|
sambal|okry|hs|||sriracha,chilli,harissa||c250|
sriracha|okrn|hw|||sambal,chilli,harissa||c255|
pesto|osgy|fg|r|N|basil,wild-garlic,sun-dried-tomato||c230 s30|
hoisin-sauce|oskn|ws||GSE|soy-sauce,date-syrup,miso||c290|
tamarind|okny|a|b||lime,vinegar,rhubarb||c270|
liquid-smoke|oknn|m|||smoked-paprika,smoked-tofu|||
vegetable-stock|okny|su|b|C|miso,soy-sauce,yeast-flakes||c240 s250|
vegan-mayonnaise|oswn|fa||MS|soy-yoghurt,hummus,avocado||c230 s20|
soy-yoghurt|cswn|af|r|S|silken-tofu,oat-cream,coconut-milk||c245 s125|
oat-cream|rswn|f|b|G|coconut-milk,cashew,silken-tofu||c240 s50|
oat-drink|rswn|w|b|G|soy-drink,coconut-milk||c240 s200|
soy-drink|rswn|e|b|S|oat-drink,almond||c240 s200|
sunflower-oil|osyn|f|fo||olive-oil,coconut-oil||c220|
coconut-oil|oswn|fw|fo||sunflower-oil,olive-oil||c215|
salsa|osry|ah|r||tomato,chopped-tomatoes,sriracha||c260 s50|
dark-chocolate|kfny|bf|ro|S|cocoa,date||c170 s25|
cocoa|kkny|b|b||dark-chocolate||c85 s10|
maple-syrup|ofnn|w|||agave-syrup,date-syrup,brown-sugar||c320|
agave-syrup|ofyn|w|||maple-syrup,date-syrup,apple-sauce||c335|
date-syrup|ofkn|w|||maple-syrup,date,agave-syrup||c335|
brown-sugar|kfny|w|bo||date-syrup,maple-syrup||c200|
marzipan|kfyy|wf|ro|N|almond,date||c225 s25|
apple-sauce|tfyy|wa|ro||apple,banana,pear||c245 s100|
jam|ofrn|w|ro||apple-sauce,date-syrup,raspberry||c320 s25|
agar|kkwn|g|b||cornstarch,chia-seeds|b2||
`;
