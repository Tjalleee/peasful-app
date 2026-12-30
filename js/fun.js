// Fun challenges to do with someone. Each one: [days, goal in English, Dutch, German]. A goal is at most 60 characters, because it travels in the invitation.
// Rules: no fasting, no counting, nothing that costs a lot, and always possible to skip a day.
export const FUN = [
  { id: 'play', name: ['Play with colour and taste', 'Spelen met kleur en smaak', 'Spiel mit Farbe und Geschmack'], list: [
    [7, 'A different colour on the plate each day', 'Elke dag een andere kleur op je bord', 'Jeden Tag eine andere Farbe auf dem Teller'],
    [3, 'Eat something you have never tasted', 'Iets eten wat je nog nooit hebt geproefd', 'Etwas essen, das du noch nie probiert hast'],
    [7, 'Make a face out of your lunch', 'Een gezicht maken van je lunch', 'Ein Gesicht aus dem Mittagessen legen'],
    [7, 'Try a new spice every day', 'Elke dag een nieuw kruid proberen', 'Jeden Tag ein neues Gewürz probieren'],
    [3, 'Eat by candlelight, even on a Tuesday', 'Eten bij kaarslicht, ook op dinsdag', 'Bei Kerzenlicht essen, auch am Dienstag'],
    [7, 'Plate it like a painting', 'Je bord opmaken als een schilderij', 'Den Teller wie ein Gemälde anrichten'],
    [3, 'Name every dish like a fancy restaurant', 'Elk gerecht een chique naam geven', 'Jedem Gericht einen feinen Namen geben'],
    [7, 'One crunchy thing in every dinner', 'Iets knapperigs bij elk avondeten', 'Etwas Knuspriges bei jedem Abendessen']] },
  { id: 'world', name: ['Around the world', 'De wereld rond', 'Um die Welt'], list: [
    [7, 'Seven dinners from seven countries', 'Zeven keer avondeten uit zeven landen', 'Sieben Abendessen aus sieben Ländern'],
    [3, 'Three soups from three continents', 'Drie soepen uit drie werelddelen', 'Drei Suppen von drei Kontinenten'],
    [7, 'A new bean dish every day', 'Elke dag een nieuw gerecht met bonen', 'Jeden Tag ein neues Bohnengericht'],
    [7, 'Cook to music from where the dish is from', 'Koken op muziek uit het land van het gerecht', 'Zur Musik aus dem Land des Gerichts kochen'],
    [3, 'Ask someone for a recipe from their home', 'Iemand om een recept van thuis vragen', 'Jemanden nach einem Rezept von zu Hause fragen'],
    [14, 'Learn to say "enjoy your meal" in 14 languages', 'Eet smakelijk leren zeggen in 14 talen', 'Guten Appetit in 14 Sprachen lernen']] },
  { id: 'together', name: ['Better with company', 'Leuker samen', 'Schöner zusammen'], list: [
    [3, 'Cook the same dish, each at home, on a call', 'Hetzelfde koken, elk thuis, al bellend', 'Dasselbe kochen, jeder zu Hause, am Telefon'],
    [7, 'Send each other a photo of dinner', 'Elkaar een foto van je avondeten sturen', 'Einander ein Foto vom Abendessen schicken'],
    [3, 'Cook for someone who never expects it', 'Koken voor iemand die het niet verwacht', 'Für jemanden kochen, der nicht damit rechnet'],
    [7, 'Eat without phones on the table', 'Eten zonder telefoon op tafel', 'Ohne Handy auf dem Tisch essen'],
    [3, 'Swap a box of leftovers', 'Een bakje restjes ruilen', 'Eine Dose Reste tauschen'],
    [7, 'One picks the vegetable, the other the dish', 'De een kiest de groente, de ander het gerecht', 'Einer wählt das Gemüse, der andere das Gericht'],
    [30, 'Eat together once a week', 'Eén keer per week samen eten', 'Einmal pro Woche zusammen essen'],
    [3, 'Take breakfast to someone', 'Iemand ontbijt brengen', 'Jemandem Frühstück bringen']] },
  { id: 'make', name: ['Make it yourself', 'Zelf maken', 'Selbst gemacht'], list: [
    [3, 'Bake bread', 'Brood bakken', 'Brot backen'],
    [3, 'Make your own hummus', 'Zelf hummus maken', 'Hummus selbst machen'],
    [7, 'Pack lunch from home', 'Lunch van huis meenemen', 'Mittagessen von zu Hause mitnehmen'],
    [3, 'Pancakes, three ways', 'Pannenkoeken op drie manieren', 'Pfannkuchen auf drei Arten'],
    [7, 'Pickle something and wait a week', 'Iets inmaken en een week wachten', 'Etwas einlegen und eine Woche warten'],
    [14, 'Keep a sourdough starter alive', 'Een zuurdesem in leven houden', 'Einen Sauerteig am Leben halten'],
    [3, 'Build the best sandwich ever', 'De beste boterham ooit maken', 'Das beste Sandwich aller Zeiten bauen']] },
  { id: 'grow', name: ['From the ground', 'Uit de grond', 'Aus der Erde'], list: [
    [14, 'Grow sprouts on the kitchen counter', 'Kiemen kweken op het aanrecht', 'Sprossen in der Küche ziehen'],
    [30, 'Grow one herb from seed', 'Eén kruid kweken uit zaad', 'Ein Kraut aus Samen ziehen'],
    [7, 'Talk to your plants', 'Praten met je planten', 'Mit deinen Pflanzen reden'],
    [14, 'Regrow a spring onion in water', 'Een bosui opnieuw laten groeien in water', 'Eine Frühlingszwiebel im Wasser nachwachsen lassen'],
    [3, 'Find three things that grow in your street', 'Drie dingen vinden die in je straat groeien', 'Drei Dinge finden, die in deiner Straße wachsen'],
    [3, 'Talk to the person who sells your vegetables', 'Praten met wie jouw groente verkoopt', 'Mit der Person reden, die dein Gemüse verkauft']] },
  { id: 'save', name: ['Nothing to waste', 'Niets weggooien', 'Nichts verschwenden'], list: [
    [7, 'Cook from the back of the cupboard', 'Koken met wat achter in de kast staat', 'Mit dem kochen, was hinten im Schrank steht'],
    [3, 'Soup from everything that is left', 'Soep van alles wat over is', 'Suppe aus allem, was übrig ist'],
    [7, 'Use the whole vegetable, leaves too', 'De hele groente gebruiken, ook het blad', 'Das ganze Gemüse nutzen, auch die Blätter'],
    [7, 'Bring your own bag, box and bottle', 'Je eigen tas, bakje en fles meenemen', 'Eigene Tasche, Dose und Flasche mitnehmen'],
    [3, 'Rescue something from the last-day shelf', 'Iets redden uit het schap van de laatste dag', 'Etwas vom Regal für den letzten Tag retten']] },
];
export const goalOf = (item, lang) => item[{ en: 1, nl: 2, de: 3 }[lang] ?? 1];
export const nameOf = (group, lang) => group.name[{ en: 0, nl: 1, de: 2 }[lang] ?? 0];
