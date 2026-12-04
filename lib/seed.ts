import { WorldData } from "@/types/world";
import { addDaysToKey, getTodayKey } from "./date";

export const MOTIVATIONAL_QUOTES: { text: string; author: string }[] = [
  {
    text: "Little by little, a little becomes a lot—never rush your blooming season.",
    author: "Diary Note",
  },
  {
    text: "You carry a quiet magic that brightens every room you step into.",
    author: "With Love",
  },
  {
    text: "Romanticize your small daily rituals; they are the poetry of your life.",
    author: "Her Little World",
  },
  {
    text: "Rest when you need to, dream as big as the sky, and stay wonderfully you.",
    author: "Gentle Reminder",
  },
  {
    text: "Every page you write and every goal you chase is shaping a story worth celebrating.",
    author: "Daily Sparkle",
  },
  {
    text: "Soft hearts are the strongest kind—keep glowing at your own gentle pace.",
    author: "Morning Affirmation",
  },
  {
    text: "Today is a blank pastel canvas waiting for your smiles, focus, and tiny victories.",
    author: "Sunshine Note",
  },
];

function createPastelMemorySvg(
  bg1: string,
  bg2: string,
  accent: string,
  title: string,
  emoji: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)" rx="24"/>
    <circle cx="140" cy="120" r="95" fill="${accent}" opacity="0.25"/>
    <circle cx="670" cy="470" r="120" fill="${accent}" opacity="0.22"/>
    <circle cx="400" cy="270" r="115" fill="#ffffff" opacity="0.55"/>
    <text x="400" y="295" font-size="92" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
    <text x="400" y="450" font-family="Georgia, serif" font-size="30" fill="#4A354D" text-anchor="middle" font-weight="600">${title}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function createSeedData(todayKey: string = getTodayKey()): WorldData {
  const yesterday = addDaysToKey(todayKey, -1);
  const twoDaysAgo = addDaysToKey(todayKey, -2);
  const threeDaysAgo = addDaysToKey(todayKey, -3);
  const tomorrow = addDaysToKey(todayKey, 1);
  const nextWeek = addDaysToKey(todayKey, 5);
  const inTenDays = addDaysToKey(todayKey, 10);

  return {
    tasks: [
      {
        id: "task-1",
        title: "Morning skincare & warm cup of tea",
        notes: "Take 15 unhurried minutes before starting the day.",
        priority: "medium",
        category: "Health",
        dueDate: todayKey,
        completed: true,
        createdAt: yesterday,
      },
      {
        id: "task-2",
        title: "Review notes for upcoming chapter",
        notes: "Highlight key formulas and make flashcards.",
        priority: "high",
        category: "Study",
        dueDate: todayKey,
        completed: false,
        createdAt: yesterday,
      },
      {
        id: "task-3",
        title: "Write a little birthday wish in My Journal",
        notes: "Capture how today feels!",
        priority: "low",
        category: "Personal",
        dueDate: todayKey,
        completed: false,
        createdAt: todayKey,
      },
      {
        id: "task-4",
        title: "Organize pastel stationery & desk corner",
        notes: "Fresh pens, fairy lights on.",
        priority: "medium",
        category: "Creative",
        dueDate: tomorrow,
        completed: false,
        createdAt: todayKey,
      },
    ],
    habits: [
      {
        id: "habit-1",
        name: "Drink 8 glasses of water",
        emoji: "💧",
        color: "mint",
        targetPerWeek: 7,
        completedDates: [threeDaysAgo, twoDaysAgo, yesterday],
        createdAt: threeDaysAgo,
      },
      {
        id: "habit-2",
        name: "Read 15 pages for fun",
        emoji: "📖",
        color: "lavender",
        targetPerWeek: 5,
        completedDates: [twoDaysAgo, yesterday, todayKey],
        createdAt: threeDaysAgo,
      },
      {
        id: "habit-3",
        name: "Evening gratitude note",
        emoji: "🌸",
        color: "pink",
        targetPerWeek: 7,
        completedDates: [threeDaysAgo, yesterday],
        createdAt: threeDaysAgo,
      },
      {
        id: "habit-4",
        name: "Gentle stretch or walk",
        emoji: "🦋",
        color: "peach",
        targetPerWeek: 5,
        completedDates: [yesterday],
        createdAt: threeDaysAgo,
      },
    ],
    study: {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      sessionsCompletedToday: 2,
      lastSessionDate: todayKey,
      totalSessionsAllTime: 14,
      activeSubjectId: "subj-1",
      subjects: [
        {
          id: "subj-1",
          name: "Literature & Writing",
          color: "pink",
          targetMinutes: 180,
          completedMinutes: 110,
        },
        {
          id: "subj-2",
          name: "Mathematics",
          color: "lavender",
          targetMinutes: 200,
          completedMinutes: 95,
        },
        {
          id: "subj-3",
          name: "Science & Discovery",
          color: "mint",
          targetMinutes: 150,
          completedMinutes: 75,
        },
      ],
      goals: [
        {
          id: "sgoal-1",
          title: "Complete 2 Pomodoro focus blocks",
          completed: true,
        },
        {
          id: "sgoal-2",
          title: "Summarize today's key topic cleanly",
          completed: false,
        },
      ],
    },
    journal: [
      {
        id: "journal-1",
        title: "A Little Sanctuary Just for Me",
        date: todayKey,
        mood: "grateful",
        content:
          "Opened my birthday gift today and found this cozy corner made just for my thoughts, plans, and dreams. Feeling extra loved and excited to fill these pages with tiny moments that matter.",
        tags: ["birthday", "grateful", "new-beginnings"],
        updatedAt: todayKey,
      },
      {
        id: "journal-2",
        title: "Soft Rain & Lavender Tea",
        date: twoDaysAgo,
        mood: "calm",
        content:
          "Spent the evening listening to rain tapping on the window while sketching in my notebook. Sometimes slowing down is the nicest thing you can gift yourself.",
        tags: ["cozy", "evening"],
        updatedAt: twoDaysAgo,
      },
    ],
    memories: [
      {
        id: "mem-1",
        title: "Golden Hour Giggles",
        description:
          "That unforgettable evening walk with ice cream, endless jokes, and cotton-candy skies.",
        date: twoDaysAgo,
        imageDataUrl: createPastelMemorySvg(
          "#FDE2EC",
          "#E9D8FD",
          "#F472B6",
          "Golden Hour Giggles",
          "🌸"
        ),
        favorite: true,
        createdAt: twoDaysAgo,
      },
      {
        id: "mem-2",
        title: "Cozy Sibling Movie Night",
        description:
          "Blanket fort, popcorn bowls, and laughing way too hard at the same scene twice.",
        date: threeDaysAgo,
        imageDataUrl: createPastelMemorySvg(
          "#EDE9FE",
          "#FCE7F3",
          "#A78BFA",
          "Cozy Movie Night",
          "🎀"
        ),
        favorite: true,
        createdAt: threeDaysAgo,
      },
      {
        id: "mem-3",
        title: "Birthday Sparkle Day",
        description:
          "Celebrating another year of your kindness, laughter, and shining heart.",
        date: todayKey,
        imageDataUrl: createPastelMemorySvg(
          "#FFF1E6",
          "#FCE7F3",
          "#FB923C",
          "Birthday Sparkle Day",
          "🎂"
        ),
        favorite: true,
        createdAt: todayKey,
      },
    ],
    wishlist: [
      {
        id: "wish-1",
        title: "Start a Polaroid scrapbook album",
        description: "Print favorite photos and decorate with pastel stickers.",
        term: "short-term",
        category: "Creative",
        completed: false,
        createdAt: yesterday,
      },
      {
        id: "wish-2",
        title: "Bake homemade strawberry cupcakes",
        description: "With swirled pink buttercream frosting!",
        term: "short-term",
        category: "Little Joys",
        completed: true,
        createdAt: threeDaysAgo,
      },
      {
        id: "wish-3",
        title: "Visit a dreamy cherry blossom garden",
        description: "Take a spring trip and capture every pink petal.",
        term: "long-term",
        category: "Travel",
        completed: false,
        createdAt: twoDaysAgo,
      },
      {
        id: "wish-4",
        title: "Master a creative skill I'm proud of",
        description: "Keep practicing a little bit every week.",
        term: "long-term",
        category: "Milestones",
        completed: false,
        createdAt: yesterday,
      },
    ],
    events: [
      {
        id: "ev-1",
        title: "Tazmim's Birthday Celebration!",
        date: todayKey,
        time: "19:00",
        category: "Birthday",
        notes: "Cake, fairy lights, wishes, and family smiles.",
        isYearly: true,
      },
      {
        id: "ev-2",
        title: "Cozy Café & Bookstore Date",
        date: nextWeek,
        time: "16:30",
        category: "Hangout",
        notes: "Pick out a new novel and iced vanilla latte.",
        isYearly: false,
      },
      {
        id: "ev-3",
        title: "Monthly Goal Check-in",
        date: inTenDays,
        time: "10:00",
        category: "Reminder",
        notes: "Review habits, study wins, and new dreams.",
        isYearly: false,
      },
    ],
    settings: {
      displayName: "Tazmim",
      tagline: "Dream big, sparkle gently, and treasure every tiny moment.",
      birthdayDate: todayKey,
      themePalette: "sakura",
      colorMode: "light",
      soundEnabled: true,
      siblingLetter:
        "Dearest Tazmim,\n\nHappy Birthday to the sweetest sister in the whole world! Watching you grow, smile, chase your dreams, and bring warmth into everyone's life is the greatest joy.\n\nI made this little digital sanctuary just for you—a cozy corner where you can plan your days, celebrate your habits, focus in your study room, tuck away your diary thoughts, and save all your favorite memories.\n\nNo matter how busy life gets, never forget how deeply loved, capable, and special you are. May this new year bring you gentle mornings, proud achievements, endless laughter, and every wish your heart holds.\n\nAlways cheering for you,",
      siblingSignature: "With all my love, your sibling 💕",
    },
  };
}
