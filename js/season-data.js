// How long food keeps, and what is in season. Both come from public sources, so please don't guess here.
// KEEP: FoodKeeper, by the food safety service of the American ministry of agriculture (USDA FSIS), CC0. Read on 1 January 2027.
// id|cupboard or counter|fridge|cupboard once open|fridge once open|freezer. d days, w weeks, m months, y years; ripe: until it is ripe; no: better not; k: cooked; s: in pieces.
export const KEEP = `
onion|1m|2m|||10-12m
red-onion|1m|2m|||10-12m
shallot|1m|2m|||10-12m
spring-onion|1m|1w|||10-12m
garlic|1m|3-14d|||1m
leek||1-2w|||10-12m
carrot||2-3w|||10-12m
parsnip||2-3w|||10-12m
beetroot|1d|1-2w|||6-8m
celery||1-2w|||10-12m
turnip||2w|||8-10m
swede|1w|2-3w|||8-10m
radish||10-14d|||no
potato|1-2m|no|||
sweet-potato|2-3w||||
yam|2-3w||||
cassava|7d|3d|||1-2m
tomato|ripe||||2m
red-pepper||4-14d|||6-8m
aubergine|1d|4-7d|||6-8m
courgette|1-5d|4-5d|||10-12m
cucumber||4-6d|||no
pumpkin|2-3m|3-5m|||
sweetcorn||1-2d|||8m
broccoli||3-5d|||10-12m
cauliflower||3-5d|||10-12m
white-cabbage||1-2w|||10-12m
red-cabbage||1-2w|||10-12m
pointed-cabbage||1-2w|||10-12m
savoy-cabbage||1-2w|||10-12m
brussels-sprouts||3-5d|||10-12m
kale||3-5d|||8-12m
spinach||3-7d|||
chard||1-4d|||10-12m
pak-choi||2-3d|||10-12m
asparagus||3-4d|||5m
artichoke|1-2d|1-2w|||no
green-beans||3-5d|||8m
peas||3-5d|||8m
mangetout||3-5d|||8m
broad-beans||3-5d|||8m
edamame||3-5d|||8m
okra|1d|2-3d|||10-12m
rhubarb||3-7d|||
mushroom||3-7d|||10-12m
oyster-mushroom||3-7d|||10-12m
shiitake||3-7d|||10-12m
king-oyster-mushroom||3-7d|||10-12m
plantain|ripe|3-5d|||10-12m
apple|3w|4-6w|||8mk
pear|ripe|3-5d|||2ms
peach|ripe|3-5d|||2ms
plum|ripe|3-5d|||2ms
apricot|ripe|2-5d|||no
banana|ripe|3d|||2-3m
orange|10d|10-21d|||no
lemon|10d|10-21d|||no
lime|10d|10-21d|||no
grapefruit|10d|10-21d|||no
blackberry||3-6d|||12m
redcurrant||3-6d|||12m
blueberry||1-2w|||8-12m
cherry||7d|||12m
gooseberry||7d|||12m
cranberry||2m|||12m
grape|1d|1w|||1m
date|2m|12m|||1-2y
mango|3-5d|1w|||6-8m
papaya|3-5d|1w|||6-8m
passion-fruit|3-5d|1w|||6-8m
pineapple|ripe|5-7d|||10-12m
kiwi|ripe|3-6d|||no
pomegranate|2-5d|1-3m|||10-12m
avocado|ripe|3-4d|||no
melon|ripe|2w||2-4d|1ms
watermelon|ripe|2w||2-4d|1ms
coconut|1w|2-3w|||no
raisin|6m||1m|6m|
sultana|6m||1m|6m|
basil||7-10d|||1-2m
parsley||7-10d|||1-2m
coriander||7-10d|||1-2m
mint||7-10d|||1-2m
dill||7-10d|||1-2m
chives||7-10d|||1-2m
ginger|2-5d|2-3w|||6m
tamarind|1-3w|6m|||1y
chickpeas|1-2y||1y||
white-beans|1-2y||1y||
black-beans|1-2y||1y||
kidney-beans|1-2y||1y||
pinto-beans|1-2y||1y||
butter-beans|1-2y||1y||
mung-beans|1-2y||1y||
black-eyed-beans|1-2y||1y||
red-lentils|1y||1y||
brown-lentils|1y||1y||
green-lentils|1y||1y||
black-lentils|1y||1y||
split-peas|1y||1y||
rice|2y||1y|6m|
basmati-rice|2y||1y|6m|
brown-rice|1y||1y|6m|
spaghetti|2y||1y||
penne|2y||1y||
quinoa|2-3y||||
firm-tofu||1w|||5m
silken-tofu||1w|||5m
miso||1y|||no
soy-mince|2y||3-4m||
soy-chunks|2y||3-4m||
hummus||||7d|no
soy-drink||||7-10d|
peanut-butter|6-24m||2-3m||
sun-dried-tomato|1y||3-6m|3-6m|
apple-sauce|12-18m||no|7-10d|
walnut|1y||2-9m|4-6m|6-12m
almond|1y||2-9m|4-6m|6-12m
cashew|1y||2-9m|4-6m|6-12m
hazelnut|1y||2-9m|4-6m|6-12m
pistachio|1y||2-9m|4-6m|6-12m
pecan|1y||2-9m|4-6m|6-12m
`;
// SEASONS: the fruit and vegetables calendar of the European Commission, CC BY 4.0. Read on 1 January 2027. climate|season|ingredients
// We kept what we have a page for, and translated the names.
export const SEASONS = `
sea|spring|strawberry apple pear beetroot spinach leek asparagus carrot radish celeriac spring-onion lettuce
sea|summer|gooseberry cherry tomato aubergine cucumber courgette radish asparagus peas sweetcorn
sea|autumn|apple pear beetroot carrot pumpkin kale broccoli cauliflower
sea|winter|apple kale carrot leek white-cabbage
land|spring|kiwi apple pear grapefruit strawberry carrot celery spinach lettuce asparagus broad-beans leek endive
land|summer|apricot peach plum watermelon melon cherry fig tomato artichoke aubergine chard broccoli cucumber courgette green-beans lettuce red-pepper sweetcorn
land|autumn|raspberry apple pear grape endive cauliflower green-beans chard beetroot broccoli pumpkin carrot white-cabbage
land|winter|persimmon orange apple pear grapefruit kiwi endive cauliflower green-beans chard beetroot broccoli pumpkin carrot leek
south|spring|strawberry orange cherry apricot lemon grapefruit pear apple chard artichoke broccoli asparagus spinach peas broad-beans spring-onion leek
south|summer|apricot peach plum watermelon melon fig tomato aubergine courgette cucumber red-pepper radish carrot chard leek lettuce
south|autumn|persimmon apple pear pomegranate grape kiwi endive cauliflower green-beans chard pumpkin beetroot lettuce white-cabbage
south|winter|raspberry strawberry kiwi lemon orange apple pear grapefruit chard artichoke celery broccoli cauliflower pumpkin spinach lettuce
`;
