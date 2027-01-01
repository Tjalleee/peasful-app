// Recipes that people cooked and rated. Two kinds:
// RATED: free for everyone to use, so they are here in full. LOVED: they belong to their makers, so we only link to them.
//
// RATED comes from MyPlate Kitchen, the recipe site of the US Department of Agriculture, which closed in January 2026.
// Only recipes made by the US government itself (its works are public domain, 17 U.S.C. § 105), with at least 3.5 stars and 40 ratings.
// Amounts are turned into metric and made for two people, and the steps are in our own words. `ours` says what we changed or added.
// rated: [stars, number of ratings, who made it, the name of its page on myplate.food]. Read on 31 December 2026.
export const KINDS = { soup: 'Soup and stew', pasta: 'Pasta and noodles', curry: 'Curry', dish: 'More for dinner', sweet: 'Something sweet' };
export const LOVED = [
  ['Best Lentil Soup', 'Cookie and Kate', 4.9, 3987, 'https://cookieandkate.com/best-lentil-soup-recipe/', 'en', 'soup', 'Lentil soup'],
  ['Spicy Black Bean Soup', 'Cookie and Kate', 4.9, 697, 'https://cookieandkate.com/spicy-vegan-black-bean-soup/', 'en', 'soup', 'Spicy black bean soup'],
  ['West African Peanut Soup', 'Cookie and Kate', 4.9, 482, 'https://cookieandkate.com/west-african-peanut-soup/', 'en', 'soup', 'Peanut soup from West Africa'],
  ['Creamy Mushroom and Black Beluga Lentil Stew', 'Rainbow Plant Life', 4.93, 280, 'https://rainbowplantlife.com/creamy-mushroom-and-black-beluga-lentil-stew/', 'en', 'soup', 'Creamy stew with mushrooms and lentils'],
  ['Butternut Squash Chipotle Chili with Avocado', 'Cookie and Kate', 4.9, 253, 'https://cookieandkate.com/butternut-squash-chipotle-chili-with-avocado/', 'en', 'soup', 'Chilli with pumpkin and avocado'],
  ['Easy Vegan Tomato Soup', 'Nora Cooks', 5, 114, 'https://www.noracooks.com/vegan-tomato-soup/', 'en', 'soup', 'Tomato soup'],
  ['10-Ingredient Lentil Bolognese', 'Rainbow Plant Life', 4.96, 1605, 'https://rainbowplantlife.com/10-ingredient-vegan-red-lentil-bolognese/', 'en', 'pasta', 'Pasta with lentil bolognese'],
  ['One-Pot Creamy Mushroom Fusilli', 'Pick Up Limes', 5, 478, 'https://www.pickuplimes.com/recipe/one-pot-creamy-mushroom-pasta-98', 'en', 'pasta', 'Creamy pasta with mushrooms'],
  ['Best Vegan Lasagna', 'Cookie and Kate', 5, 371, 'https://cookieandkate.com/best-vegan-lasagna-recipe/', 'en', 'pasta', 'Lasagne'],
  ['Tuscan Vegan Gnocchi', 'Nora Cooks', 4.96, 146, 'https://www.noracooks.com/vegan-gnocchi/', 'en', 'pasta', 'Gnocchi from Tuscany'],
  ['Vegan Red Lentil Curry', 'Rainbow Plant Life', 4.97, 2889, 'https://rainbowplantlife.com/vegan-red-lentil-curry/', 'en', 'curry', 'Red lentil curry'],
  ['Roasted Cauliflower Lentil Curry', 'Pick Up Limes', 4.9, 322, 'https://www.pickuplimes.com/recipe/roasted-cauliflower-lentil-curry-190', 'en', 'curry', 'Curry with cauliflower and lentils'],
  ['Quick & Easy Red Lentil Dahl', 'Nora Cooks', 4.95, 285, 'https://www.noracooks.com/red-lentil-dahl/', 'en', 'curry', 'Quick red lentil dal'],
  ['Mushroom & Kidney Bean Coconut Curry', 'Pick Up Limes', 4.9, 259, 'https://www.pickuplimes.com/recipe/mushroom-kidney-bean-coconut-curry-640', 'en', 'curry', 'Coconut curry with mushrooms and kidney beans'],
  ['Vegan Dal Makhani', 'Rainbow Plant Life', 4.99, 210, 'https://rainbowplantlife.com/vegan-dal-makhani/', 'en', 'curry', 'Dal makhani, creamy black lentils and beans'],
  ['Curry de garbanzos', 'Danza de Fogones', 5, 49, 'https://danzadefogones.com/curry-de-garbanzos/', 'es', 'curry', 'Chickpea curry'],
  ['Lentejas al curry', 'Danza de Fogones', 4.93, 39, 'https://danzadefogones.com/lentejas-al-curry/', 'es', 'curry', 'Lentils in curry sauce'],
  ['Vegan Crunchwrap Supreme', 'Rainbow Plant Life', 4.99, 244, 'https://rainbowplantlife.com/the-best-vegan-crunchwrap-supreme/', 'en', 'dish', 'Crispy filled tortilla wrap'],
  ['Spicy Garlic Tofu', 'Pick Up Limes', 4.9, 247, 'https://www.pickuplimes.com/recipe/spicy-garlic-tofu-3', 'en', 'dish', 'Spicy tofu with garlic'],
  ['Spicy Sweet Potato and Green Rice Burrito Bowls', 'Cookie and Kate', 4.9, 217, 'https://cookieandkate.com/vegan-sweet-potato-green-rice-burrito-bowls/', 'en', 'dish', 'Rice bowl with sweet potato'],
  ['Marry Me Chickpeas', 'Nora Cooks', 4.97, 188, 'https://www.noracooks.com/marry-me-chickpeas/', 'en', 'dish', 'Creamy chickpeas with tomato'],
  ['One-Bowl Chocolate Chunk Banana Bread', 'Pick Up Limes', 5, 278, 'https://www.pickuplimes.com/recipe/one-bowl-chocolate-banana-bread-273', 'en', 'sweet', 'Banana bread with chocolate'],
  ['Double Chocolate Mug Cake', 'Pick Up Limes', 4.9, 273, 'https://www.pickuplimes.com/recipe/double-chocolate-mug-cake-479', 'en', 'sweet', 'Chocolate cake from a mug'],
  ['Vegan Chocolate Cake', 'Pick Up Limes', 4.9, 237, 'https://www.pickuplimes.com/recipe/easy-vegan-chocolate-cake-74', 'en', 'sweet', 'Chocolate cake'],
  ['Das beste vegane Bananenbrot', 'Bianca Zapatka', 4.98, 68, 'https://biancazapatka.com/de/das-beste-vegane-bananenbrot/', 'de', 'sweet', 'Banana bread'],
];
