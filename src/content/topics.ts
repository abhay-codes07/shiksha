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
    color: "#C2500A",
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
    color: "#1F7A3A",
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
    color: "#9A5B00",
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
    color: "#C7295F",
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
    color: "#5B3DF5",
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
    color: "#1E62C4",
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
    color: "#C22F38",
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
    color: "#0B7A6F",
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
