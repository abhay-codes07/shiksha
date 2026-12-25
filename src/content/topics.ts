/**
 * The whole curriculum lives here as plain data: English words with a picture.
 * Sarvam translates each word into the child's chosen language at runtime,
 * so adding a topic or a language never needs new content to be written.
 */
export type Word = {
  id: string;
  text: string;
  emoji: string;
};

export type Topic = {
  id: string;
  title: string;
  emoji: string;
  color: string;
  words: Word[];
};

function words(topicId: string, entries: [text: string, emoji: string][]): Word[] {
  return entries.map(([text, emoji], index) => ({ id: `${topicId}-${index}`, text, emoji }));
}

export const TOPICS: Topic[] = [
  {
    id: "greetings",
    title: "Say Hello",
    emoji: "👋",
    color: "#FF8A1F",
    words: words("greetings", [
      ["Hello", "👋"],
      ["Thank you", "🙏"],
      ["How are you?", "😊"],
      ["Good morning", "🌅"],
      ["Good night", "🌙"],
      ["Let us play", "⚽"],
      ["I am hungry", "🍽️"],
      ["I love you", "❤️"],
    ]),
  },
  {
    id: "animals",
    title: "Animals",
    emoji: "🐘",
    color: "#2FA84F",
    words: words("animals", [
      ["Dog", "🐶"],
      ["Cat", "🐱"],
      ["Cow", "🐮"],
      ["Elephant", "🐘"],
      ["Lion", "🦁"],
      ["Monkey", "🐵"],
      ["Fish", "🐟"],
      ["Peacock", "🦚"],
    ]),
  },
  {
    id: "fruits",
    title: "Fruits",
    emoji: "🥭",
    color: "#F5A800",
    words: words("fruits", [
      ["Mango", "🥭"],
      ["Banana", "🍌"],
      ["Apple", "🍎"],
      ["Grapes", "🍇"],
      ["Watermelon", "🍉"],
      ["Coconut", "🥥"],
      ["Pineapple", "🍍"],
      ["Lemon", "🍋"],
    ]),
  },
  {
    id: "colors",
    title: "Colours",
    emoji: "🎨",
    color: "#FF5C8A",
    words: words("colors", [
      ["Red colour", "🔴"],
      ["Blue colour", "🔵"],
      ["Green colour", "🟢"],
      ["Yellow colour", "🟡"],
      ["Black colour", "⚫"],
      ["White colour", "⚪"],
      ["Purple colour", "🟣"],
      ["Brown colour", "🟤"],
    ]),
  },
  {
    id: "numbers",
    title: "Numbers",
    emoji: "🔢",
    color: "#7C5CFC",
    words: words("numbers", [
      ["One", "1️⃣"],
      ["Two", "2️⃣"],
      ["Three", "3️⃣"],
      ["Four", "4️⃣"],
      ["Five", "5️⃣"],
      ["Six", "6️⃣"],
      ["Seven", "7️⃣"],
      ["Eight", "8️⃣"],
    ]),
  },
  {
    id: "family",
    title: "My Family",
    emoji: "👨‍👩‍👧",
    color: "#3B9EFF",
    words: words("family", [
      ["Mother", "👩"],
      ["Father", "👨"],
      ["Sister", "👧"],
      ["Brother", "👦"],
      ["Grandmother", "👵"],
      ["Grandfather", "👴"],
      ["Baby", "👶"],
      ["Friend", "🤝"],
    ]),
  },
  {
    id: "food",
    title: "Yummy Food",
    emoji: "🍛",
    color: "#E5484D",
    words: words("food", [
      ["Rice", "🍚"],
      ["Milk", "🥛"],
      ["Water", "💧"],
      ["Bread", "🍞"],
      ["Egg", "🥚"],
      ["Sweet", "🍬"],
      ["Tea", "🍵"],
      ["Ice cream", "🍦"],
    ]),
  },
  {
    id: "nature",
    title: "Nature",
    emoji: "🌳",
    color: "#12B5A6",
    words: words("nature", [
      ["Sun", "☀️"],
      ["Moon", "🌙"],
      ["Star", "⭐"],
      ["Tree", "🌳"],
      ["Flower", "🌸"],
      ["Rain", "🌧️"],
      ["River", "🏞️"],
      ["Mountain", "⛰️"],
    ]),
  },
];

export function getTopic(id: string): Topic | undefined {
  return TOPICS.find((topic) => topic.id === id);
}

export const ALL_WORDS: Word[] = TOPICS.flatMap((topic) => topic.words);
