// Facts, things to try and ideas to vote for. The recipes are in js/recipes.js.
// strength: how sure we can be. Facts that don't flatter vegan diets belong here too.
export const FACTS = [
  { t: 'Eating plants is kind to plants too. Of all the calories in the food crops we feed to animals, only about 12% come back to people as meat, milk and eggs.', s: 'University of Minnesota, 2013', u: 'https://iopscience.iop.org/article/10.1088/1748-9326/8/3/034015', k: 'Study of the world\'s most important crops. Grass is not included' },
  { t: 'If crops went straight to people instead of to animals and fuel, the same fields could give up to 70% more food calories.', s: 'University of Minnesota, 2013', u: 'https://iopscience.iop.org/article/10.1088/1748-9326/8/3/034015', k: 'A calculation of what is possible, not a prediction' },
  { t: 'Not all animal feed competes with our food. About 86% of it is grass, leaves, leftovers of crops and other things people don\'t eat.', s: 'Mottet and others, FAO, 2017', u: 'https://research.wur.nl/en/publications/livestock-on-our-plates-or-eating-at-our-table-a-new-analysis-of-', k: 'Measured by weight. A third of the world\'s grain still goes to animals' },
  { t: 'In high-income countries, a vegan diet can cut food costs by up to a third.', s: 'University of Oxford, 2021', u: 'https://www.ox.ac.uk/news/2021-11-11-sustainable-eating-cheaper-and-healthier-oxford-study', k: 'Modelling study of 150 countries' },
  { t: 'In lower-income countries, healthier diets tend to cost more than what people usually eat now.', s: 'World Economic Forum, 2021', u: 'https://www.weforum.org/stories/2021/11/vegan-vegetarian-flexitarian-diets-save-money-new-research/', k: 'Same modelling study' },
  { t: 'A vegan diet needs a source of vitamin B12, such as a supplement.', s: 'German Nutrition Society, 2024', u: 'https://ernaehrungs-umschau.de/fileadmin/Ernaehrungs-Umschau/pdfs/pdf_2024/07_24/EU07_2024_M382_M386.pdf', k: 'Expert position' },
  { t: 'Well-planned vegan diets can meet the nutritional needs of adults.', s: 'Academy of Nutrition and Dietetics, 2025', u: 'https://pubmed.ncbi.nlm.nih.gov/39923894/', k: 'Expert position' },
  { t: 'People asked to bring a friend along still ate clearly less meat three months after a 30-day challenge.', s: 'Faunalytics, on a 2024 study', u: 'https://faunalytics.org/?p=86157', k: 'Trial with 1,213 people' },
  { t: 'Only about one in five new vegans and vegetarians switched overnight. Most took it step by step.', s: 'Faunalytics', u: 'https://faunalytics.org/?p=53787', k: 'Study of 222 people' },
  { t: 'Vegan diets may come with weaker bones and more fractures. The evidence is still weak, but calcium and vitamin D deserve attention.', s: 'German Nutrition Society, 2024', u: 'https://ernaehrungs-umschau.de/fileadmin/Ernaehrungs-Umschau/pdfs/pdf_2024/07_24/EU07_2024_M382_M386.pdf', k: 'Low certainty' },
  { t: 'Dropping VAT on fruit and vegetables and raising it on meat and milk could prevent about 20,000 deaths in Germany.', s: 'Thünen Institute, 2025', u: 'https://idw-online.de/en/news845476', k: 'Modelling study' },
  { t: 'In a study of 55,504 people in the UK, vegan diets caused about 75% less greenhouse gas than diets with a lot of meat.', s: 'University of Oxford, 2023', u: 'https://pubmed.ncbi.nlm.nih.gov/37474804/', k: 'Real diets combined with farm data' },
  { t: 'Vegan diets put about 66% less pressure on wildlife, and used about 54% less water, than diets with a lot of meat.', s: 'University of Oxford, 2023', u: 'https://pubmed.ncbi.nlm.nih.gov/37474804/', k: 'Same study, with a wide margin of uncertainty' },
  { t: 'Without meat and dairy, the world could be fed with about three quarters less farmland.', s: 'University of Oxford, 2018', u: 'https://ora.ox.ac.uk/objects/pubs:854765', k: 'Data from almost 40,000 farms' },
  { t: 'More than 80 billion land animals are killed for food every year. Fish come on top of that.', s: 'Our World in Data', u: 'https://ourworldindata.org/animal-welfare', k: 'Based on UN statistics' },
  { t: 'About three in four farmed land animals live on factory farms.', s: 'Our World in Data', u: 'https://ourworldindata.org/how-many-animals-are-factory-farmed', k: 'Estimate, because few countries count this' },
  { t: 'Farmed animals cause about 12% of the greenhouse gas that comes from people.', s: 'Food and Agriculture Organization, 2023', u: 'https://www.fao.org/newsroom/detail/new-fao-report-maps-pathways-towards-lower-livestock-emissions/', k: 'UN estimate for 2015. Other studies come out higher' },
  { t: 'Farming threatens 24,000 of the 28,000 species that are at risk of extinction.', s: 'UN Environment Programme, 2021', u: 'https://www.unep.org/en/news-and-stories/press-release/our-global-food-system-primary-driver-biodiversity-loss', k: 'All farming together, not only animals' },
  { t: 'Six in ten kilos of wasted food come from homes. On average, that is 79 kg per person every year.', s: 'UN Environment Programme, 2024', u: 'https://www.unep.org/en/news-and-stories/press-release/world-squanders-over-1-billion-meals-day-un-report', k: 'Estimate for 2022' },
  { t: 'At least 1.3 billion people earn a living with farmed animals. A fair change includes them.', s: 'Food and Agriculture Organization', u: 'https://www.fao.org/animal-production', k: 'UN estimate' },
];

// What people can choose from on the "Help decide" screen. Keep in line with PLAN.md.
export const IDEAS = [
  ['recipes', 'Many more recipes'], ['photos', 'Photos with recipes'], ['languages', 'The app in my language'], ['following', 'Follow people and see what they cook'],
  ['open-cookbook', 'One open cookbook for everyone'], ['nearby', 'Meals and actions near me'], ['leftovers', 'Cook with what I have at home'], ['prices', 'Prices and a weekly budget'],
  ['potluck', 'The Potluck: a place to share food, seeds and skills'], ['questions', 'Ask questions and answer each other'], ['restaurants', 'More places to eat out'], ['sync', 'The same data on all my devices'],
];

// Small things to try, in any order, without a deadline. [id, what, where it leads]
export const CHALLENGES = [
  { id: 'firsts', name: 'Five tasty firsts', intro: 'For anyone who is curious. No rules about the rest of your day.', steps: [
    ['first-soup', 'Cook one pot of something warm', 'loved'], ['first-swap', 'Find the plant version of a dish you love', 'cook'],
    ['first-milk', 'Try a plant milk in your coffee, tea or porridge', ''], ['first-out', 'Order something with plants when you eat out', 'eat-out'], ['first-share', 'Let someone else have a taste', '']] },
  { id: 'budget', name: 'Good food, small budget', intro: 'Three days of cooking with one shopping list.', steps: [
    ['budget-plan', 'Plan three days', 'plan'], ['budget-twice', 'Cook once, eat twice', 'plan'], ['budget-have', 'Cook with what you already have', 'home']] },
  { id: 'table', name: 'Bring people together', intro: 'Food tastes better with company.', steps: [
    ['table-recipe', 'Send a friend a recipe', 'cookbook'], ['table-pod', 'Start a pod', 'together'], ['table-open', 'Set a table, big or small', 'new-table']] },
];
