// How to make the dishes from around the world at home, for two people. Written for Peasful and not test-cooked.
// id|minutes in all|kind|what you need|steps. Kinds: s soup and stew, c curry, n pasta and noodles, r rice and grains, o oven, b bread and pancakes, l salad, d dips and vegetables, k small bites and wraps, m main dishes, w sweet.
// Amounts: g, ml, t teaspoon, T tablespoon, tin, h handful, b bunch, s slice, l leaves, or a number of pieces. Garlic counts in cloves.
// A step is a letter from VERBS, the numbers of the ingredients, and the minutes (or millilitres of water).
export const COOK = `
al-fergese-with-tofu|55|o|red-pepper 3,tomato 4,onion 1,garlic 2,firm-tofu 200g,olive-oil 2T|G1:12 h34 c2 f34:8 a21 m:12 q5 a5 O:15 T
am-pasus-tolma|80|o|white-cabbage 1,chickpeas 1tin,brown-lentils 80g,bulgur 60g,onion 1,tomato-paste 2T,lemon 1|B1:8 B3:20 D2 h5 f5:8 x23456 W1 w:400 m:35 v7
at-erdapfelgulasch|45|s|potato 600g,onion 2,paprika 2T,caraway 1t,garlic 2,tomato-paste 1T,vinegar 1T|h25 c1 f2:10 i3456 a1 w:500 m:25 a7 T
az-k-t-with-greens|50|b|flour 200g,spinach 300g,coriander 1h,dill 1h,spring-onion 4,olive-oil 2T|k1:8 r:20 h2345 H2:10 x2345 R F2345 b:6 J6
be-witloof-met-stoofpeer|40|d|chicory 4,pear 2,cinnamon 1t,olive-oil 2T,walnut 1h|c12 w:250 a23 m:20 b1:8 a4 v2 z5
bg-lyutenitsa|60|d|red-pepper 4,tomato 4,aubergine 1,garlic 2,olive-oil 3T,vinegar 1T|G13:20 c2 u123 f4:1 a123 m:25 a56 T E
ch-rosti|50|m|potato 600g,sunflower-oil 3T,black-pepper 1t|B1:12 C:20 g1 x13 b1:20 T
cy-louvi|30|m|black-eyed-beans 1tin,chard 300g,lemon 1,olive-oil 3T,garlic 1|c2 B2:5 D1 h5 a15 J34 T
cz-kuba|60|o|pearl-barley 160g,mushroom 300g,onion 1,garlic 3,marjoram 1T,olive-oil 2T|B1:30 h34 s2 f3:8 b2:8 i45 x12 O:20 T
de-kartoffelpuffer|35|m|potato 500g,onion 1,flour 3T,sunflower-oil 4T,apple-sauce 150g|g12 H12:5 x123 P:4 v5
de-linseneintopf|45|s|brown-lentils 160g,potato 300g,carrot 2,onion 1,celery 1,bay-leaf 1,vinegar 2T,mustard 1T|c235 h4 f45:8 a1236 w:900 m:30 a78 T
de-grune-so-e-with-potatoes|35|m|potato 600g,soy-yoghurt 250g,parsley 1h,chives 1h,dill 1h,mustard 1T,lemon 0.5|B1:20 h345 x234567 T v2
de-schupfnudeln-mit-kraut|60|m|potato 500g,flour 150g,sauerkraut 300g,onion 1,caraway 1t,sunflower-oil 2T|B1:20 q1 k12:3 Z B1:3 h4 f4:8 b1:8 a35 m:5 T
dk-br-ndende-k-rlighed|40|m|potato 600g,onion 2,smoked-tofu 200g,oat-drink 100ml,beetroot 1,parsley 1h|B1:20 s2 c3 b3:6 f2:15 q14 z2356 T
dk-gr-n-langkal|35|m|kale 300g,oat-cream 200ml,potato 400g,nutmeg 0.25t,brown-sugar 1t|B3:20 B1:8 h1 a24 m:8 b3:8 a5 T
dk-r-dgr-d|70|w|redcurrant 200g,raspberry 200g,brown-sugar 4T,cornstarch 2T,oat-cream 100ml|w:200 a12 m:8 a3 n4 m:2 C:60 v5
ee-mulgipuder|60|m|potato 500g,pearl-barley 80g,onion 2,sunflower-oil 2T,black-pepper 1t|c1 a12 w:900 m:40 s3 b3:12 q12 z35 T
es-gazpacho|65|s|tomato 600g,cucumber 0.5,red-pepper 1,garlic 1,bread 1s,olive-oil 3T,vinegar 1T|c1235 u1234567 T C:60 E
es-pan-con-tomate|10|k|bread 4s,tomato 2,garlic 1,olive-oil 2T|t1:4 g2 z324 T
es-patatas-bravas|60|d|potato 600g,chopped-tomatoes 1tin,smoked-paprika 1T,garlic 2,chilli 0.5,olive-oil 3T,vinegar 1T|c1 o1:35 h45 f45:2 i3 a2 m:15 a7 T v1
es-escalivada|60|d|aubergine 1,red-pepper 2,onion 1,olive-oil 3T,garlic 1|o123:45 p12 s123 h5 J45 T E
es-espinacas-con-garbanzos|25|m|spinach 400g,chickpeas 1tin,garlic 3,cumin 1t,smoked-paprika 1t,chopped-tomatoes 200g,bread 2s|h3 D2 f3:2 i45 a62 m:8 a1 m:4 T v7
es-ajo-blanco|65|s|almond 120g,bread 60g,garlic 1,olive-oil 3T,vinegar 1T,grape 1h|K2:5 w:400 u12345 T C:60 z6
es-pisto|45|m|courgette 1,red-pepper 1,onion 1,tomato 4,garlic 2,olive-oil 3T|c124 h35 f35:8 a2 f2:8 a14 m:20 T
es-papas-arrugadas|40|d|potato 600g,red-pepper 1,garlic 2,cumin 1t,olive-oil 3T,vinegar 1T,chilli 0.5|B1:20 r:3 u234567 T v1
es-calcots-amb-romesco|35|d|spring-onion 12,red-pepper 1,almond 50g,tomato 1,garlic 1,olive-oil 3T,vinegar 1T|o24:20 t3:4 b1:8 p2 u234567 T v1
fi-karjalanpiirakka|75|k|risotto-rice 120g,oat-drink 500ml,flour 150g|a12 m1:35 k3:5 r:10 R F1 O:15 T
fr-ratatouille|55|m|aubergine 1,courgette 1,red-pepper 1,onion 1,garlic 2,tomato 4,thyme 1t,olive-oil 4T|c1236 h45 f45:8 b13:8 a267 m:25 T
fr-socca|35|b|chickpea-flour 150g,olive-oil 3T,black-pepper 1t,rosemary 1t|x124 w:300 N r:15 Q:4 z3
fr-soupe-au-pistou|40|s|white-beans 1tin,courgette 1,green-beans 150g,carrot 1,potato 200g,basil 1b,garlic 2,olive-oil 3T|c2345 D1 a345 w:900 m:15 a12 m:8 u678 T v6
fr-lentilles-vinaigrette|35|l|green-lentils 160g,shallot 1,mustard 1T,vinegar 1T,olive-oil 3T,parsley 1h,carrot 1|c7 B17:22 h26 x2345 J2345 z6 T
fr-tapenade|10|d|olive 150g,capers 1T,garlic 1,olive-oil 3T,lemon 0.5,bread 4s|u12345 t6:4 v6
fr-champignons-a-la-grecque|45|d|mushroom 300g,lemon 1,coriander-seed 1T,olive-oil 3T,tomato-paste 1T,thyme 1t|c1 t3:2 a4135 w:100 a26 m:10 T C:30 E
gb-beans-on-toast|20|k|white-beans 1tin,chopped-tomatoes 200g,onion 1,smoked-paprika 1t,brown-sugar 1t,bread 4s|h3 D1 f3:6 i4 a125 m:8 T t6:3 v6
gb-vegetable-crumble|60|o|carrot 2,leek 1,parsnip 1,white-beans 1tin,oat-cream 200ml,flour 80g,oats 50g,sunflower-oil 3T,mustard 1T|c123 D4 f2:6 a13 w:100 m:12 a459 T x678 Y1 z67 O:30
ge-pkhali|30|k|spinach 400g,walnut 80g,garlic 1,coriander 1h,vinegar 1T,pomegranate 0.5|B1:2 H1:5 h1 u2345 x12 T Z z6 C:20
ge-lobio|35|s|kidney-beans 2tin,onion 1,garlic 2,walnut 50g,coriander 1h,coriander-seed 1t,vinegar 1T|h23 D1 f23:8 i6 a1 w:200 m:15 h45 q1 a457 T
gr-fasolada|40|s|white-beans 2tin,carrot 2,celery 2,onion 1,chopped-tomatoes 200g,olive-oil 4T,oregano 1t|c23 h4 D1 f234:10 a157 w:600 m:20 a6 T
gr-gigantes-plaki|60|o|butter-beans 2tin,onion 1,garlic 2,chopped-tomatoes 1tin,dill 1h,olive-oil 4T,cinnamon 0.25t|h23 D1 f23:8 a47 m:10 a156 O:35 T
gr-dolmadakia|70|k|rice 120g,savoy-cabbage 8l,onion 1,dill 1h,mint 1h,lemon 1,olive-oil 4T|B2:4 h345 f3:6 a1 x1345 W2 w:350 J67 m:35 E
gr-briam|80|o|potato 400g,courgette 1,aubergine 1,tomato 4,onion 1,garlic 2,olive-oil 5T,oregano 1t|s123 c4 s56 Y12345678 O:65 T
gr-fava|50|d|split-peas 200g,onion 1,turmeric 0.5t,red-onion 0.5,capers 1T,olive-oil 4T,lemon 0.5|h2 f2:6 a13 w:700 m:40 u1 J67 z45 T
gr-spanakorizo|35|m|rice 150g,spinach 400g,spring-onion 4,dill 1h,lemon 1,olive-oil 3T|s3 f3:4 a2 m:3 a1 w:350 l1:18 h4 a456 T
gr-horta|20|d|chicory 2,chard 300g,olive-oil 4T,lemon 1|c12 B12:8 J34 T
gr-gemista|90|o|tomato 4,red-pepper 2,rice 150g,onion 1,mint 1h,parsley 1h,olive-oil 5T,pine-nuts 2T|V12 h456 f4:6 a38 x3456 F3 w:200 J7 O:70
gr-skordalia|30|d|potato 400g,garlic 3,olive-oil 5T,lemon 1,bread 4s|B1:20 q1 g2 x1234 N T v5
hr-blitva|30|d|chard 400g,potato 400g,garlic 3,olive-oil 4T|c12 B2:12 B1:4 s3 f3:2 a12 q2 J4 T
hu-lecso|40|m|red-pepper 3,tomato 4,onion 2,paprika 1T,sunflower-oil 2T,bread 4s|s13 c2 f3:10 i4 a12 m:20 T v6
ie-colcannon|35|m|potato 600g,kale 200g,spring-onion 4,oat-drink 100ml,sunflower-oil 2T|B1:20 B2:6 s3 f3:3 q14 x123 T
it-pasta-e-ceci|35|n|penne 120g,chickpeas 1tin,garlic 2,rosemary 1t,tomato-paste 2T,olive-oil 3T,chilli 0.25|h347 D2 f347:2 i5 a2 w:700 m:10 q2 a1 m:11 J6 T
it-panzanella|20|l|bread 200g,tomato 500g,red-onion 0.5,cucumber 0.5,basil 1h,olive-oil 4T,vinegar 1T|c124 s3 t1:5 x1234 J67 r:10 z5 T
it-caponata|50|m|aubergine 2,celery 2,onion 1,tomato 3,capers 1T,olive 1h,vinegar 2T,brown-sugar 1T,olive-oil 5T|c124 h3 b1:10 f23:8 a456 m:10 a178 m:8 T E
it-farinata|55|b|chickpea-flour 150g,olive-oil 4T,black-pepper 1t,rosemary 1t|x1 w:450 N r:30 a24 X O:25 z3
it-aglio-e-olio|15|n|spaghetti 180g,garlic 4,olive-oil 5T,chilli 0.5,parsley 1h|B1:9 s24 h5 f24:2 a1 z5 T
it-pizza-marinara|100|b|flour 300g,yeast 1t,chopped-tomatoes 200g,garlic 2,oregano 1t,olive-oil 2T|k12:10 r:60 R s4 z3456 I:10
it-ribollita|55|s|white-beans 1tin,kale 200g,carrot 1,celery 1,onion 1,chopped-tomatoes 200g,bread 150g,olive-oil 4T|c1 c234 h5 D1 f345:10 a612 w:700 m:25 a7 m:5 J8 T
it-pasta-alla-norma|40|n|penne 180g,aubergine 1,chopped-tomatoes 1tin,garlic 2,basil 1h,olive-oil 4T|c2 h4 b2:12 f4:1 a3 m:12 B1:11 a12 z5 T
it-peperonata|45|d|red-pepper 4,onion 1,tomato 3,garlic 2,olive-oil 3T,vinegar 1T|s12 c3 h4 f24:8 a1 f1:10 a3 m:18 a6 T
it-fave-e-cicoria|45|m|broad-beans 400g,endive 1,garlic 2,olive-oil 5T,potato 200g|c5 B51:18 u51 B2:6 s3 f3:1 a2 J4 T v1
it-focaccia|125|b|flour 300g,yeast 1t,olive-oil 5T,rosemary 1T|k12:10 r:75 X r:20 J3 z4 I:20
it-panelle|50|k|chickpea-flour 150g,parsley 1h,bread 2,lemon 1,sunflower-oil 150ml|x1 w:450 N n1 m:10 h2 a2 X C:30 s1 d1:5 v34
it-pasta-e-fagioli|40|n|penne 120g,white-beans 1tin,carrot 1,celery 1,onion 1,tomato-paste 1T,rosemary 1t,olive-oil 3T|c34 h5 D2 f345:10 a267 w:800 m:10 q2 a1 m:11 J8 T
lt-bulviniai-blynai|45|m|potato 500g,onion 1,cornstarch 2T,mushroom 250g,oat-cream 100ml,sunflower-oil 4T|g12 H12:5 x123 P:4 s4 b4:8 a5 m:3 T v4
lv-pelekie-zirni|35|m|chickpeas 2tin,onion 2,smoked-tofu 150g,sunflower-oil 2T,black-pepper 1t|h2 c3 D1 b3:6 f2:10 a15 m:5 T
mk-tavce-gravce|60|o|white-beans 2tin,onion 2,red-pepper 1,garlic 2,paprika 1T,sunflower-oil 3T,mint 1t|h24 s3 D1 f234:10 i57 a1 w:150 O:35 T
mt-kapunata|45|m|aubergine 1,red-pepper 1,tomato 4,onion 1,garlic 2,capers 1T,olive 1h,olive-oil 4T|c123 h45 b1:10 f45:6 a2 f2:6 a3167 m:15 T E
nl-snert|75|s|split-peas 250g,celeriac 200g,leek 1,carrot 2,potato 200g,smoked-tofu 200g,bay-leaf 1,mustard 1T|c23456 a17 w:1300 m:35 a2345 m:25 b6:6 a68 T
nl-hutspot|40|m|potato 500g,carrot 400g,onion 2,mustard 1T,sunflower-oil 2T,smoked-tofu 200g|c12 s3 B12:20 f3:12 c6 b6:6 q12 x34 T v6
nl-hete-bliksem|40|m|potato 500g,apple 3,onion 2,nutmeg 0.25t,sunflower-oil 2T|c12 s3 B1:20 a2 w:50 m2:8 b3:12 q12 a4 z3 T
nl-bruine-bonen-met-appel|25|m|pinto-beans 1tin,apple 1,onion 2,maple-syrup 1T,mustard 1T,sunflower-oil 2T|s3 c2 D1 f3:10 a2 f2:5 a145 m:5 T
no-lefse|50|b|potato 400g,flour 120g,sunflower-oil 1T,brown-sugar 1T,cinnamon 1t|B1:20 q1 C:20 k123:3 R Q:2 z45
pl-pierogi-z-kapusta-i-grzybami|90|m|flour 250g,sauerkraut 250g,mushroom 200g,onion 1,sunflower-oil 2T,black-pepper 1t|k1:8 r:20 h234 f4:8 b3:8 a26 m:5 R F2 B:4 T
pl-barszcz|60|s|beetroot 4,carrot 1,garlic 2,marjoram 1T,bay-leaf 1,vinegar 1T,vegetable-stock 1000ml|g12 a12357 m:35 a46 T
pt-peixinhos-da-horta|25|k|green-beans 250g,flour 120g,baking-powder 1t,sunflower-oil 200ml,lemon 1|B1:10 x23 w:180 N y12 d1:4 v5
pt-caldo-verde|40|s|potato 500g,onion 1,garlic 2,kale 200g,olive-oil 3T,smoked-paprika 1t|c1 h23 s4 f23:6 a1 w:900 m:20 u1 a46 m:6 J5 T
pt-arroz-de-tomate|35|r|rice 150g,tomato 4,onion 1,garlic 2,olive-oil 3T,bay-leaf 1|c2 h34 f34:6 a26 m:8 a1 w:450 l1:16 J5 T
pt-migas|25|m|bread 250g,garlic 3,kale 200g,black-eyed-beans 1tin,olive-oil 4T,smoked-paprika 1t|c1 s23 D4 f2:1 a3 f3:5 a14 w:100 i6 J5 T
ro-zacusca|80|d|aubergine 1,red-pepper 2,onion 1,tomato 3,sunflower-oil 4T,bay-leaf 1|G12:20 h123 c4 f3:10 a1246 m:40 T E
rs-prebranac|75|o|white-beans 2tin,onion 4,garlic 2,paprika 1T,bay-leaf 1,sunflower-oil 4T|s2 h3 D1 f23:20 i4 a15 w:150 O:40 T
se-artsoppa|80|s|split-peas 250g,onion 1,thyme 1T,marjoram 1t,mustard 2T|h2 a1234 w:1200 m:70 T v5
si-jota|40|s|kidney-beans 1tin,potato 300g,sauerkraut 250g,onion 1,garlic 2,smoked-paprika 1t,bay-leaf 1|c2 h45 D1 f45:8 i6 a27 w:800 m:15 a13 m:12 T
tr-mercimek-corbas|35|s|red-lentils 180g,onion 1,carrot 1,tomato-paste 1T,cumin 1t,lemon 1,mint 1t,olive-oil 2T|h2 c3 f23:8 i45 a1 w:900 m:20 u1 a7 T v6
tr-cig-kofte|40|k|bulgur 150g,tomato-paste 3T,chilli 0.5,cumin 1t,spring-onion 3,parsley 1h,lemon 1,lettuce 8l,olive-oil 2T|K1:20 h356 k123456:5 J79 Z v8
tr-imam-bay-ld|75|o|aubergine 2,onion 2,tomato 3,garlic 3,parsley 1h,olive-oil 5T|V1 s2 h45 c3 b1:10 f24:10 a35 m:6 F2 w:100 J6 O:40 E
tr-k-s-r|25|l|bulgur 150g,tomato-paste 2T,spring-onion 4,parsley 1b,pomegranate 0.5,lemon 1,olive-oil 3T,cumin 1t|K1:15 h34 x1234 J678 z5 T
tr-zeytinyagl-fasulye|50|d|green-beans 400g,onion 1,tomato 3,garlic 2,olive-oil 5T,brown-sugar 1t|h24 c3 f24:8 a13 w:150 a6 m:30 J5 E
tr-ezogelin-corbas|45|s|red-lentils 130g,bulgur 40g,rice 30g,onion 1,tomato-paste 2T,mint 1T,paprika 1t,lemon 1,olive-oil 2T|h4 f4:8 i57 a123 w:1000 m:30 a6 T v8
tr-barbunya-pilaki|40|d|pinto-beans 1tin,carrot 1,potato 150g,onion 1,garlic 2,tomato 2,olive-oil 5T,parsley 1h,lemon 0.5|c236 h45 D1 f452:8 a36 w:250 m:18 a1 m:6 J79 z8 E
tr-yaprak-sarma|75|k|rice 130g,savoy-cabbage 8l,onion 1,raisin 1T,pine-nuts 1T,mint 1T,cinnamon 0.25t,lemon 1,olive-oil 4T|B2:4 h3 f3:8 a15467 x1 W2 w:350 J89 m:35 E
ua-borscht|60|s|beetroot 2,potato 300g,carrot 1,white-cabbage 200g,onion 1,garlic 2,tomato-paste 2T,vinegar 1T,dill 1h|g13 c2 s4 h56 f513:10 i7 a2 w:1100 m:15 a4 m:12 a68 z9 T
dz-couscous-aux-legumes|50|r|couscous 160g,chickpeas 1tin,carrot 2,courgette 1,turnip 1,onion 1,tomato-paste 2T,cumin 1t,cinnamon 0.5t|c345 h6 D2 f6:8 i789 a35 w:700 m:15 a24 m:10 K1:5 T v1
eg-koshari|55|r|rice 120g,brown-lentils 100g,penne 80g,chickpeas 1tin,onion 2,chopped-tomatoes 1tin,garlic 3,vinegar 2T,cumin 1t|s5 h7 B2:18 b5:15 L1:15 B3:11 f7:1 i9 a68 m:12 D4 Y1234 z5 v6
eg-ful-medames|20|m|broad-beans 2tin,garlic 2,cumin 1t,lemon 1,olive-oil 3T,parsley 1h,flatbread 2|h26 D1 a123 w:150 m:10 q1 J45 z6 v7
eg-ta-amiya|40|k|broad-beans 1tin,onion 0.5,garlic 2,coriander 1h,parsley 1h,cumin 1t,chickpea-flour 5T,sesame 2T,sunflower-oil 150ml|D1 A1 u123456 x17 C:15 Z z8 d1:6
eg-mesaka-a|45|m|aubergine 2,red-pepper 1,garlic 4,chopped-tomatoes 1tin,vinegar 1T,cumin 1t,sunflower-oil 4T|s12 h3 b12:12 f3:1 i6 a45 m:10 a12 m:8 T E
il-sabich|45|k|flatbread 2,aubergine 1,hummus 150g,potato 200g,cucumber 0.5,tomato 1,tahini 2T,lemon 0.5,sunflower-oil 4T|s24 B4:10 b2:10 c56 x78 N t1:2 F342561 v7
iq-tashreeb-with-chickpeas|35|s|chickpeas 2tin,onion 1,garlic 2,turmeric 1t,lime 1,flatbread 2,parsley 1h|h237 D1 f23:8 i4 a1 w:700 m:20 c6 a56 z7 T
ir-adas-polo|50|r|basmati-rice 160g,brown-lentils 100g,onion 1,raisin 40g,date 4,saffron 0.25t,cinnamon 0.5t,sunflower-oil 3T|B2:18 s3 c5 b3:12 i7 a45 x124 a6 w:300 l1:18 z3
ir-salad-shirazi|15|l|cucumber 1,tomato 3,red-onion 0.5,mint 1t,lime 1,olive-oil 2T|h123 J456 T
ir-khoresh-e-bademjan-with-split-peas|80|s|aubergine 2,split-peas 120g,onion 1,turmeric 1t,tomato-paste 3T,lime 1,cinnamon 0.5t,sunflower-oil 4T|s1 h3 b1:12 f3:8 i47 a25 w:800 m:45 a16 m:10 T
jo-galayet-bandora|30|m|tomato 700g,garlic 3,chilli 1,olive-oil 4T,pine-nuts 1T,flatbread 2|c1 s23 f23:2 a1 m:18 t5:3 z5 T v6
lb-tabbouleh|25|l|parsley 2b,bulgur 40g,tomato 2,mint 1h,spring-onion 2,lemon 1,olive-oil 4T|K2:15 h1345 x12345 J67 T
lb-mujaddara|50|r|brown-lentils 150g,rice 120g,onion 3,cumin 1t,olive-oil 5T|s3 b3:20 B1:15 i4 a12 w:350 l2:18 z3 T
lb-baba-ganoush|40|d|aubergine 2,tahini 2T,lemon 1,garlic 1,olive-oil 1T,parsley 1h|G1:25 q1 g4 x1234 z56 T
lb-fattoush|20|l|flatbread 1,tomato 3,cucumber 0.5,radish 6,lettuce 6l,sumac 1T,lemon 1,olive-oil 3T,mint 1h|c1 b1:4 c2345 x2345 J678 z19 T
lb-man-oushe-za-atar|100|b|flour 250g,yeast 1t,za-atar 3T,olive-oil 4T|k12:8 r:60 R x34 z34 I:9
lb-mousakaa|55|m|aubergine 2,chickpeas 1tin,onion 1,garlic 3,chopped-tomatoes 1tin,olive-oil 5T,cinnamon 0.25t|c1 s3 h4 D2 b1:12 f34:8 a527 m:20 a1 m:8 T E
lb-loubieh-bi-zeit|50|m|green-beans 400g,onion 1,garlic 4,chopped-tomatoes 1tin,olive-oil 4T,allspice 0.25t|h23 f23:8 a146 m:35 J5 E
ly-mbakbaka-with-chickpeas|35|n|penne 160g,chickpeas 1tin,onion 1,garlic 2,tomato-paste 3T,harissa 1T,turmeric 0.5t,cumin 1t|h34 D2 f34:8 i5678 a2 w:800 m:8 a1 m:12 T
ma-harira|55|s|chickpeas 1tin,brown-lentils 100g,chopped-tomatoes 1tin,celery 2,onion 1,ginger 1t,cinnamon 0.5t,coriander 1h,lemon 1|h458 D1 f45:8 i67 a23 w:900 m:30 a1 m:8 z8 T v9
ma-zaalouk|40|d|aubergine 2,tomato 4,garlic 3,cumin 1t,paprika 1t,olive-oil 4T,lemon 0.5|c12 h3 a123 w:100 m:25 q1 i45 J67 E
ma-bissara|55|s|split-peas 250g,garlic 3,cumin 1t,paprika 1t,olive-oil 4T,lemon 0.5|a12 w:1000 m:45 u1 a36 T z45
ma-taktouka|40|d|red-pepper 3,tomato 4,garlic 2,cumin 1t,paprika 1t,olive-oil 3T|G1:12 c12 h3 f3:1 a2 i45 m:12 a1 m:8 J6 T
ma-loubia|40|s|white-beans 2tin,onion 1,garlic 3,chopped-tomatoes 1tin,cumin 1t,paprika 1t,ginger 0.5t,parsley 1h|h238 D1 f23:8 i567 a41 w:200 m:22 z8 T
ps-musabaha|20|m|chickpeas 2tin,tahini 4T,lemon 1,garlic 1,cumin 0.5t,olive-oil 2T,parsley 1h,flatbread 2|D1 a1 w:200 m:8 q1 g4 a2345 z67 v8 T
ps-rummaniyeh|45|m|brown-lentils 150g,aubergine 2,pomegranate 1,garlic 4,cumin 1t,tahini 2T,lemon 1,olive-oil 3T|c2 h4 a1 w:700 m:15 a25 m:15 f4:1 a4367 T J8
sy-muhammara|30|d|red-pepper 3,walnut 100g,bread 1s,pomegranate 0.5,cumin 1t,chilli 0.25,olive-oil 3T,lemon 0.5|G1:12 t2:4 u1235678 T z4
sy-harra-osba-o|50|n|brown-lentils 180g,penne 100g,tamarind 1T,onion 2,garlic 4,coriander 1b,olive-oil 4T,lemon 1|s4 h56 b4:15 a1 w:1000 m:18 a23 m:11 f5:1 a568 z4 T
tn-lablabi|25|s|chickpeas 2tin,garlic 4,cumin 2t,harissa 1T,bread 150g,lemon 1,olive-oil 3T,capers 1T|h2 D1 f2:1 i3 a14 w:700 m:15 c5 v5 J67 z8 T
tn-mechouia|40|d|red-pepper 3,tomato 3,chilli 1,garlic 2,onion 1,caraway 1t,olive-oil 3T,lemon 0.5|G12345:18 h12345 J678 T E
ye-zhug|10|d|coriander 2b,chilli 2,garlic 3,cardamom 0.25t,cumin 1t,olive-oil 4T,lemon 0.5|u1234567 T
cm-koki|75|m|black-eyed-beans 2tin,spinach 150g,onion 1,chilli 0.5,sunflower-oil 4T,chickpea-flour 4T|D1 h234 u134 x1526 X O:45 T
et-misir-wot|45|s|red-lentils 180g,onion 2,garlic 3,ginger 1T,paprika 1T,chilli 0.5,tomato-paste 2T,sunflower-oil 4T|h2346 f2:15 a346 f34:2 i57 a1 w:600 m:20 T
et-shiro|35|s|chickpea-flour 80g,onion 2,garlic 3,chilli 0.5,paprika 1T,tomato-paste 1T,sunflower-oil 4T,flatbread 2|h234 f2:12 f34:2 i56 w:600 a1 N m:12 T v8
et-gomen|35|d|kale 400g,onion 1,garlic 3,ginger 1T,chilli 0.5,cardamom 0.25t,sunflower-oil 3T|s1 h2345 f2:8 a345 i6 a1 w:150 m:18 T
et-kik-alicha|60|s|split-peas 200g,onion 1,garlic 2,ginger 1T,turmeric 1t,sunflower-oil 4T|h234 f2:8 f34:1 i5 a1 w:800 m:45 T
et-fossolia|40|d|green-beans 300g,carrot 2,onion 1,garlic 2,tomato 1,sunflower-oil 3T|s3 c125 h4 f3:10 f24:8 a15 w:100 m:15 T
et-azifa|40|l|green-lentils 160g,red-onion 0.5,mustard 1T,lime 1,chilli 0.5,olive-oil 2T|B1:22 h25 q1 x1235 J46 T C:15 E
gh-red-red|40|m|black-eyed-beans 2tin,onion 1,chopped-tomatoes 1tin,ginger 1t,chilli 0.5,plantain 2,coconut-oil 3T,smoked-paprika 1t|h25 D1 f25:8 i48 a31 m:15 s6 d6:6 T v6
gh-kelewele|25|k|plantain 2,ginger 1T,chilli 0.5,clove 1,sunflower-oil 100ml,peanut 1h|c1 h3 g2 M1234:10 d1:6 z6 T
gh-waakye|35|r|rice 160g,black-eyed-beans 1tin,onion 1,thyme 1t,coconut-oil 1T,tomato 2,chilli 0.5|h37 D2 f3:6 a124 w:330 l12:16 c6 x67 v6 T
ke-githeri|40|s|sweetcorn 1tin,kidney-beans 1tin,onion 1,tomato 2,potato 200g,kale 100g,curry-powder 1t,sunflower-oil 2T|c45 h3 s6 D12 f3:8 i7 a45 w:400 m:15 a126 m:8 T
ke-sukuma-wiki|25|d|kale 400g,onion 1,tomato 2,sunflower-oil 2T,lemon 0.5|s1 h2 c3 f2:6 a3 f3:3 a1 w:60 m:8 J5 T
ke-irio|35|m|potato 500g,peas 150g,sweetcorn 1tin,spinach 150g,onion 1,sunflower-oil 2T|B1:20 h5 D3 f5:8 a234 m:5 q12 x135 T
mg-lasary-voatabia|25|l|tomato 4,spring-onion 3,lemon 0.5,ginger 1t,chilli 0.25,rice 150g|w:320 l6:16 h1245 x1245 J3 v6 T
mu-dholl-puri|90|b|flour 250g,split-peas 100g,turmeric 0.5t,cumin 1t,sunflower-oil 3T|B2:35 u24 k135:8 r:30 F2 R b:3 T
mz-matapa-without-prawns|40|s|spinach 500g,coconut-milk 1tin,peanut 100g,onion 1,garlic 3,rice 150g,lime 0.5|h45 u3 s1 f45:6 a213 m:20 L6:16 J7 T v6
ng-jollof-rice|50|r|rice 180g,chopped-tomatoes 1tin,red-pepper 1,onion 1,chilli 0.5,tomato-paste 2T,thyme 1t,curry-powder 1t,sunflower-oil 4T|u235 h4 f4:8 i678 a2 m:12 a1 w:200 l1:22 T
ng-akara|35|k|black-eyed-beans 1tin,onion 0.5,chilli 0.5,ginger 1t,chickpea-flour 5T,sunflower-oil 150ml|D1 A1 u1234 x15 C:15 Z d1:6 T
ng-moin-moin|75|m|black-eyed-beans 2tin,red-pepper 1,onion 1,chilli 0.5,chickpea-flour 5T,sunflower-oil 3T,smoked-paprika 1t|D1 u1234 x15672 X S:50 r:10 T
ng-ewa-agoyin|45|m|black-eyed-beans 2tin,onion 2,red-pepper 2,chilli 1,coconut-oil 5T,bread 4s|D1 a1 w:200 m:10 q1 s2 u34 f2:15 a34 m:15 T v16
rw-isombe|45|s|spinach 500g,peanut-butter 4T,onion 1,garlic 2,aubergine 1,sunflower-oil 2T,rice 150g|h34 c5 s1 f345:10 a1 w:200 m:15 a2 m:5 L7:16 T v7
sd-salatat-aswad|35|d|aubergine 2,peanut-butter 3T,lime 1,garlic 2,tomato 1,chilli 0.25,sunflower-oil 5T|c15 h46 b1:12 f45:5 q1 x12456 J3 T E
sn-mafe|50|s|peanut-butter 120g,sweet-potato 1,chopped-tomatoes 1tin,white-cabbage 200g,carrot 2,onion 1,garlic 2,tomato-paste 2T,chilli 0.5|c245 h679 f67:8 i8 a319 w:500 a5 m:12 a24 m:18 T
tz-maharage-ya-nazi|35|s|kidney-beans 2tin,coconut-milk 1tin,tomato 2,onion 1,garlic 2,turmeric 0.5t,cardamom 0.25t,sunflower-oil 2T|h45 c3 D1 f45:8 i67 a3 m:5 a12 m:15 T
tz-ugali|30|m|polenta 180g,kale 200g,tomato 2,onion 1,sunflower-oil 2T|h4 s2 c3 f4:6 a23 m:8 w:650 n1 m1:10 T v2
ug-rolex|30|k|flatbread 2,tomato 1,white-cabbage 100g,onion 0.5,chickpea-flour 80g,sunflower-oil 2T|h4 s3 c2 x5 w:140 N x53 x54 Q:3 W1 v2 T
za-chakalaka|35|d|carrot 2,red-pepper 1,white-beans 1tin,curry-powder 1T,onion 1,garlic 2,chopped-tomatoes 1tin,chilli 0.5,sunflower-oil 2T|g1 c2 h568 D3 f56:6 i4 a128 f12:5 a7 m:10 a3 m:4 T
za-umngqusho|40|s|sweetcorn 1tin,black-eyed-beans 1tin,onion 1,potato 200g,vegetable-stock 400ml,curry-powder 1t,sunflower-oil 2T|h3 c4 D12 f3:8 i6 a45 m:12 a12 m:10 q2 T
zm-ifisashi|40|s|kale 400g,peanut 100g,tomato 2,onion 1,rice 150g|h4 c3 s1 u2 a34 w:350 m:5 a12 m:18 L5:16 T v5
zw-sadza-with-muriwo|35|m|polenta 180g,kale 300g,tomato 2,onion 1,peanut-butter 1T,sunflower-oil 2T|h4 s2 c3 f4:6 a32 w:60 m:10 a5 w:650 n1 m1:10 T v2
af-bolani|65|b|flour 250g,potato 300g,leek 1,coriander 1h,chilli 0.5,sunflower-oil 4T,soy-yoghurt 100g|k1:8 r:30 B2:18 q2 h345 f3:6 x2345 R F2 b:6 v7
bd-begun-bhaja|25|d|aubergine 1,turmeric 1t,chilli 0.25,brown-sugar 0.5t,flour 1T,sunflower-oil 5T|s1 M1234:10 z5 d1:8 T
bd-shorshe-begun|35|s|aubergine 2,mustard-seed 1T,mustard 2T,turmeric 1t,chilli 0.5,coconut-milk 100ml,sunflower-oil 4T|c1 h5 b1:10 t2:1 i245 a36 w:150 a1 m:10 T
in-chana-masala|35|s|chickpeas 2tin,onion 1,garlic 3,ginger 1T,chopped-tomatoes 1tin,cumin 1t,garam-masala 2t,turmeric 0.5t,sunflower-oil 3T|h234 D1 f2:10 f34:1 i68 a51 w:100 m:18 a7 T
in-aloo-gobi|40|m|potato 400g,cauliflower 0.5,onion 1,ginger 1T,turmeric 1t,cumin 1t,tomato 1,coriander 1h,sunflower-oil 3T|c127 h348 f3:8 i456 a127 w:120 l12:20 z8 T
in-masala-dosa|60|b|flour 100g,chickpea-flour 60g,potato 500g,onion 1,mustard-seed 1t,turmeric 0.5t,curry-leaves 8l,ginger 1t,sunflower-oil 4T|x12 w:380 N r:20 B3:18 h48 f4:6 i5678 a3 q3 Q:3 F3 T
in-idli-sambar|45|s|red-lentils 150g,rice 150g,tamarind 1T,carrot 1,green-beans 100g,mustard-seed 1t,curry-leaves 8l,turmeric 0.5t,tomato 2|c459 a18 w:900 m:15 a3459 m:12 f67:1 a67 L2:16 T v2
in-rajma|50|s|kidney-beans 2tin,onion 2,garlic 3,ginger 1T,chopped-tomatoes 1tin,cumin 1t,garam-masala 2t,rice 150g,sunflower-oil 3T|h234 D1 f2:12 f34:1 i6 a5 m:8 a1 w:200 m:15 a7 L8:16 T v8
in-baingan-bharta|55|d|aubergine 2,onion 1,tomato 2,ginger 1t,chilli 0.5,cumin 1t,coriander 1h,sunflower-oil 3T|G1:25 q1 h2457 c3 f2:8 i46 a35 m:8 a1 m:6 z7 T
in-bhindi-masala|35|m|okra 350g,onion 1,tomato 2,cumin 1t,turmeric 0.5t,garam-masala 1t,sunflower-oil 4T|A1 c13 s2 b1:10 f2:8 i45 a3 m:6 a16 m:4 T
in-poha|20|m|oats 120g,peanut 40g,onion 1,mustard-seed 1t,turmeric 0.5t,curry-leaves 8l,peas 80g,lemon 0.5,sunflower-oil 2T|h3 t2:4 f46:1 a3 f3:6 i5 a17 w:120 m:4 J8 z2 T
in-khichdi|60|r|rice 120g,mung-beans 100g,ginger 1T,turmeric 0.5t,cumin 1t,peas 80g,coconut-oil 2T|K2:20 h3 f35:1 i4 a12 w:900 m:30 a6 m:4 T
in-vada-pav|50|k|potato 400g,bread 4,chickpea-flour 120g,garlic 2,mustard-seed 1t,turmeric 0.5t,coriander 1h,chilli 0.5,sunflower-oil 250ml|B1:20 q1 h478 f45:1 x14567 a8 Z x3 w:130 N y1 d1:5 F21 T
in-pani-puri|40|k|potato 200g,chickpeas 1tin,tamarind 1T,mint 1b,coriander 1h,cumin 1t,chilli 0.5,flatbread 2,brown-sugar 1t|B1:15 D2 q12 x126 u345679 w:400 T c8 t8:4 F812
in-samosa|75|k|flour 220g,potato 350g,peas 100g,cumin 1t,garam-masala 1t,ginger 1t,coriander 1h,sunflower-oil 4T,mango 0.5|k18:6 r:25 B2:18 h67 i456 a23 q2 x27 R F2 J8 O:25 c9 v9
in-pav-bhaji|45|m|potato 350g,cauliflower 0.25,peas 100g,onion 1,garlic 3,tomato 3,garam-masala 2t,bread 4,sunflower-oil 4T|c126 h45 B12:18 f45:8 i7 a6 m:8 a123 w:150 q1 m:8 T t8:3 v8
in-dhokla|35|k|chickpea-flour 180g,ginger 1t,turmeric 0.25t,lemon 1,baking-powder 2t,mustard-seed 1t,curry-leaves 8l,brown-sugar 1t,sunflower-oil 2T|x1238 w:220 J4 N a5 X S:18 f67:1 z67 T
in-undhiyu|60|m|aubergine 1,sweet-potato 1,broad-beans 200g,potato 200g,coconut 40g,coriander 1b,ginger 1T,chilli 0.5,sunflower-oil 5T|u5678 c124 x1246 b24:8 a13 w:200 l24:35 T
in-sambar|40|s|red-lentils 150g,tamarind 1T,okra 150g,carrot 1,tomato 2,mustard-seed 1t,curry-leaves 8l,turmeric 0.5t,sunflower-oil 2T|c345 a18 w:900 m:15 a245 m:8 b3:5 a3 m:5 f67:1 a67 T
in-pesarattu|45|b|mung-beans 180g,ginger 1T,chilli 0.5,cumin 1t,onion 0.5,coriander 1h,sunflower-oil 3T|K1:20 B1:8 h5 u12346 w:150 N a5 Q:4 T
in-avial-without-yoghurt|35|s|coconut 60g,green-beans 150g,carrot 2,potato 200g,cumin 1t,chilli 0.5,curry-leaves 8l,coconut-milk 150ml,turmeric 0.25t|c234 a349 w:300 m:12 a2 m:8 u1568 a1 f7:1 z7 m:4 T
lk-parippu|30|s|red-lentils 180g,coconut-milk 200ml,onion 1,garlic 2,turmeric 0.5t,curry-leaves 8l,mustard-seed 1t,coconut-oil 2T|h34 a15 w:500 m:15 a2 m:5 f3467:4 a3 T
lk-polos-curry|50|c|jackfruit 1tin,coconut-milk 1tin,onion 1,garlic 3,ginger 1T,curry-powder 2T,cinnamon 0.5t,curry-leaves 8l,black-pepper 1t|D1 h345 t6:2 f348:8 i5679 a12 w:100 m:30 T
lk-pol-sambol|10|d|coconut 100g,chilli 0.5,red-onion 0.5,lime 1,paprika 1t|h23 q235 x1235 J4 T
lk-kottu-with-vegetables|30|m|flatbread 3,carrot 2,white-cabbage 200g,leek 1,curry-leaves 8l,curry-powder 1T,garlic 2,coconut-milk 100ml,sunflower-oil 3T|s134 g2 h7 f457:4 a23 b23:5 i6 a18 b1:4 T
np-dal-bhat|50|r|brown-lentils 180g,rice 160g,spinach 300g,onion 1,garlic 3,ginger 1T,turmeric 0.5t,cumin 1t,sunflower-oil 3T|h456 a17 w:900 m:28 f456:6 i8 a4 L2:16 b3:3 T v23
np-vegetable-momo|75|k|flour 220g,white-cabbage 200g,carrot 1,spring-onion 3,ginger 1T,soy-sauce 1T,tomato 3,chilli 0.5,sesame 1T|k1:8 r:25 h24 g3 H2:10 x23456 R F2 S:12 c7 f78:8 u789 T v7
pk-daal-chawal|40|r|red-lentils 180g,basmati-rice 160g,onion 1,garlic 3,cumin 1t,turmeric 0.5t,chilli 0.5,sunflower-oil 3T,lemon 0.5|s34 a16 w:700 m:20 L2:14 f3:10 a457 f4:1 z345 J9 T v2
cn-di-san-xian|35|m|potato 300g,aubergine 1,red-pepper 1,garlic 3,soy-sauce 2T,cornstarch 1t,brown-sugar 1t,sunflower-oil 6T|c123 h4 b1:12 b2:8 b3:3 a4 x567 w:80 n1 m:2 T
cn-liang-ban-huang-gua|15|l|cucumber 1,garlic 2,rice-vinegar 1T,chilli 0.5,soy-sauce 1T,sesame-oil 1t,sesame 1T|j1 H1:8 h24 x123456 z7 T
cn-mapo-tofu|25|m|silken-tofu 400g,shiitake 150g,garlic 3,ginger 1T,chilli 1,soy-sauce 2T,sichuan-pepper 1t,cornstarch 1T,rice 150g|L9:16 c1 h2345 t7:1 b2:6 f345:1 a6 w:200 a1 m:5 n8 z7 T v9
cn-luohan-zhai|35|s|shiitake 150g,chinese-cabbage 0.5,firm-tofu 200g,carrot 1,mangetout 100g,ginger 1T,soy-sauce 3T,cornstarch 1T,sesame-oil 1t|s124 c3 h6 b3:6 b14:5 a627 w:250 m:12 a5 n8 m:2 J9 T
cn-congee|50|s|rice 100g,ginger 1T,spring-onion 3,peanut 1h,soy-sauce 1T,sesame-oil 1t,shiitake 100g|s237 a127 w:1200 m:42 z34 J56 T
cn-cong-you-bing|50|b|flour 220g,spring-onion 5,sesame-oil 1T,sunflower-oil 3T,soy-sauce 1T|k1:8 r:25 h2 R z23 W1 R b:6 v5
cn-hong-shao-qie-zi|35|m|aubergine 2,garlic 4,ginger 1T,soy-sauce 2T,brown-sugar 1t,rice-vinegar 1T,spring-onion 2,sunflower-oil 5T,rice 150g|L9:16 c1 h237 b1:12 f23:1 a456 w:100 m:8 z7 T v9
cn-suan-la-tu-dou-si|20|d|potato 400g,rice-vinegar 2T,chilli 1,garlic 2,soy-sauce 1T,spring-onion 1,sunflower-oil 3T|g1 A1 h346 f34:1 b1:5 a25 z6 T
id-gado-gado|40|l|firm-tofu 200g,potato 300g,green-beans 150g,bean-sprouts 100g,cucumber 0.5,peanut-butter 5T,soy-sauce 2T,lime 1,chilli 0.5|c12 s5 B2:15 B3:10 B4:1 b1:8 h9 x6789 w:80 N Y12345 J6 T
id-tempe-orek|25|m|tempeh 250g,soy-sauce 3T,brown-sugar 1T,chilli 1,garlic 2,ginger 1t,sunflower-oil 5T,rice 150g|L8:16 c1 s456 d1:8 f456:1 a231 w:50 m:4 T v8
id-sayur-lodeh|35|s|coconut-milk 1tin,green-beans 100g,aubergine 1,white-cabbage 150g,tempeh 150g,garlic 2,turmeric 1t,lemongrass 1,chilli 0.5|c2345 h69 f69:2 i7 a18 w:300 a235 m:12 a4 m:6 T
id-pecel|25|l|spinach 200g,bean-sprouts 100g,green-beans 150g,peanut-butter 5T,chilli 0.5,tamarind 1t,brown-sugar 1T,garlic 1,rice 150g|L9:16 B3:10 B12:1 h58 x45678 w:100 N J4 T v9
jp-agedashi-tofu|25|k|firm-tofu 300g,cornstarch 4T,soy-sauce 2T,daikon 80g,ginger 1t,spring-onion 1,sunflower-oil 150ml,kombu 1s|w:250 a8 m:8 a3 A1 c1 y12 d1:6 g45 h6 z456 v3
jp-shojin-ryori|40|s|firm-tofu 200g,shiitake 150g,pumpkin 300g,green-beans 100g,soy-sauce 2T,sesame 2T,brown-sugar 1t,rice 150g|L8:16 c123 a235 w:400 a17 m:15 a4 m:10 t6:2 z6 T v8
jp-nasu-dengaku|40|o|aubergine 2,miso 3T,maple-syrup 1T,rice-vinegar 1t,sesame 1T,sunflower-oil 3T,rice 150g|L7:16 c1 J6 o1:25 x234 J2 o1:5 z5 v7
jp-kappa-maki|40|k|sushi-rice 160g,rice-vinegar 2T,brown-sugar 1t,nori 4,cucumber 0.5,soy-sauce 2T,wasabi 0.5t|w:220 l1:15 x123 r:10 s5 W154 v67
jp-zaru-soba|15|n|soba 200g,soy-sauce 3T,rice-vinegar 1T,maple-syrup 1t,nori 1,wasabi 0.5t,spring-onion 1,sesame 1T|B1:5 U1 x234 w:60 h7 s5 z578 v26
jp-onigiri-with-pickled-plum|35|k|sushi-rice 180g,nori 2,plum 2,rice-vinegar 1T,sesame 1T,soy-sauce 1T|w:250 l1:15 c3 M34:10 F13 Z z5 W2 v6
jp-kenchinjiru|35|s|firm-tofu 200g,daikon 150g,carrot 1,shiitake 100g,potato 150g,soy-sauce 2T,spring-onion 1,sesame-oil 1T,kombu 1s|c12345 h7 f2345:4 a9 w:800 m:15 a16 m:4 z7 J8 T
jp-hiyayakko|10|d|silken-tofu 300g,ginger 1t,spring-onion 1,soy-sauce 1T,sesame 1t|c1 g2 h3 z235 J4
kr-bibimbap|40|r|rice 160g,spinach 150g,carrot 1,bean-sprouts 100g,shiitake 100g,firm-tofu 200g,sriracha 1T,soy-sauce 2T,sesame-oil 1T|L1:16 g3 s5 c6 B24:1 b6:7 b35:4 x78 Y123456 J79 T
kr-kongguksu|30|n|spaghetti 180g,soy-drink 500ml,silken-tofu 200g,peanut-butter 1T,cucumber 0.5,sesame 1T,tomato 1|u2346 C:20 B1:9 U1 s57 J2 z57 T
kr-japchae|30|n|rice-noodles 160g,spinach 150g,shiitake 100g,carrot 1,onion 0.5,soy-sauce 3T,brown-sugar 1T,sesame-oil 2T,sesame 1T|K1:10 s345 B2:1 b345:6 a126 a78 b1:3 z9 T
kr-tteokbokki-without-fish-cake|25|m|gnocchi 400g,white-cabbage 150g,sriracha 2T,soy-sauce 1T,brown-sugar 1T,garlic 2,spring-onion 2,sesame 1T|c2 h67 x3456 w:350 a2 m:6 a1 m:5 z78 T
la-tam-mak-hoong-without-fish-sauce|20|l|papaya 1,tomato 2,green-beans 80g,lime 1,chilli 0.5,garlic 1,soy-sauce 1T,brown-sugar 1t|B3:10 g1 c2 h56 x123568 J47 T
mm-tohu-thoke|50|l|chickpea-flour 120g,turmeric 0.25t,tamarind 1T,chilli 0.5,coriander 1h,red-onion 0.5,peanut 1h,soy-sauce 1T,lime 1|x12 w:480 N n1 m:10 X C:30 c1 s6 h45 x1346 J89 z57 T
mn-mushroom-khuushuur|65|k|flour 220g,mushroom 250g,white-cabbage 150g,onion 1,garlic 2,caraway 0.5t,sunflower-oil 150ml|k1:8 r:25 h2345 b24:8 a356 f3:5 R F2 d:6 T
my-rojak-without-shrimp-paste|20|l|pineapple 0.25,cucumber 0.5,apple 1,bean-sprouts 80g,tamarind 1T,peanut 50g,brown-sugar 1T,soy-sauce 1T,chilli 0.5|B4:1 c123 h69 x5789 x1234 J5 z6 T
ph-ginataang-langka|40|s|jackfruit 1tin,coconut-milk 1tin,ginger 1T,garlic 3,onion 1,spinach 150g,chilli 0.5,rice 150g|L8:16 D1 h3457 f345:6 a127 m:18 a6 m:3 T v8
th-som-tam-jay|20|l|papaya 1,lime 1,chilli 0.5,peanut 50g,tomato 2,green-beans 80g,garlic 1,soy-sauce 1T,brown-sugar 1t|B6:10 g1 c5 h347 x135679 J28 z4 T
th-pad-pak-ruam|25|m|broccoli 200g,carrot 1,mushroom 150g,mangetout 100g,garlic 4,soy-sauce 2T,cornstarch 1t,brown-sugar 1t,rice 150g|L9:16 c13 s2 h5 b123:5 a45 b4:2 x678 w:60 n1 T v9
th-khao-niao-mamuang|35|w|sushi-rice 150g,coconut-milk 250ml,brown-sugar 3T,mango 1,sesame 1t|w:200 l1:15 a23 r:10 c4 z45
th-pad-thai-jay|30|n|rice-noodles 160g,firm-tofu 200g,tamarind 2T,soy-sauce 2T,brown-sugar 1T,garlic 2,bean-sprouts 100g,peanut 40g,lime 1|K1:10 A2 c2 h68 x345 b2:7 f6:1 a13 b1:3 a7 b7:1 z8 J9 T
tw-lu-rou-fan-with-mushrooms|50|r|shiitake 300g,onion 1,garlic 3,soy-sauce 4T,brown-sugar 1T,star-anise 1,cinnamon 0.25t,firm-tofu 150g,rice 160g|h123 c8 f2:12 b18:8 i67 a345 w:250 m:18 L9:16 T v9
vn-goi-cuon-chay|35|k|rice-paper 8,firm-tofu 200g,rice-noodles 80g,mint 1h,carrot 1,lettuce 4l,peanut-butter 3T,soy-sauce 2T,lime 0.5|K3:8 c2 b2:7 g5 K1:1 W234561 x789 N T v7
vn-pho-chay|55|n|rice-noodles 160g,mushroom 200g,firm-tofu 200g,onion 1,ginger 2T,star-anise 2,cinnamon 0.5t,soy-sauce 3T,vegetable-stock 1200ml|p4 b45:6 a6798 m:25 s2 c3 a23 m:8 K1:8 J8 T v1
vn-banh-mi-chay|35|k|bread 2,firm-tofu 200g,carrot 1,cucumber 0.5,rice-vinegar 2T,brown-sugar 1t,soy-sauce 2T,vegan-mayonnaise 2T,coriander 1h|g3 M356:15 s4 c2 b2:7 a7 t1:3 F123489
vn-au-hu-sot-ca|35|m|firm-tofu 300g,tomato 4,garlic 3,soy-sauce 2T,brown-sugar 1t,spring-onion 2,sunflower-oil 4T,rice 150g|L8:16 A1 c12 h36 d1:8 f3:1 a245 m:10 a1 m:4 z6 T v8
ar-chimichurri-vegetables|35|m|courgette 1,red-pepper 2,mushroom 200g,parsley 1b,oregano 1t,garlic 2,olive-oil 5T,vinegar 2T,chilli 0.25|c123 o123:25 h469 x456789 J4 T
bo-sopa-de-mani|45|s|peanut 100g,potato 300g,carrot 1,onion 1,garlic 2,peas 80g,oregano 1t,paprika 1t,parsley 1h|c23 h459 u1 f45:8 i78 a123 w:900 m:22 a6 m:4 z9 T
br-feijoada-vegana|55|s|black-beans 2tin,smoked-tofu 200g,onion 1,garlic 3,smoked-paprika 2t,bay-leaf 1,orange 1,rice 150g,kale 150g|h34 c27 s9 D1 b2:6 f34:8 i5 a16 w:300 m:20 L8:16 b9:4 T v789
br-acai-na-tigela|10|w|blueberry 200g,banana 2,oats 4T,oat-drink 80ml,peanut-butter 1T|u1245 T z3
br-moqueca-de-banana|40|s|plantain 2,coconut-milk 1tin,tomato 2,red-pepper 1,onion 1,garlic 2,paprika 1t,coriander 1h,lime 1|c134 s5 h68 f56:8 i7 a4 f4:5 a123 m:18 z8 J9 T
ca-poutine-with-mushroom-gravy|60|o|potato 700g,mushroom 200g,firm-tofu 150g,onion 0.5,flour 1T,vegetable-stock 300ml,soy-sauce 1T,vinegar 1t,sunflower-oil 3T|c13 x138 o1:35 h24 b24:10 a5 a67 m:8 Y132 T
cl-porotos-granados|45|s|white-beans 2tin,sweetcorn 1tin,pumpkin 400g,onion 1,garlic 2,basil 1h,paprika 1t,tomato 2|c38 h45 D12 f45:8 i7 a38 w:400 m:18 a12 m:10 q1 a6 T
co-patacones|25|k|plantain 2,garlic 1,lime 1,sunflower-oil 200ml,avocado 1|s1 d1:4 j1 d1:3 h2 J23 q5 v5 T
cr-gallo-pinto|25|r|rice 150g,black-beans 1tin,onion 1,red-pepper 1,garlic 2,cumin 0.5t,coriander 1h,sunflower-oil 2T|L1:16 h3457 D2 f345:7 i6 a2 w:60 m:3 a1 b1:4 z7 T
cu-moros-y-cristianos|40|r|black-beans 1tin,rice 170g,onion 1,red-pepper 1,garlic 3,cumin 1t,oregano 1t,bay-leaf 1,olive-oil 3T|h345 D1 f345:8 i67 a218 w:350 l2:18 T
ec-llapingachos-without-cheese|45|m|potato 600g,onion 0.5,paprika 1t,cornstarch 1T,peanut-butter 4T,tomato 1,sunflower-oil 3T|B1:20 q1 h2 f2:6 i3 x124 P:5 x5 w:100 N m5:3 c6 v56 T
gt-pepian-with-vegetables|50|s|pumpkin-seeds 60g,sesame 2T,tomato 4,potato 300g,green-beans 150g,carrot 1,chilli 0.5,cinnamon 0.5t,garlic 2|t12:4 o379:20 u123789 c456 a1 w:400 a46 m:15 a5 m:10 T
ht-diri-ak-djon-djon|45|r|rice 180g,porcini 20g,peas 100g,thyme 1t,onion 1,garlic 2,clove 1,sunflower-oil 2T|w:400 K2:15 h256 f56:6 a21473 l1:18 T
jm-ital-stew|45|s|coconut-milk 1tin,pumpkin 300g,kidney-beans 1tin,sweet-potato 1,onion 1,garlic 2,thyme 1t,allspice 0.5t,spinach 150g|c24 h56 D3 f56:8 i78 a124 w:200 m:20 a39 m:5 T
jm-rice-and-peas|35|r|rice 180g,kidney-beans 1tin,coconut-milk 200ml,spring-onion 3,thyme 1t,allspice 0.5t,garlic 2|h47 D2 a1234567 w:180 l1:18 r:5 T
mx-tacos-de-hongos|20|k|tortilla 6,mushroom 400g,onion 1,garlic 2,smoked-paprika 1t,lime 1,salsa 6T,coriander 1h|s2 h348 b2:8 a34 f34:3 i5 t1:1 F123 J67 z8
mx-guacamole|10|d|avocado 2,lime 1,coriander 1h,red-onion 0.5,chilli 0.5,tomato 1|h345 c6 q1 x1345 a6 J2 T
mx-frijoles-de-olla|25|s|pinto-beans 2tin,onion 1,garlic 3,bay-leaf 1,oregano 1t,chilli 0.5,coriander 1h,tortilla 4|h2367 D1 f23:8 a1456 w:400 m:15 z7 T v8
mx-tlacoyos|40|k|polenta 200g,flour 80g,black-beans 1tin,cumin 1t,salsa 6T,red-onion 0.5,avocado 1,sunflower-oil 3T|D3 q3 x34 k128:4 r:10 F3 P:5 s67 z567 T
mx-esquites|15|k|sweetcorn 2tin,lime 1,chilli 0.5,vegan-mayonnaise 3T,coriander 1h,smoked-paprika 0.5t,garlic 1|D1 A1 h357 b1:7 a37 x146 J2 z5 T
mx-chilaquiles-without-cheese|20|m|tortilla 6,salsa 300g,red-onion 0.5,black-beans 1tin,avocado 1,coriander 1h,sunflower-oil 4T|c15 s3 h6 D4 b1:6 a24 m:4 z356 T
mx-mole-with-vegetables|60|s|chilli 1,almond 60g,tomato 3,dark-chocolate 25g,cinnamon 0.5t,sesame 2T,cauliflower 0.5,sweet-potato 1,garlic 2|c78 o78:25 t26:4 f139:8 u12369 w:300 m:12 a45 m:5 T J1 v78
pe-causa|50|l|potato 600g,avocado 1,lime 1,paprika 1t,chilli 0.25,sweetcorn 1tin,red-onion 0.5,vegan-mayonnaise 2T,olive-oil 3T|B1:22 q1 h57 x13459 C:15 q2 D6 x2678 Y12 C:15 T
pe-tacu-tacu|45|m|rice 120g,white-beans 1tin,onion 1,garlic 2,chilli 0.5,oregano 1t,sunflower-oil 4T,lime 0.5|L1:16 h345 D2 f345:7 q2 x12346 P:6 J8 T
py-mandioca-with-chilli-sauce|45|d|cassava 600g,chilli 1,garlic 2,lime 1,coriander 1h,sunflower-oil 3T|p1 c1 B1:30 h235 x23456 J2 T
sv-pupusas-de-frijol|45|k|polenta 200g,flour 80g,kidney-beans 1tin,white-cabbage 150g,vinegar 2T,oregano 1t,carrot 1,sunflower-oil 3T,salsa 4T|s4 g7 x4567 r:15 D3 q3 k128:4 F3 P:5 v49
tt-doubles|80|k|flour 200g,yeast 1t,turmeric 0.5t,chickpeas 1tin,curry-powder 1T,garlic 2,tamarind 1T,cucumber 0.5,sunflower-oil 150ml|k123:8 r:50 h6 D4 f6:1 i5 a4 w:200 m:15 a7 R d1:2 g8 F148 T
us-three-sisters-stew|40|s|sweetcorn 1tin,kidney-beans 1tin,pumpkin 500g,onion 1,garlic 2,chopped-tomatoes 1tin,cumin 1t,smoked-paprika 1t,olive-oil 2T|c3 h45 D12 f45:8 i78 a36 w:300 m:18 a12 m:8 T
us-hoppin-john|35|r|black-eyed-beans 1tin,rice 160g,onion 1,celery 1,red-pepper 1,smoked-paprika 1t,thyme 1t,bay-leaf 1,sunflower-oil 2T|h345 D1 f345:8 i67 a218 w:340 l2:17 T
us-collard-greens-with-smoked-paprika|35|d|kale 500g,garlic 3,onion 1,smoked-paprika 2t,vinegar 1T,brown-sugar 1t,vegetable-stock 250ml,sunflower-oil 2T|s13 h2 f3:8 a2 i4 a176 m:22 a5 T
ve-arepas|45|k|polenta 220g,black-beans 1tin,avocado 1,cumin 1t,lime 1,red-onion 0.5,sunflower-oil 2T|D2 k1:3 r:10 P:7 h6 q3 x3562 i4 F123 T
au-damper|45|b|flour 300g,baking-powder 3t,oat-drink 180ml,sunflower-oil 1T,jam 4T|x12 k1234:1 X O:30 v5
fj-rourou|30|s|spinach 500g,coconut-milk 1tin,onion 1,garlic 2,ginger 1t,lime 0.5,sweet-potato 1|c7 B7:14 h345 s1 f345:6 a12 m:10 J6 T v7
nz-kumara-chips|40|o|sweet-potato 2,olive-oil 2T,smoked-paprika 1t,cornstarch 1T,vegan-mayonnaise 3T,lime 0.5|c1 x1234 o1:30 x56 T v5
pg-coconut-greens-and-sweet-potato|35|s|spinach 400g,sweet-potato 2,coconut-milk 1tin,ginger 1T,garlic 2,onion 1,lime 0.5|c2 h456 s1 f456:6 a23 w:100 m:15 a1 m:4 J7 T
to-faikakai-with-coconut|40|w|flour 180g,baking-powder 1t,coconut-milk 1tin,brown-sugar 80g|x12 w:120 Z B1:10 t4:3 a3 m:8 a1
ws-fa-alifu-fa-i|30|w|banana 4,coconut-milk 1tin,onion 0.25,lime 0.5|p1 B1:12 h3 a23 m:5 a1 J4 T
`;
// The sentence for each letter: English, Dutch, German, Spanish, French. {x} ingredients, {y} the same but may be left out, {m} minutes, {w} water.
export const VERBS = `
_|Cut a cross in the shell of each one: {x}.|Snijd een kruis in de schil van elke: {x}.|Die Schale von jeder kreuzweise einschneiden: {x}.|Haz un corte en cruz en la cáscara de cada una: {x}.|Entaille en croix la peau de chacune : {x}.
e|Press through a clean cloth, wash the cloth and do it again, so no hairs are left: {x}.|Druk door een schone doek, was de doek en doe het nog eens, zodat er geen haartjes overblijven: {x}.|Durch ein sauberes Tuch drücken, das Tuch waschen und wiederholen, damit keine Härchen bleiben: {x}.|Pasa por un paño limpio, lava el paño y repite, para que no quede ningún pelillo: {x}.|Passe dans un linge propre, lave le linge et recommence, pour qu'il ne reste aucun poil : {x}.
c|Cut into bite-size pieces: {x}.|Snijd in hapklare stukken: {x}.|In mundgerechte Stücke schneiden: {x}.|Corta en trozos de un bocado: {x}.|Coupe en bouchées : {x}.
s|Slice thinly: {x}.|Snijd in dunne plakjes: {x}.|In dünne Scheiben schneiden: {x}.|Corta en láminas finas: {x}.|Coupe en fines tranches : {x}.
h|Chop finely: {x}.|Hak fijn: {x}.|Fein hacken: {x}.|Pica fino: {x}.|Hache finement : {x}.
g|Grate: {x}.|Rasp: {x}.|Reiben: {x}.|Ralla: {x}.|Râpe : {x}.
p|Peel: {x}.|Schil of pel: {x}.|Schälen: {x}.|Pela: {x}.|Épluche : {x}.
j|Smash with the flat side of a wide knife or a pan: {x}.|Plet met de platte kant van een breed mes of een pan: {x}.|Mit der flachen Seite eines breiten Messers oder einem Topf flach drücken: {x}.|Aplasta con el lado plano de un cuchillo ancho o una sartén: {x}.|Écrase avec le plat d'un large couteau ou une casserole : {x}.
V|Cut off the top or open lengthwise, and hollow out: {x}.|Snijd de bovenkant eraf of snijd open in de lengte, en hol uit: {x}.|Oben aufschneiden oder längs öffnen und aushöhlen: {x}.|Corta la parte de arriba o abre a lo largo, y vacía: {x}.|Coupe le dessus ou ouvre dans la longueur, et évide : {x}.
D|Drain and rinse: {x}.|Giet af en spoel af: {x}.|Abgießen und abspülen: {x}.|Escurre y enjuaga: {x}.|Égoutte et rince : {x}.
A|Press dry in a clean cloth: {x}.|Druk droog in een schone doek: {x}.|In einem sauberen Tuch trocken drücken: {x}.|Seca presionando en un paño limpio: {x}.|Presse dans un linge propre pour sécher : {x}.
K|Soak in hot water: {x}. {m} min. Then drain.|Week in heet water: {x}. {m} min. Giet dan af.|In heißem Wasser einweichen: {x}. {m} min. Dann abgießen.|Remoja en agua caliente: {x}. {m} min. Luego escurre.|Fais tremper dans l'eau chaude : {x}. {m} min. Puis égoutte.
H|Sprinkle with salt and leave: {x}. {m} min. Then squeeze out the water.|Bestrooi met zout en laat staan: {x}. {m} min. Knijp dan het vocht eruit.|Mit Salz bestreuen und stehen lassen: {x}. {m} min. Dann das Wasser ausdrücken.|Espolvorea con sal y deja reposar: {x}. {m} min. Luego exprime el agua.|Saupoudre de sel et laisse reposer : {x}. {m} min. Puis presse pour enlever l'eau.
M|Mix and leave to take on flavour: {x}. {m} min.|Meng en laat intrekken: {x}. {m} min.|Mischen und ziehen lassen: {x}. {m} min.|Mezcla y deja marinar: {x}. {m} min.|Mélange et laisse mariner : {x}. {m} min.
f|Fry gently in oil until soft: {x}. {m} min.|Fruit zacht in olie: {x}. {m} min.|Sanft in Öl weich braten: {x}. {m} min.|Sofríe a fuego suave en aceite: {x}. {m} min.|Fais revenir doucement dans l'huile : {x}. {m} min.
b|Fry over high heat until brown, stirring now and then: {x}. {m} min.|Bak op hoog vuur bruin en roer af en toe: {x}. {m} min.|Bei starker Hitze braun braten, ab und zu rühren: {x}. {m} min.|Dora a fuego fuerte y remueve de vez en cuando: {x}. {m} min.|Fais dorer à feu vif en remuant de temps en temps : {x}. {m} min.
d|Fry in a shallow layer of hot oil until golden, turning once: {x}. {m} min. Stay with the pan. If oil ever burns, lid on, heat off, never water.|Bak goudbruin in een laagje hete olie en keer één keer: {x}. {m} min. Blijf bij de pan. Vat olie vlam: deksel erop, vuur uit, nooit water.|In einer dünnen Schicht heißem Öl goldbraun braten, einmal wenden: {x}. {m} min. Bleib bei der Pfanne. Brennt das Öl: Deckel drauf, Herd aus, nie Wasser.|Fríe en una capa fina de aceite caliente hasta dorar, dando la vuelta una vez: {x}. {m} min. No te alejes. Si el aceite arde: tapa, fuego apagado, nunca agua.|Fais frire dans une fine couche d'huile chaude jusqu'à doré, en retournant une fois : {x}. {m} min. Reste près de la poêle. Si l'huile s'enflamme : couvercle, feu éteint, jamais d'eau.
i|Stir in and let it smell for a minute: {x}.|Roer erdoor en laat een minuut geuren: {x}.|Einrühren und eine Minute duften lassen: {x}.|Incorpora y deja que suelte aroma un minuto: {x}.|Incorpore et laisse parfumer une minute : {x}.
t|Toast in a dry pan until it smells good: {x}. {m} min.|Rooster in een droge pan tot het lekker ruikt: {x}. {m} min.|In einer trockenen Pfanne rösten, bis es duftet: {x}. {m} min.|Tuesta en una sartén seca hasta que huela bien: {x}. {m} min.|Fais griller dans une poêle sèche jusqu'à ce que ça sente bon : {x}. {m} min.
a|Add: {x}.|Voeg toe: {x}.|Dazugeben: {x}.|Añade: {x}.|Ajoute : {x}.
w|Pour in {w} ml of water.|Schenk er {w} ml water bij.|{w} ml Wasser zugießen.|Vierte {w} ml de agua.|Verse {w} ml d'eau.
m|Let it simmer gently and stir now and then{y}. {m} min.|Laat zacht pruttelen en roer af en toe{y}. {m} min.|Sanft köcheln lassen und ab und zu rühren{y}. {m} min.|Deja cocer a fuego suave y remueve de vez en cuando{y}. {m} min.|Laisse mijoter doucement et remue de temps en temps{y}. {m} min.
l|Lid on, lowest heat, until the water is gone{y}. {m} min.|Deksel erop, laagste stand, tot het water weg is{y}. {m} min.|Deckel drauf, kleinste Hitze, bis das Wasser weg ist{y}. {m} min.|Tapa y deja al mínimo hasta que no quede agua{y}. {m} min.|Couvre et laisse au plus doux jusqu'à absorption de l'eau{y}. {m} min.
L|Rinse, then cook in twice as much water, lid on, lowest heat: {x}. {m} min.|Spoel af en kook in twee keer zoveel water, deksel erop, laagste stand: {x}. {m} min.|Abspülen, dann in doppelt so viel Wasser garen, Deckel drauf, kleinste Hitze: {x}. {m} min.|Enjuaga y cuece en el doble de agua, con tapa y al mínimo: {x}. {m} min.|Rince, puis cuis dans deux fois plus d'eau, couvert, au plus doux : {x}. {m} min.
B|Boil in salted water until done{y}. {m} min. Then drain.|Kook gaar in water met zout{y}. {m} min. Giet dan af.|In Salzwasser gar kochen{y}. {m} min. Dann abgießen.|Cuece en agua con sal hasta que esté listo{y}. {m} min. Luego escurre.|Cuis dans l'eau salée{y}. {m} min. Puis égoutte.
S|Steam until cooked through{y}. {m} min.|Stoom tot het vanbinnen gaar is{y}. {m} min.|Dämpfen, bis es durch ist{y}. {m} min.|Cuece al vapor hasta que esté bien hecho{y}. {m} min.|Cuis à la vapeur jusqu'à cœur{y}. {m} min.
o|Roast in the oven at 220 °C with a little oil and salt, until the edges are brown: {x}. {m} min.|Rooster in de oven op 220 °C met wat olie en zout, tot de randen bruin zijn: {x}. {m} min.|Im Ofen bei 220 °C mit etwas Öl und Salz rösten, bis die Ränder braun sind: {x}. {m} min.|Asa en el horno a 220 °C con un poco de aceite y sal, hasta que se doren los bordes: {x}. {m} min.|Rôtis au four à 220 °C avec un peu d'huile et de sel, jusqu'à ce que les bords brunissent : {x}. {m} min.
O|Bake in the oven at 200 °C until golden{y}. {m} min.|Bak goudbruin in de oven op 200 °C{y}. {m} min.|Im Ofen bei 200 °C goldbraun backen{y}. {m} min.|Hornea a 200 °C hasta dorar{y}. {m} min.|Cuis au four à 200 °C jusqu'à doré{y}. {m} min.
I|Bake as hot as your oven goes, about 250 °C{y}. {m} min.|Bak zo heet als je oven kan, ongeveer 250 °C{y}. {m} min.|So heiß backen, wie dein Ofen kann, etwa 250 °C{y}. {m} min.|Hornea a la máxima temperatura del horno, unos 250 °C{y}. {m} min.|Cuis aussi chaud que ton four le permet, environ 250 °C{y}. {m} min.
G|Char under a very hot grill or in a dry pan until the skin is black and the inside soft: {x}. {m} min. Let it cool and peel.|Blaker onder een hete grill of in een droge pan tot de schil zwart is en de binnenkant zacht: {x}. {m} min. Laat afkoelen en pel.|Unter dem heißen Grill oder in einer trockenen Pfanne rösten, bis die Haut schwarz und das Innere weich ist: {x}. {m} min. Abkühlen lassen und schälen.|Asa bajo el grill muy caliente o en una sartén seca hasta que la piel esté negra y el interior blando: {x}. {m} min. Deja enfriar y pela.|Fais noircir sous le gril très chaud ou dans une poêle sèche, jusqu'à peau noire et cœur tendre : {x}. {m} min. Laisse refroidir et pèle.
u|Blend until smooth: {x}. Let hot things cool a little first.|Pureer glad: {x}. Laat hete dingen eerst wat afkoelen.|Glatt pürieren: {x}. Heißes erst etwas abkühlen lassen.|Tritura hasta que quede fino: {x}. Deja enfriar un poco lo caliente.|Mixe jusqu'à ce que ce soit lisse : {x}. Laisse d'abord tiédir ce qui est chaud.
q|Mash with a fork: {x}.|Prak met een vork: {x}.|Mit einer Gabel zerdrücken: {x}.|Aplasta con un tenedor: {x}.|Écrase à la fourchette : {x}.
x|Mix well: {x}.|Meng goed: {x}.|Gut mischen: {x}.|Mezcla bien: {x}.|Mélange bien : {x}.
N|Thin with water, a little at a time, until it is smooth.|Verdun beetje bij beetje met water, tot het glad is.|Nach und nach mit Wasser verdünnen, bis es glatt ist.|Aclara con agua, poco a poco, hasta que quede liso.|Allonge avec de l'eau, peu à peu, jusqu'à ce que ce soit lisse.
n|Stir well over low heat until it thickens{y}.|Roer goed op laag vuur tot het dikker wordt{y}.|Bei kleiner Hitze gut rühren, bis es dick wird{y}.|Remueve bien a fuego bajo hasta que espese{y}.|Remue bien à feu doux jusqu'à épaississement{y}.
k|Knead into a smooth dough with a pinch of salt and as much water as it needs: {x}. {m} min.|Kneed tot een soepel deeg met een snuf zout en zoveel water als nodig: {x}. {m} min.|Mit einer Prise Salz und so viel Wasser wie nötig zu einem glatten Teig kneten: {x}. {m} min.|Amasa hasta que quede lisa con una pizca de sal y el agua que pida: {x}. {m} min.|Pétris en pâte lisse avec une pincée de sel et l'eau qu'il faut : {x}. {m} min.
r|Let it rest under a cloth. {m} min.|Laat rusten onder een doek. {m} min.|Unter einem Tuch ruhen lassen. {m} min.|Deja reposar bajo un paño. {m} min.|Laisse reposer sous un linge. {m} min.
R|Roll out thinly on a floured board.|Rol dun uit op een plank met bloem.|Auf einem bemehlten Brett dünn ausrollen.|Extiende fino sobre una tabla con harina.|Étale finement sur une planche farinée.
F|Fill with this and close well: {x}.|Vul hiermee en maak goed dicht: {x}.|Damit füllen und gut verschließen: {x}.|Rellena con esto y cierra bien: {x}.|Garnis avec ceci et ferme bien : {x}.
W|Fill and roll up tightly: {x}.|Vul en rol strak op: {x}.|Füllen und fest aufrollen: {x}.|Rellena y enrolla apretado: {x}.|Garnis et roule bien serré : {x}.
Z|Shape into balls or small pieces with wet hands.|Vorm met natte handen balletjes of kleine stukjes.|Mit nassen Händen Bällchen oder kleine Stücke formen.|Forma bolitas o trozos pequeños con las manos mojadas.|Forme des boulettes ou de petits morceaux avec les mains mouillées.
P|Shape into flat cakes and fry in oil until golden. {m} min on each side.|Vorm platte koekjes en bak ze goudbruin in olie. {m} min per kant.|Flache Küchlein formen und in Öl goldbraun braten. {m} min pro Seite.|Forma tortitas planas y dóralas en aceite. {m} min por cada lado.|Forme des galettes plates et fais-les dorer dans l'huile. {m} min de chaque côté.
Q|Pour a thin layer into a hot, oiled pan and turn when the edges come loose. {m} min on each side.|Giet een dunne laag in een hete pan met olie en keer als de randen loslaten. {m} min per kant.|Eine dünne Schicht in eine heiße, geölte Pfanne gießen und wenden, wenn sich der Rand löst. {m} min pro Seite.|Vierte una capa fina en una sartén caliente con aceite y da la vuelta cuando los bordes se suelten. {m} min por cada lado.|Verse une fine couche dans une poêle chaude huilée et retourne quand les bords se décollent. {m} min de chaque côté.
y|Coat all around: {x}.|Wentel rondom: {x}.|Rundum darin wenden: {x}.|Reboza por todos lados: {x}.|Enrobe de tous les côtés : {x}.
X|Spread out in an oiled tin.|Verdeel over een ingevette vorm.|In einer geölten Form verteilen.|Extiende en un molde con aceite.|Étale dans un moule huilé.
Y|Layer in a dish or bowl: {x}.|Leg in lagen in een schaal of kom: {x}.|In eine Form oder Schüssel schichten: {x}.|Pon por capas en una fuente o un cuenco: {x}.|Dispose en couches dans un plat ou un bol : {x}.
J|Pour or spoon over it: {x}.|Schenk of schep eroverheen: {x}.|Darüber gießen oder löffeln: {x}.|Vierte o reparte por encima: {x}.|Verse ou répartis dessus : {x}.
z|Scatter over the top: {x}.|Strooi eroverheen: {x}.|Darüberstreuen: {x}.|Espolvorea por encima: {x}.|Parsème dessus : {x}.
v|Serve with: {x}.|Eet het met: {x}.|Dazu passt: {x}.|Sirve con: {x}.|Sers avec : {x}.
U|Rinse under cold water{y}.|Spoel af onder koud water{y}.|Unter kaltem Wasser abspülen{y}.|Enjuaga con agua fría{y}.|Rince à l'eau froide{y}.
C|Let it cool in the fridge. {m} min.|Laat afkoelen in de koelkast. {m} min.|Im Kühlschrank abkühlen lassen. {m} min.|Deja enfriar en la nevera. {m} min.|Laisse refroidir au frigo. {m} min.
T|Taste. Does it need salt, something sour or a little heat?|Proef. Mist er zout, iets zuurs of wat pit?|Probieren. Fehlt Salz, etwas Saures oder Schärfe?|Prueba. ¿Le falta sal, algo ácido o un poco de picante?|Goûte. Manque-t-il du sel, de l'acide ou un peu de piquant ?
E|Eat it lukewarm or cold. It gets better as it waits.|Eet het lauw of koud. Het wordt lekkerder als het even staat.|Lauwarm oder kalt essen. Es wird besser, wenn es etwas steht.|Cómelo templado o frío. Mejora si reposa.|Mange-le tiède ou froid. C'est meilleur après un peu de repos.
`;
