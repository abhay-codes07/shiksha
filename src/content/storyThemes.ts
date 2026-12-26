/** Story starters a child can pick. The story itself is written fresh by Sarvam each time. */
export type StoryTheme = {
  id: string;
  title: string;
  emoji: string;
  color: string;
  /** What we ask the model to write about. */
  prompt: string;
};

export const STORY_THEMES: StoryTheme[] = [
  { id: "jungle", title: "Jungle friends", emoji: "🐒", color: "#1F7A3A", prompt: "animal friends in an Indian jungle helping each other" },
  { id: "festival", title: "Festival day", emoji: "🪔", color: "#C2500A", prompt: "a child celebrating an Indian festival with family" },
  { id: "cricket", title: "Cricket match", emoji: "🏏", color: "#1E62C4", prompt: "children playing a friendly cricket match in their lane" },
  { id: "monsoon", title: "Rainy day", emoji: "🌧️", color: "#0B7A6F", prompt: "a fun first day of monsoon rain and paper boats" },
  { id: "space", title: "Trip to the moon", emoji: "🚀", color: "#5B3DF5", prompt: "a curious child who dreams of flying to the moon" },
  { id: "kindness", title: "A kind deed", emoji: "💛", color: "#C7295F", prompt: "a child who shares their lunch with a new friend at school" },
];
