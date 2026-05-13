import { db } from ".";
import { vocabulary } from "./schema";

const words: (typeof vocabulary.$inferInsert)[] = [
  // HINDI (hi-IN)
  { languageCode: "hi-IN", word: "नमस्ते", translation: "Hello / Greetings", transliteration: "Namaste", category: "Greetings", difficulty: 1 },
  { languageCode: "hi-IN", word: "धन्यवाद", translation: "Thank you", transliteration: "Dhanyavaad", category: "Greetings", difficulty: 1 },
  { languageCode: "hi-IN", word: "हाँ", translation: "Yes", transliteration: "Haan", category: "Greetings", difficulty: 1 },
  { languageCode: "hi-IN", word: "नहीं", translation: "No", transliteration: "Nahin", category: "Greetings", difficulty: 1 },
  { languageCode: "hi-IN", word: "एक", translation: "One", transliteration: "Ek", category: "Numbers", difficulty: 1 },
  { languageCode: "hi-IN", word: "दो", translation: "Two", transliteration: "Do", category: "Numbers", difficulty: 1 },
  { languageCode: "hi-IN", word: "तीन", translation: "Three", transliteration: "Teen", category: "Numbers", difficulty: 1 },
  { languageCode: "hi-IN", word: "चाय", translation: "Tea", transliteration: "Chai", category: "Food", difficulty: 1 },
  { languageCode: "hi-IN", word: "खाना", translation: "Food / Meal", transliteration: "Khaana", category: "Food", difficulty: 1 },
  { languageCode: "hi-IN", word: "पानी", translation: "Water", transliteration: "Paani", category: "Food", difficulty: 1 },
  { languageCode: "hi-IN", word: "माँ", translation: "Mother", transliteration: "Maa", category: "Family", difficulty: 1 },
  { languageCode: "hi-IN", word: "पिता", translation: "Father", transliteration: "Pita", category: "Family", difficulty: 1 },
  { languageCode: "hi-IN", word: "लाल", translation: "Red", transliteration: "Laal", category: "Colors", difficulty: 1 },
  { languageCode: "hi-IN", word: "नीला", translation: "Blue", transliteration: "Neela", category: "Colors", difficulty: 1 },
  { languageCode: "hi-IN", word: "शुभ प्रभात", translation: "Good morning", transliteration: "Shubh Prabhat", category: "Greetings", difficulty: 2 },

  // TAMIL (ta-IN)
  { languageCode: "ta-IN", word: "வணக்கம்", translation: "Hello / Greetings", transliteration: "Vanakkam", category: "Greetings", difficulty: 1 },
  { languageCode: "ta-IN", word: "நன்றி", translation: "Thank you", transliteration: "Nandri", category: "Greetings", difficulty: 1 },
  { languageCode: "ta-IN", word: "ஆம்", translation: "Yes", transliteration: "Aam", category: "Greetings", difficulty: 1 },
  { languageCode: "ta-IN", word: "இல்லை", translation: "No", transliteration: "Illai", category: "Greetings", difficulty: 1 },
  { languageCode: "ta-IN", word: "ஒன்று", translation: "One", transliteration: "Ondru", category: "Numbers", difficulty: 1 },
  { languageCode: "ta-IN", word: "இரண்டு", translation: "Two", transliteration: "Irandu", category: "Numbers", difficulty: 1 },
  { languageCode: "ta-IN", word: "மூன்று", translation: "Three", transliteration: "Moondru", category: "Numbers", difficulty: 1 },
  { languageCode: "ta-IN", word: "தண்ணீர்", translation: "Water", transliteration: "Thanneer", category: "Food", difficulty: 1 },
  { languageCode: "ta-IN", word: "சாப்பாடு", translation: "Food / Meal", transliteration: "Saappaadu", category: "Food", difficulty: 1 },
  { languageCode: "ta-IN", word: "தாய்", translation: "Mother", transliteration: "Thaai", category: "Family", difficulty: 1 },
  { languageCode: "ta-IN", word: "தந்தை", translation: "Father", transliteration: "Thanthai", category: "Family", difficulty: 1 },
  { languageCode: "ta-IN", word: "சிவப்பு", translation: "Red", transliteration: "Sivappu", category: "Colors", difficulty: 1 },
  { languageCode: "ta-IN", word: "நீலம்", translation: "Blue", transliteration: "Neelam", category: "Colors", difficulty: 1 },
  { languageCode: "ta-IN", word: "காலை வணக்கம்", translation: "Good morning", transliteration: "Kaalai Vanakkam", category: "Greetings", difficulty: 2 },
  { languageCode: "ta-IN", word: "அன்பு", translation: "Love", transliteration: "Anbu", category: "Emotions", difficulty: 1 },

  // TELUGU (te-IN)
  { languageCode: "te-IN", word: "నమస్కారం", translation: "Hello / Greetings", transliteration: "Namaskaram", category: "Greetings", difficulty: 1 },
  { languageCode: "te-IN", word: "ధన్యవాదాలు", translation: "Thank you", transliteration: "Dhanyavaadaalu", category: "Greetings", difficulty: 1 },
  { languageCode: "te-IN", word: "అవును", translation: "Yes", transliteration: "Avunu", category: "Greetings", difficulty: 1 },
  { languageCode: "te-IN", word: "కాదు", translation: "No", transliteration: "Kaadu", category: "Greetings", difficulty: 1 },
  { languageCode: "te-IN", word: "ఒకటి", translation: "One", transliteration: "Okati", category: "Numbers", difficulty: 1 },
  { languageCode: "te-IN", word: "రెండు", translation: "Two", transliteration: "Rendu", category: "Numbers", difficulty: 1 },
  { languageCode: "te-IN", word: "నీళ్ళు", translation: "Water", transliteration: "Neellu", category: "Food", difficulty: 1 },
  { languageCode: "te-IN", word: "అన్నం", translation: "Rice / Food", transliteration: "Annam", category: "Food", difficulty: 1 },
  { languageCode: "te-IN", word: "అమ్మ", translation: "Mother", transliteration: "Amma", category: "Family", difficulty: 1 },
  { languageCode: "te-IN", word: "నాన్న", translation: "Father", transliteration: "Naanna", category: "Family", difficulty: 1 },
  { languageCode: "te-IN", word: "ఎరుపు", translation: "Red", transliteration: "Erupu", category: "Colors", difficulty: 1 },
  { languageCode: "te-IN", word: "నీలం", translation: "Blue", transliteration: "Neelam", category: "Colors", difficulty: 1 },
  { languageCode: "te-IN", word: "ప్రేమ", translation: "Love", transliteration: "Prema", category: "Emotions", difficulty: 1 },
  { languageCode: "te-IN", word: "శుభోదయం", translation: "Good morning", transliteration: "Shubhodayam", category: "Greetings", difficulty: 2 },
  { languageCode: "te-IN", word: "మూడు", translation: "Three", transliteration: "Moodu", category: "Numbers", difficulty: 1 },

  // KANNADA (kn-IN)
  { languageCode: "kn-IN", word: "ನಮಸ್ಕಾರ", translation: "Hello / Greetings", transliteration: "Namaskara", category: "Greetings", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಧನ್ಯವಾದ", translation: "Thank you", transliteration: "Dhanyavaada", category: "Greetings", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಹೌದು", translation: "Yes", transliteration: "Haudu", category: "Greetings", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಇಲ್ಲ", translation: "No", transliteration: "Illa", category: "Greetings", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಒಂದು", translation: "One", transliteration: "Ondu", category: "Numbers", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಎರಡು", translation: "Two", transliteration: "Eradu", category: "Numbers", difficulty: 1 },
  { languageCode: "kn-IN", word: "ನೀರು", translation: "Water", transliteration: "Neeru", category: "Food", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಅಮ್ಮ", translation: "Mother", transliteration: "Amma", category: "Family", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಅಪ್ಪ", translation: "Father", transliteration: "Appa", category: "Family", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಕೆಂಪು", translation: "Red", transliteration: "Kempu", category: "Colors", difficulty: 1 },
  { languageCode: "kn-IN", word: "ನೀಲಿ", translation: "Blue", transliteration: "Neeli", category: "Colors", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಪ್ರೀತಿ", translation: "Love", transliteration: "Preeti", category: "Emotions", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಶುಭೋದಯ", translation: "Good morning", transliteration: "Shubhodaya", category: "Greetings", difficulty: 2 },
  { languageCode: "kn-IN", word: "ಮೂರು", translation: "Three", transliteration: "Mooru", category: "Numbers", difficulty: 1 },
  { languageCode: "kn-IN", word: "ಊಟ", translation: "Meal / Food", transliteration: "Oota", category: "Food", difficulty: 1 },

  // BENGALI (bn-IN)
  { languageCode: "bn-IN", word: "নমস্কার", translation: "Hello / Greetings", transliteration: "Nomoshkar", category: "Greetings", difficulty: 1 },
  { languageCode: "bn-IN", word: "ধন্যবাদ", translation: "Thank you", transliteration: "Dhonnobad", category: "Greetings", difficulty: 1 },
  { languageCode: "bn-IN", word: "হ্যাঁ", translation: "Yes", transliteration: "Hyaa", category: "Greetings", difficulty: 1 },
  { languageCode: "bn-IN", word: "না", translation: "No", transliteration: "Na", category: "Greetings", difficulty: 1 },
  { languageCode: "bn-IN", word: "এক", translation: "One", transliteration: "Ek", category: "Numbers", difficulty: 1 },
  { languageCode: "bn-IN", word: "দুই", translation: "Two", transliteration: "Dui", category: "Numbers", difficulty: 1 },
  { languageCode: "bn-IN", word: "জল", translation: "Water", transliteration: "Jol", category: "Food", difficulty: 1 },
  { languageCode: "bn-IN", word: "ভাত", translation: "Rice / Food", transliteration: "Bhaat", category: "Food", difficulty: 1 },
  { languageCode: "bn-IN", word: "মা", translation: "Mother", transliteration: "Maa", category: "Family", difficulty: 1 },
  { languageCode: "bn-IN", word: "বাবা", translation: "Father", transliteration: "Baaba", category: "Family", difficulty: 1 },
  { languageCode: "bn-IN", word: "লাল", translation: "Red", transliteration: "Laal", category: "Colors", difficulty: 1 },
  { languageCode: "bn-IN", word: "নীল", translation: "Blue", transliteration: "Neel", category: "Colors", difficulty: 1 },
  { languageCode: "bn-IN", word: "ভালোবাসা", translation: "Love", transliteration: "Bhalobasha", category: "Emotions", difficulty: 1 },
  { languageCode: "bn-IN", word: "শুভ সকাল", translation: "Good morning", transliteration: "Shubho Shokal", category: "Greetings", difficulty: 2 },
  { languageCode: "bn-IN", word: "তিন", translation: "Three", transliteration: "Teen", category: "Numbers", difficulty: 1 },

  // MALAYALAM (ml-IN)
  { languageCode: "ml-IN", word: "നമസ്കാരം", translation: "Hello / Greetings", transliteration: "Namaskaram", category: "Greetings", difficulty: 1 },
  { languageCode: "ml-IN", word: "നന്ദി", translation: "Thank you", transliteration: "Nandi", category: "Greetings", difficulty: 1 },
  { languageCode: "ml-IN", word: "അതെ", translation: "Yes", transliteration: "Athe", category: "Greetings", difficulty: 1 },
  { languageCode: "ml-IN", word: "ഇല്ല", translation: "No", transliteration: "Illa", category: "Greetings", difficulty: 1 },
  { languageCode: "ml-IN", word: "ഒന്ന്", translation: "One", transliteration: "Onnu", category: "Numbers", difficulty: 1 },
  { languageCode: "ml-IN", word: "രണ്ട്", translation: "Two", transliteration: "Randu", category: "Numbers", difficulty: 1 },
  { languageCode: "ml-IN", word: "വെള്ളം", translation: "Water", transliteration: "Vellam", category: "Food", difficulty: 1 },
  { languageCode: "ml-IN", word: "ഭക്ഷണം", translation: "Food", transliteration: "Bhakshanam", category: "Food", difficulty: 1 },
  { languageCode: "ml-IN", word: "അമ്മ", translation: "Mother", transliteration: "Amma", category: "Family", difficulty: 1 },
  { languageCode: "ml-IN", word: "അച്ഛൻ", translation: "Father", transliteration: "Acchan", category: "Family", difficulty: 1 },
  { languageCode: "ml-IN", word: "ചുവപ്പ്", translation: "Red", transliteration: "Chuvappu", category: "Colors", difficulty: 1 },
  { languageCode: "ml-IN", word: "നീല", translation: "Blue", transliteration: "Neela", category: "Colors", difficulty: 1 },
  { languageCode: "ml-IN", word: "സ്നേഹം", translation: "Love", transliteration: "Sneham", category: "Emotions", difficulty: 1 },
  { languageCode: "ml-IN", word: "ശുഭപ്രഭാതം", translation: "Good morning", transliteration: "Shubhaprabhaatam", category: "Greetings", difficulty: 2 },
  { languageCode: "ml-IN", word: "മൂന്ന്", translation: "Three", transliteration: "Moonnu", category: "Numbers", difficulty: 1 },

  // MARATHI (mr-IN)
  { languageCode: "mr-IN", word: "नमस्कार", translation: "Hello / Greetings", transliteration: "Namaskar", category: "Greetings", difficulty: 1 },
  { languageCode: "mr-IN", word: "धन्यवाद", translation: "Thank you", transliteration: "Dhanyavaad", category: "Greetings", difficulty: 1 },
  { languageCode: "mr-IN", word: "हो", translation: "Yes", transliteration: "Ho", category: "Greetings", difficulty: 1 },
  { languageCode: "mr-IN", word: "नाही", translation: "No", transliteration: "Naahi", category: "Greetings", difficulty: 1 },
  { languageCode: "mr-IN", word: "एक", translation: "One", transliteration: "Ek", category: "Numbers", difficulty: 1 },
  { languageCode: "mr-IN", word: "दोन", translation: "Two", transliteration: "Don", category: "Numbers", difficulty: 1 },
  { languageCode: "mr-IN", word: "पाणी", translation: "Water", transliteration: "Paani", category: "Food", difficulty: 1 },
  { languageCode: "mr-IN", word: "जेवण", translation: "Meal / Food", transliteration: "Jevan", category: "Food", difficulty: 1 },
  { languageCode: "mr-IN", word: "आई", translation: "Mother", transliteration: "Aai", category: "Family", difficulty: 1 },
  { languageCode: "mr-IN", word: "बाबा", translation: "Father", transliteration: "Baaba", category: "Family", difficulty: 1 },
  { languageCode: "mr-IN", word: "लाल", translation: "Red", transliteration: "Laal", category: "Colors", difficulty: 1 },
  { languageCode: "mr-IN", word: "निळा", translation: "Blue", transliteration: "Nila", category: "Colors", difficulty: 1 },
  { languageCode: "mr-IN", word: "प्रेम", translation: "Love", transliteration: "Prem", category: "Emotions", difficulty: 1 },
  { languageCode: "mr-IN", word: "शुभ प्रभात", translation: "Good morning", transliteration: "Shubh Prabhaat", category: "Greetings", difficulty: 2 },
  { languageCode: "mr-IN", word: "तीन", translation: "Three", transliteration: "Teen", category: "Numbers", difficulty: 1 },

  // GUJARATI (gu-IN)
  { languageCode: "gu-IN", word: "નમસ્તે", translation: "Hello / Greetings", transliteration: "Namaste", category: "Greetings", difficulty: 1 },
  { languageCode: "gu-IN", word: "આભાર", translation: "Thank you", transliteration: "Aabhar", category: "Greetings", difficulty: 1 },
  { languageCode: "gu-IN", word: "હા", translation: "Yes", transliteration: "Haa", category: "Greetings", difficulty: 1 },
  { languageCode: "gu-IN", word: "ના", translation: "No", transliteration: "Naa", category: "Greetings", difficulty: 1 },
  { languageCode: "gu-IN", word: "એક", translation: "One", transliteration: "Ek", category: "Numbers", difficulty: 1 },
  { languageCode: "gu-IN", word: "બે", translation: "Two", transliteration: "Be", category: "Numbers", difficulty: 1 },
  { languageCode: "gu-IN", word: "પાણી", translation: "Water", transliteration: "Paani", category: "Food", difficulty: 1 },
  { languageCode: "gu-IN", word: "ભોજન", translation: "Food / Meal", transliteration: "Bhojan", category: "Food", difficulty: 1 },
  { languageCode: "gu-IN", word: "મા", translation: "Mother", transliteration: "Maa", category: "Family", difficulty: 1 },
  { languageCode: "gu-IN", word: "પિતા", translation: "Father", transliteration: "Pita", category: "Family", difficulty: 1 },
  { languageCode: "gu-IN", word: "લાલ", translation: "Red", transliteration: "Laal", category: "Colors", difficulty: 1 },
  { languageCode: "gu-IN", word: "વાદળી", translation: "Blue", transliteration: "Vaadali", category: "Colors", difficulty: 1 },
  { languageCode: "gu-IN", word: "પ્રેમ", translation: "Love", transliteration: "Prem", category: "Emotions", difficulty: 1 },
  { languageCode: "gu-IN", word: "સુ-પ્રભાત", translation: "Good morning", transliteration: "Su-Prabhaata", category: "Greetings", difficulty: 2 },
  { languageCode: "gu-IN", word: "ત્રણ", translation: "Three", transliteration: "Tran", category: "Numbers", difficulty: 1 },

  // PUNJABI (pa-IN)
  { languageCode: "pa-IN", word: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ", translation: "Hello (Sikh greeting)", transliteration: "Sat Sri Akal", category: "Greetings", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਧੰਨਵਾਦ", translation: "Thank you", transliteration: "Dhannvaad", category: "Greetings", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਹਾਂ", translation: "Yes", transliteration: "Haan", category: "Greetings", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਨਹੀਂ", translation: "No", transliteration: "Nahin", category: "Greetings", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਇੱਕ", translation: "One", transliteration: "Ikk", category: "Numbers", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਦੋ", translation: "Two", transliteration: "Do", category: "Numbers", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਪਾਣੀ", translation: "Water", transliteration: "Paani", category: "Food", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਖਾਣਾ", translation: "Food / Meal", transliteration: "Khaana", category: "Food", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਮਾਂ", translation: "Mother", transliteration: "Maa", category: "Family", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਪਿਤਾ", translation: "Father", transliteration: "Pita", category: "Family", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਲਾਲ", translation: "Red", transliteration: "Laal", category: "Colors", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਨੀਲਾ", translation: "Blue", transliteration: "Neela", category: "Colors", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਪਿਆਰ", translation: "Love", transliteration: "Pyaar", category: "Emotions", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਸਤਿ", translation: "Truth / Greetings", transliteration: "Sati", category: "Greetings", difficulty: 1 },
  { languageCode: "pa-IN", word: "ਤਿੰਨ", translation: "Three", transliteration: "Tinn", category: "Numbers", difficulty: 1 },

  // SANSKRIT (sa-IN)
  { languageCode: "sa-IN", word: "नमस्ते", translation: "Greetings / I bow to you", transliteration: "Namaste", category: "Greetings", difficulty: 1 },
  { languageCode: "sa-IN", word: "धन्यवादः", translation: "Thank you", transliteration: "Dhanyavaadah", category: "Greetings", difficulty: 1 },
  { languageCode: "sa-IN", word: "आम्", translation: "Yes", transliteration: "Aam", category: "Greetings", difficulty: 1 },
  { languageCode: "sa-IN", word: "न", translation: "No", transliteration: "Na", category: "Greetings", difficulty: 1 },
  { languageCode: "sa-IN", word: "एकम्", translation: "One", transliteration: "Ekam", category: "Numbers", difficulty: 1 },
  { languageCode: "sa-IN", word: "द्वे", translation: "Two", transliteration: "Dve", category: "Numbers", difficulty: 1 },
  { languageCode: "sa-IN", word: "जलम्", translation: "Water", transliteration: "Jalam", category: "Food", difficulty: 1 },
  { languageCode: "sa-IN", word: "अन्नम्", translation: "Food / Grain", transliteration: "Annam", category: "Food", difficulty: 1 },
  { languageCode: "sa-IN", word: "माता", translation: "Mother", transliteration: "Maata", category: "Family", difficulty: 1 },
  { languageCode: "sa-IN", word: "पिता", translation: "Father", transliteration: "Pita", category: "Family", difficulty: 1 },
  { languageCode: "sa-IN", word: "रक्तवर्णः", translation: "Red", transliteration: "Raktavarṇaḥ", category: "Colors", difficulty: 2 },
  { languageCode: "sa-IN", word: "नीलः", translation: "Blue", transliteration: "Neelaḥ", category: "Colors", difficulty: 1 },
  { languageCode: "sa-IN", word: "प्रेम", translation: "Love", transliteration: "Prema", category: "Emotions", difficulty: 1 },
  { languageCode: "sa-IN", word: "शुभ प्रभातम्", translation: "Good morning", transliteration: "Shubha Prabhaatam", category: "Greetings", difficulty: 2 },
  { languageCode: "sa-IN", word: "त्रीणि", translation: "Three", transliteration: "Treeni", category: "Numbers", difficulty: 1 },
];

async function seed() {
  console.log("Seeding vocabulary...");
  // Check if already seeded
  const existing = await db.select().from(vocabulary).limit(1);
  if (existing.length > 0) {
    console.log("Already seeded, skipping.");
    return;
  }
  await db.insert(vocabulary).values(words);
  console.log(`Seeded ${words.length} vocabulary words.`);
}

seed().catch(console.error);
