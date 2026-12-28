export type Word = { id: string; text: string; emoji: string };
export type Topic = { id: string; title: string; emoji: string; color: string; words: Word[] };

/** "Dog 🐶 | Cat 🐱" → words with an id each. */
export function parseWords(id: string, words: string): Word[] {
  return words.split(" | ").map((entry, index) => {
    const gap = entry.lastIndexOf(" ");
    return { id: `${id}-${index}`, text: entry.slice(0, gap), emoji: entry.slice(gap + 1) };
  });
}

/** One lesson. A new word also needs its translations in lessonWords.ts and a picture in public/art. */
function topic(id: string, title: string, emoji: string, color: string, words: string): Topic {
  return { id, title, emoji, color, words: parseWords(id, words) };
}

export const TOPICS: Topic[] = [
  topic("greetings", "Say Hello", "👋", "#C2500A",
    "Hello 👋 | Thank you 🙏 | How are you? 😊 | Good morning 🌅 | Good night 🌙 | Let us play ⚽ | I am hungry 🍽️ | I love you ❤️"),
  topic("animals", "Animals", "🐘", "#1F7A3A",
    "Dog 🐶 | Cat 🐱 | Cow 🐮 | Elephant 🐘 | Lion 🦁 | Monkey 🐵 | Fish 🐟 | Peacock 🦚"),
  topic("fruits", "Fruits", "🥭", "#9A5B00",
    "Mango 🥭 | Banana 🍌 | Apple 🍎 | Grapes 🍇 | Watermelon 🍉 | Coconut 🥥 | Pineapple 🍍 | Lemon 🍋"),
  topic("colors", "Colours", "🎨", "#C7295F",
    "Red colour 🔴 | Blue colour 🔵 | Green colour 🟢 | Yellow colour 🟡 | Black colour ⚫ | White colour ⚪ | Purple colour 🟣 | Brown colour 🟤"),
  topic("numbers", "Numbers", "🔢", "#5B3DF5",
    "One 1️⃣ | Two 2️⃣ | Three 3️⃣ | Four 4️⃣ | Five 5️⃣ | Six 6️⃣ | Seven 7️⃣ | Eight 8️⃣ | Nine 9️⃣ | Ten 🔟"),
  topic("family", "My Family", "👨‍👩‍👧", "#1E62C4",
    "Mother 👩 | Father 👨 | Sister 👧 | Brother 👦 | Grandmother 👵 | Grandfather 👴 | Baby 👶 | Friend 🤝"),
  topic("food", "Yummy Food", "🍛", "#C22F38",
    "Rice 🍚 | Milk 🥛 | Water 💧 | Bread 🍞 | Egg 🥚 | Sweet 🍬 | Tea 🍵 | Ice cream 🍦"),
  topic("nature", "Nature", "🌳", "#0B7A6F",
    "Sun ☀️ | Moon 🌙 | Star ⭐ | Tree 🌳 | Flower 🌸 | Rain 🌧️ | River 🏞️ | Mountain ⛰️"),
];

export const ALL_WORDS = TOPICS.flatMap((topic) => topic.words);
