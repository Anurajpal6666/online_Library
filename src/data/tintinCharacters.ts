export interface TintinCharacter {
  slug: string;
  name: string;
  role: string;
  bgColor: string;
  accentColor: string;
  firstAppearance: string;
  catchphrase?: string;
  bio: string;
  traits: string[];
  /** Optional portrait image URL if you upload custom artwork later */
  imageUrl?: string | null;
}

export const TINTIN_CHARACTERS: TintinCharacter[] = [
  {
    slug: "thomson-and-thompson",
    name: "Thomson & Thompson",
    role: "Inseparable Detectives",
    bgColor: "#E63229",
    accentColor: "#1a1a1a",
    firstAppearance: "Cigars of the Pharaoh (1934)",
    catchphrase: "To be precise...",
    bio: "Identical in bowler hats, walking sticks, and spectacularly misplaced confidence, Thomson and Thompson are two well-meaning detectives whose sole distinguishing feature is the shape of their moustaches. Despite frequent pratfalls, they remain loyal friends to Tintin.",
    traits: ["Bowler hats", "Moustache twins", "Master of disguises (poorly)"],
  },
  {
    slug: "captain-haddock",
    name: "Captain Haddock",
    role: "Merchant Marine Captain",
    bgColor: "#007D6E",
    accentColor: "#f2c94c",
    firstAppearance: "The Crab with the Golden Claws (1941)",
    catchphrase: "Billions of blue blistering barnacles!",
    bio: "Hot-tempered, big-hearted, and endlessly creative with maritime exclamations, Captain Archibald Haddock is Tintin's closest companion and the proud master of Marlinspike Hall. Beneath his gruff exterior lies unshakable loyalty and courage.",
    traits: ["Marlinspike Hall", "Briar pipe", "Legendary sea curses"],
  },
  {
    slug: "tintin",
    name: "Tintin",
    role: "Intrepid Young Reporter",
    bgColor: "#A9D6F0",
    accentColor: "#f39c12",
    firstAppearance: "Tintin in the Land of the Soviets (1929)",
    bio: "Resourceful, observant, and endlessly curious, Tintin travels the globe investigating mysteries and standing up for justice. With his trademark quiff and unwavering calm under pressure, he turns every assignment into an unforgettable expedition.",
    traits: ["Investigative journalist", "Fearless traveller", "Loyal friend"],
    imageUrl: "/images/tintin-logo.png",
  },
  {
    slug: "snowy",
    name: "Snowy",
    role: "Faithful Wire Fox Terrier",
    bgColor: "#F39237",
    accentColor: "#ffffff",
    firstAppearance: "Tintin in the Land of the Soviets (1929)",
    bio: "Smart, expressive, and fiercely devoted to Tintin, Snowy has saved his master from countless tight spots. He loves a good bone, dislikes spiders, and always offers the sharpest unspoken commentary on every adventure.",
    traits: ["Brave companion", "Loves bones", "Sharp instincts"],
  },
  {
    slug: "jolyon-wagg",
    name: "Jolyon Wagg",
    role: "Over-Enthusiastic Insurance Salesman",
    bgColor: "#6E8716",
    accentColor: "#f7e07f",
    firstAppearance: "The Calculus Affair (1956)",
    catchphrase: "Just like my Uncle Anatole!",
    bio: "Cheerful, oblivious, and impossible to get rid of, Jolyon Wagg of the Rock Bottom Insurance Company drops in on Marlinspike Hall at the most inconvenient moments — much to Captain Haddock's unending exasperation.",
    traits: ["Rock Bottom Insurance", "Uncle Anatole stories", "Uninvited guest"],
  },
  {
    slug: "bianca-castafiore",
    name: "Bianca Castafiore",
    role: "The Milanese Nightingale",
    bgColor: "#C4960E",
    accentColor: "#8b1e3f",
    firstAppearance: "King Ottokar's Sceptre (1939)",
    catchphrase: "Ah! My beauty past compare...",
    bio: "World-famous opera diva Bianca Castafiore commands every room with her glass-shattering Jewel Song and affectionate inability to remember Captain Haddock's actual name (often calling him Paddock, Hammock, or Harrock).",
    traits: ["Opera diva", "The Jewel Song", "Emerald collector"],
  },
  {
    slug: "professor-calculus",
    name: "Professor Calculus",
    role: "Brilliant Absent-Minded Inventor",
    bgColor: "#E94B25",
    accentColor: "#2d6a4f",
    firstAppearance: "Red Rackham's Treasure (1944)",
    catchphrase: "A little further to the west!",
    bio: "Cuthbert Calculus is a gentle genius behind shark submarines, moon rockets, and ultrasonic inventions. Hard of hearing yet insistent he is only slightly deaf in one ear, he relies on his trusty pendulum and sparks hilarious misunderstandings.",
    traits: ["Pendulum dowsing", "Moon rocket designer", "Gentle genius"],
  },
  {
    slug: "roberto-rastapopoulos",
    name: "Rastapopoulos",
    role: "Mastermind Villain",
    bgColor: "#9E2B25",
    accentColor: "#e6c79c",
    firstAppearance: "Cigars of the Pharaoh (1934)",
    bio: "Posing as a wealthy film mogul while secretly orchestrating global criminal schemes, Roberto Rastapopoulos is Tintin's most recurring adversary — theatrical, ruthless, and constantly outwitted by the young reporter.",
    traits: ["Film tycoon cover", "Scheming antagonist", "Dramatic escapes"],
  },
  {
    slug: "general-alcazar",
    name: "General Alcazar",
    role: "Leader of San Theodoros",
    bgColor: "#C2621A",
    accentColor: "#f3e5ab",
    firstAppearance: "The Broken Ear (1937)",
    bio: "Fiery, theatrical, and locked in an endless political rivalry with General Tapioca over San Theodoros, General Alcazar also briefly tours Europe as a knife-thrower named Ramon Zarate.",
    traits: ["San Theodoros", "Knife-thrower", "Chess enthusiast"],
  },
  {
    slug: "nestor",
    name: "Nestor",
    role: "Butler of Marlinspike Hall",
    bgColor: "#0D93B5",
    accentColor: "#ffffff",
    firstAppearance: "The Secret of the Unicorn (1943)",
    bio: "Composed, dignified, and endlessly patient, Nestor keeps Marlinspike Hall running smoothly through every explosion, surprise visit, and international crisis Captain Haddock and Professor Calculus bring home.",
    traits: ["Impeccable manners", "Marlinspike Hall", "Unflappable calm"],
  },
  {
    slug: "rascar-capac",
    name: "Rascar Capac",
    role: "The Incan Mummy",
    bgColor: "#093138",
    accentColor: "#e09f3e",
    firstAppearance: "The Seven Crystal Balls (1948)",
    bio: "An ancient Incan mummy brought back by the Sanders-Hardiman expedition, Rascar Capac haunts the dreams of the explorers and stands as one of the most atmospheric mysteries in the entire series.",
    traits: ["Seven Crystal Balls", "Incan mystery", "Unforgettable suspense"],
  },
  {
    slug: "chang-chong-chen",
    name: "Chang Chong-Chen",
    role: "Tintin's Dear Friend",
    bgColor: "#7B7D9E",
    accentColor: "#f7f5f0",
    firstAppearance: "The Blue Lotus (1936)",
    bio: "Rescued by Tintin from a flooded river in China, young Chang becomes one of Tintin's truest friends. Their bond later drives Tintin's deeply moving journey across the Himalayas in Tintin in Tibet.",
    traits: ["The Blue Lotus", "Tintin in Tibet", "True friendship"],
  },
];

export const MORE_CHARACTERS_AZ: { name: string; note: string }[] = [
  { name: "Abdullah", note: "Mischievous son of the Emir of Khemed" },
  { name: "Allan Thompson", note: "Rastapopoulos's ruthless first mate" },
  { name: "Ben Kalish Ezab", note: "Emir of Khemed" },
  { name: "Dr. J.W. Müller", note: "Villainous mastermind from The Black Island" },
  { name: "Frank Wolff", note: "Engineer aboard the Moon rocket" },
  { name: "Igor Wagner", note: "Bianca Castafiore's reluctant pianist" },
  { name: "Oliveira da Figueira", note: "Charming Portuguese merchant and ally" },
  { name: "Piotr Skut", note: "One-eyed Estonian pilot and friend" },
  { name: "Seraphin Lampion", note: "French name of Jolyon Wagg" },
  { name: "Zorrino", note: "Young orange seller who guides Tintin in Peru" },
];
