export const nav = {
  "/": "Home",
  "/our-story": "Our Story",
  "/our-teas": "Our Teas",
  "/tea-journal": "Tea Journal",
  "/wholesale": "Wholesale",
  "/contact": "Contact",
};
export const teas = ["green", "black", "golden", "white", "silver"];
export const articles = [
  "orthodox-tea",
  "ilam",
  "green-tea",
  "green-vs-black",
  "speciality-teas",
  "brewing",
  "storage",
  "choosing-tea",
];
export const teaLink = (key: string) => "/our-teas/" + key + "-tea";
export const postLink = (key: string) => "/tea-journal/" + key;
export type Block = Record<string, string>;
export type Content = Record<string, Block>;
function section(
  label: string,
  title: string,
  body: string,
  image = "",
  alt = "",
  button = "",
): Block {
  return {
    label,
    title,
    body,
    ...(image ? { image: "/" + image + ".webp", alt } : {}),
    ...(button ? { button } : {}),
  };
}
const garden = "Rolling tea gardens in the morning light",
  hills = "Mist between mountain ridges",
  leaf = "Fresh tea leaves",
  brew = "Tea poured into a ceramic cup",
  pick = "Hands gathering tea leaves";
export const defaults: Content = {
  brand: {
    image: "/logo.png",
    alt: "Simana Tea",
    phone: "9852667038",
    email: "info@simanatea.com",
    secondary: "teasimana@gmail.com",
    location: "Ilam, Nepal",
    owner: "Ashok Khatiwada",
    facebook: "https://www.facebook.com/SimanaTea1",
    linkedin: "https://www.linkedin.com/in/ashok-khatiwada-b7824b382/",
  },
  home: {
    ...section(
      "Orthodox tea from Ilam, Nepal",
      "The Character of Ilam,\nin Every Cup.",
      "Discover a thoughtful collection of Nepali orthodox teas, shaped by the hills of Ilam and the art of fine tea.",
      "ilam",
      "A miniature tea garden in a floating porcelain cup, with a waterfall spilling into the hills",
      "Explore Our Teas",
    ),
    secondary: "Our Story",
    tableImage: "/cup.webp",
    tableAlt: "A ceramic bowl of tea with two floating leaves",
    storyImage: "/village.webp",
    storyAlt: "A hilltop village on a floating teapot pouring a waterfall",
    ritualImage: "/moon.webp",
    ritualAlt: "A steaming cup sailing on a tea leaf beneath the moon",
  },
  origin: section(
    "Our story",
    "More Than Tea. A Connection to Its Origin.",
    "In the eastern hills of Nepal, tea gardens follow the curves of the land. Ilam is where our collection begins. Each of our five teas offers a different way to get to know the region.",
    "pick",
    pick,
    "Discover Our Story",
  ),
  collection: section(
    "Our collection",
    "Find Your Tea.",
    "Five varieties. Different expressions. One thoughtful tea collection.",
    "brew",
    brew,
  ),
  craft: section(
    "The craft",
    "The Craft Behind Every Leaf.",
    "How a leaf is handled shapes the cup. Explore how withering, rolling, oxidation and drying can bring out different qualities in tea.",
    "leaf",
    leaf,
    "Learn About Orthodox Tea",
  ),
  story: section(
    "Our story",
    "Every Tea Has an Origin. This Is Ours.",
    "Simana Tea brings together five varieties of orthodox tea from Nepal, rooted in the tea-growing hills of Ilam.",
    "garden",
    garden,
  ),
  region: section(
    "Ilam, Nepal",
    "From the Hills of Ilam, a Tradition Worth Sharing.",
    "A walk through Ilam takes you past rows of tea that climb steep slopes and disappear into mist. The region has helped shape Nepal’s tea culture. We invite you to explore that connection with each cup.",
    "hills",
    hills,
  ),
  founder: section(
    "From the founder",
    "A Journey Rooted in Tea.",
    "At Simana Tea, we want to bring the range of Nepali orthodox tea closer to tea drinkers and business partners. We start with the place, share what makes each tea different and help you find a cup you enjoy.",
    "pick",
    pick,
    "Read Our Story",
  ),
  values: section(
    "Our values",
    "What Guides Our Tea Journey",
    "We celebrate where tea comes from. We make room for the character of each variety, share clear information about the leaves and build lasting relationships with the people who drink and serve our teas.",
  ),
  ritual: section(
    "The daily ritual",
    "A Simple Moment, Made More Meaningful.",
    "Measure your leaves, let them unfurl and enjoy the aroma before your first sip. A small change in the way you brew can reveal something new in a familiar cup.",
    "brew",
    brew,
    "Explore Brewing Tips",
  ),
  wholesale: section(
    "Wholesale & partnerships",
    "Make Room for Nepali Orthodox Tea.",
    "Looking for tea for your shop, café, hotel or distribution business? Tell us about your customers and the varieties you have in mind.",
    "brew",
    brew,
    "Discuss a Partnership",
  ),
  buyers: {
    retail:
      "Choose varieties for your shop and ask about available pack sizes.",
    hospitality:
      "Discuss tea for guest rooms, breakfast service or afternoon tea.",
    cafes: "Find a selection to suit your menu and brewing setup.",
    distribution:
      "Share your destination and volume to discuss possible supply arrangements.",
  },
  steps: {
    measure:
      "Start with fresh water and the amount of leaf suggested for your tea.",
    brew: "Give the leaves space to open. Time the infusion, then strain completely.",
    enjoy:
      "Taste the tea as it cools and adjust the next steep to your liking.",
  },
  contact: section(
    "Contact",
    "Let’s Talk Tea.",
    "Ask about a variety, availability, ordering or a potential partnership. We’d love to hear from you.",
    "leaf",
    leaf,
  ),
  journal: section(
    "Tea Journal",
    "A Little More About Tea.",
    "Explore Ilam, learn about the leaves and find new ways to enjoy your daily cup.",
    "pick",
    pick,
  ),
  closing: section(
    "Simana Tea",
    "Your Next Favourite Cup Starts Here.",
    "Explore the five varieties in our Nepali orthodox tea collection.",
    "",
    "",
    "Explore Our Teas",
  ),
};
const profiles = [
  [
    "Green",
    "Freshness in Its Most Thoughtful Form.",
    "Curious about the lighter side of orthodox tea? Start with green tea. Try a second cup with slightly cooler water and see how the balance changes.",
  ],
  [
    "Black",
    "Depth, Aroma and Character in Every Cup.",
    "For a fuller cup, explore black tea. Smell the warm leaves after brewing and compare their aroma with the tea as it cools.",
  ],
  [
    "Golden",
    "A Golden Expression of Nepali Tea.",
    "Golden tea is an invitation to look closely at the leaf. Ask us about the proportion of tips in the current selection and the colour it brings to the cup.",
  ],
  [
    "White",
    "Delicate by Nature.",
    "Set aside a quiet moment for white tea. Try it plain first, then notice how the aroma develops between the first sip and the last.",
  ],
  [
    "Silver",
    "An Elegant Speciality Selection.",
    "Explore silver tea alongside white tea. Ask about the buds and leaf selection in each, then compare the shape of the leaves once they open.",
  ],
];
teas.forEach((k, i) => {
  const [name, title, body] = profiles[i];
  defaults[k] = {
    ...section(
      name + " Tea",
      title,
      body,
      k,
      "Illustration of loose " + name.toLowerCase() + " tea",
      "Enquire About This Tea",
    ),
    note: [
      "For a fresh, lighter cup to start the day.",
      "For a fuller cup with depth and aroma.",
      "For a closer look at the golden tips.",
      "For a quiet moment with a delicate cup.",
      "For a closer look at the silvery buds.",
    ][i],
    grade: "",
    aroma: "",
    taste: "",
    liquor: "",
    packs: "",
    price: "",
    storage: "",
    brewing: "",
    packImage: "",
    packAlt: "",
    cupImage: "",
    cupAlt: "",
  };
});
const guides = [
  [
    "What Is Orthodox Tea?",
    "Orthodox tea describes a way of making tea that preserves much of the shape of the leaf. Look for twists, folds and tips that open as the tea steeps.",
    "From fresh leaf to dry tea",
    "Withering reduces moisture and softens the leaf. Rolling breaks some cells, bringing the contents into contact with oxygen. The timing of heating and drying helps determine how far oxidation goes. The exact sequence varies by style.",
    "pick",
    pick,
    "green",
    "black",
  ],
  [
    "Ilam and the Story of Nepali Tea",
    "In eastern Nepal, tea gardens trace the contours of Ilam’s hills. The landscape is an introduction to the idea of origin in tea.",
    "Getting to know a place through tea",
    "Try two different styles from the same region. Look at the dry leaves and smell each infusion. What do the two cups share? Ask about the harvest and how each tea was made before drawing conclusions about the influence of place.",
    "hills",
    hills,
    "black",
    "golden",
  ],
  [
    "Getting to Know Nepali Green Tea",
    "Green tea is generally heated early in processing to limit oxidation. The result can vary considerably with the leaves and the way you brew them.",
    "Try a small experiment",
    "Brew two small cups with equal amounts of leaf and water. Let the water cool a little longer for the second cup. Keep the steeping time the same and see which balance you prefer.",
    "leaf",
    leaf,
    "green",
  ],
  [
    "Green Tea or Black Tea?",
    "One important difference is oxidation. Makers typically limit it early for green tea and allow it to progress further for black tea.",
    "Compare the cups",
    "Place the leaves on white saucers and note the contrast. Brew each according to its own directions. Compare aroma, colour, weight on the tongue and the way the flavour lingers.",
    "black",
    "Loose dark tea leaves",
    "green",
    "black",
  ],
  [
    "White, Silver and Golden Tea Explained",
    "These names give you a starting point. White tea usually describes a style of processing, while terms like silver and golden can refer to the appearance of the leaf or buds.",
    "Questions worth asking",
    "Find out which buds and leaves were picked and how they were dried. Ask to see the dry leaf and a brewed cup. Names vary between producers, so compare the actual teas before choosing.",
    "silver",
    "Slender pale tea buds",
    "white",
    "silver",
    "golden",
  ],
  [
    "How to Brew Loose-Leaf Orthodox Tea",
    "Start with fresh water, a clean pot and enough space for the leaves to expand. Follow the directions for your tea when measuring the leaves and heating the water.",
    "Measure, brew, enjoy",
    "Time the infusion and pour it off the leaves completely. If the tea tastes too strong, shorten the next steep. If it feels thin, try a little more leaf. Change one thing at a time so you can repeat the cup you love.",
    "brew",
    brew,
    "green",
    "white",
  ],
  [
    "How to Store Tea and Keep It Fresh",
    "Keep tea away from moisture, sunlight, heat and strong smells. A tightly closed opaque container in a cool cupboard works well.",
    "Small daily habits",
    "Use a dry spoon and close the container before boiling the kettle. Keep it away from the steam of the stove and the aromas of spices and coffee. Label each tea with the date you opened it.",
    "golden",
    "Golden tea leaves",
    "golden",
  ],
  [
    "Choosing Your First Nepali Tea",
    "Begin with the cup you already enjoy. Think about whether you prefer a light infusion or a more pronounced flavour, and when you usually reach for tea.",
    "Build a tasting pair",
    "For contrast, start with green and black tea. For a closer comparison, try white and silver. Record a few words about aroma, texture and finish, and use those notes to choose what to try next.",
    "garden",
    garden,
    "green",
    "black",
    "white",
    "silver",
  ],
];
articles.forEach((k, i) => {
  const [title, body, heading, detail, image, alt, ...related] = guides[i];
  defaults["post-" + k] = {
    ...section("Tea Journal", title, body, image, alt),
    heading,
    detail,
    related: related.join(","),
  };
});
