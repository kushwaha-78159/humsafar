export type StorySettings = {
  wifeName: string;
  husbandName: string;
  heroLine: string;
  letter: string;
  promises: string[];
  relationshipStartDate: string;
};

export type Memory = {
  id: string;
  image: string;
  caption: string;
};

export type StoryBundle = {
  settings: StorySettings;
  memories: Memory[];
  sealed: number[];
};

const DB_NAME = "humsafar-love-story";
const STORE_NAME = "gift";
const RECORD_KEY = "story";

export const defaultSettings: StorySettings = {
  wifeName: "Hema",
  husbandName: "Your husband",
  relationshipStartDate: "2026-09-29",
  heroLine: "And the most beautiful part of this story is you.",
  letter:
    "My dearest,\n\nSometimes I feel that even a lifetime would not be enough to tell you how much you mean to me. Your laughter makes every place feel like home, and having you by my side makes every hard day a little easier.\n\nI choose you every day—in your smile, in your dreams, and in all our little moments. This page is simply a reminder: you are my favorite love story.\n\nAlways yours,",
  promises: [
    "I will listen to all you have to say, with my phone set aside.",
    "We will share the joys and responsibilities of home, together.",
    "I will tell you every day what you mean to me.",
    "Even when we disagree, I will choose respect and gentleness.",
    "I will be your biggest supporter in every dream you follow.",
    "I will make time for tea, laughter, and little dates.",
    "I will be the first to cheer for every one of your wins.",
    "On a hard day, I will ask: what can I do for you?",
    "I will keep trying to understand you, never to change you.",
    "I will hold your hand through every new season and dream.",
    "I will make our story a little more beautiful every day.",
    "Every day, I will choose you again—with all my heart.",
  ],
};

const legacyDefaultPromises = [
  "तुम्हारी बात पूरी सुनूँगा—फोन एक तरफ रखकर।",
  "घर की खुशियाँ और जिम्मेदारियाँ हम मिलकर बाँटेंगे।",
  "हर दिन तुम्हें बताऊँगा कि तुम मेरे लिए क्या मायने रखती हो।",
  "नाराज़गी में भी इज़्ज़त और नरमी नहीं छोड़ूँगा।",
  "तुम्हारे सपनों के लिए तुम्हारा सबसे बड़ा साथी बनूँगा।",
  "चाय, हँसी और छोटी-छोटी डेट्स के लिए वक्त निकालूँगा।",
  "तुम्हारी हर जीत पर सबसे पहले तालियाँ बजाऊँगा।",
  "मुश्किल दिन में पहले पूछूँगा—मैं तुम्हारे लिए क्या कर सकता हूँ?",
  "तुम्हें बदलने नहीं, समझने की कोशिश करूँगा।",
  "हर नए मौसम और हर नए सपने में तुम्हारा हाथ थामूँगा।",
  "हमारी कहानी को रोज़ थोड़ा और खूबसूरत बनाऊँगा।",
  "हर दिन, तुम्हें फिर से चुनूँगा—और पूरे दिल से।",
];

const englishDefaultPromises = defaultSettings.promises;
const legacyDefaultLetter = "मेरी प्यारी,\n\nकभी-कभी लगता है, तुम्हें बताने के लिए पूरी उम्र भी कम पड़ जाएगी कि तुम मेरे लिए कितनी खास हो। तुम्हारी हँसी से घर घर लगता है, और तुम्हारा साथ हर मुश्किल को थोड़ा आसान बना देता है।\n\nमैं हर दिन तुम्हें चुनता हूँ—तुम्हारी मुस्कान में, तुम्हारे सपनों में, हमारी छोटी-छोटी बातों में। यह पन्ना बस एक याद दिलाने के लिए है: तुम मेरी सबसे प्यारी कहानी हो।\n\nहमेशा तुम्हारा,";

export function migrateLegacyHindiDefaults(settings: StorySettings): StorySettings {
  return {
    ...settings,
    wifeName: settings.wifeName === "Meri Jaan" || settings.wifeName === "My Love" ? defaultSettings.wifeName : settings.wifeName,
    husbandName: settings.husbandName === "Tumhara humsafar" ? defaultSettings.husbandName : settings.husbandName,
    heroLine: settings.heroLine === "और इस कहानी का सबसे खूबसूरत हिस्सा—तुम हो।" ? defaultSettings.heroLine : settings.heroLine,
    letter: settings.letter === legacyDefaultLetter ? defaultSettings.letter : settings.letter,
    promises: settings.promises.map((promise) => {
      const index = legacyDefaultPromises.indexOf(promise);
      return index < 0 ? promise : englishDefaultPromises[index];
    }),
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("Browser storage is unavailable"));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open browser storage"));
  });
}

export async function loadStory(): Promise<StoryBundle | null> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const request = transaction.objectStore(STORE_NAME).get(RECORD_KEY);
    request.onsuccess = () => resolve((request.result as StoryBundle | undefined) ?? null);
    request.onerror = () => reject(request.error ?? new Error("Could not read the saved story"));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => database.close();
  });
}

export async function saveStory(bundle: StoryBundle): Promise<void> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(bundle, RECORD_KEY);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error("Could not save the story"));
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error("Saving was cancelled"));
    };
  });
}

export function isStoryBundle(value: unknown): value is StoryBundle {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<StoryBundle>;
  const settings = candidate.settings as (Partial<StorySettings> & { relationshipStartDate?: unknown }) | undefined;
  const storedDate = settings?.relationshipStartDate;
  const dateIsCompatible = storedDate === undefined || storedDate === "" || (
    typeof storedDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(storedDate) &&
    !Number.isNaN(Date.parse(`${storedDate}T12:00:00Z`)) &&
    new Date(`${storedDate}T12:00:00Z`).toISOString().slice(0, 10) === storedDate
  );
  return Boolean(
    settings &&
      typeof settings.wifeName === "string" &&
      typeof settings.husbandName === "string" &&
      typeof settings.heroLine === "string" &&
      typeof settings.letter === "string" &&
      dateIsCompatible &&
      Array.isArray(settings.promises) &&
      settings.promises.every((item) => typeof item === "string") &&
      Array.isArray(candidate.memories) &&
      candidate.memories.every(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.image === "string" &&
          item.image.startsWith("data:image/") &&
          typeof item.caption === "string",
      ) &&
      Array.isArray(candidate.sealed) &&
      candidate.sealed.every((item) => Number.isInteger(item) && item >= 0),
  );
}

export async function imageFileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("This does not appear to be an image file.");
  if (file.size > 18 * 1024 * 1024) throw new Error("Each photo must be smaller than 18 MB.");

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not process this photo.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.84);
}
