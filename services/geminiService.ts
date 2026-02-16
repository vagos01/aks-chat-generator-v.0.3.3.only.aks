
import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, Streamer, GroundingSource } from '../types';
import { GENDER_MALE, GENDER_FEMALE, GENDER_UNKNOWN } from '../constants';

// Define and export QuotaExceededError to be used in App.tsx
export class QuotaExceededError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuotaExceededError';
  }
}

/**
 * Creates a fresh instance of GoogleGenAI using the current API key from process.env.
 * Creating a new instance ensures we use the most up-to-date key from the AI Studio dialog.
 */
const getAIClient = (): GoogleGenAI => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Utility to sleep for a given duration.
 */
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Executes an AI task with exponential backoff retry logic to handle 429 errors.
 */
const callWithRetry = async <T>(task: () => Promise<T>, maxRetries: number = 6): Promise<T> => {
    let lastError: any;
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await task();
        } catch (error: any) {
            lastError = error;
            const msg = error.message?.toLowerCase() || '';
            const isQuota = msg.includes('429') || msg.includes('quota') || msg.includes('limit') || msg.includes('exhausted');
            
            if (isQuota && i < maxRetries - 1) {
                // Wait longer for each retry: 2s, 4s, 8s, 16s...
                const waitTime = Math.pow(2, i + 1) * 1000;
                console.warn(`Quota exceeded or rate limit hit. Retrying in ${waitTime}ms... (Attempt ${i + 1}/${maxRetries})`);
                await sleep(waitTime);
                continue;
            }
            throw error;
        }
    }
    throw lastError;
};

// Classical Arabic (Fusha) Phrases Database - CLEANED
const CLASSICAL_ARABIC_DATABASE = `
أهلاً بك يا {user}
بث رائع جداً
!slots 66
!roulette black 6
!roulette red 10
!discord
!points
!watchtime
أنت مبدع حقاً {if male}
أنت مبدعة حقاً {if female}
استمر في هذا التألق
لعب أسطوري بكل معنى الكلمة
يا بطل {if male}
يا بطلة {if female}
أخي العزيز {if male}
أختي العزيزة {if female}
بالتوفيق لك دائماً
أفضل صانع محتوى في كيك
ما شاء الله على هذا المستوى
تركيز عالٍ جداً
هذا هو اللعب المحترف
أنت الأفضل بلا منازع
تحية لك من القلب
نحن معك دائماً
بث ممتع ومفيد
واصل إبداعك
كل الدعم لك
مستوى عالمي
أحسنت القول والعمل
شكراً على هذا البث المميز
ننتظرك في البث القادم
تصبحون على خير جميعاً
كان هذا البث استثنائياً
بارك الله فيك 
أنت أسطورة حقيقية
برافو على هذا المجهود
أتمنى لك الوصول للقمة
البث القادم سيكون أفضل بإذن الله
شكراً على وقتك الجميل
أنت فخر لنا جميعاً
تحية لكل المتابعين
لنتقدم للأمام
لا تستسلم أبداً
أنت تستحق كل النجاح
موفق في كل خطواتك
عمل رائع جداً
لقطة احترافية
ما هذا الذكاء في اللعب
أذهلتنا جميعاً
أنت الملك في هذا المجال
لا يوجد مثلك
كل الاحترام والتقدير
`;

// Moroccan Phrases Database - CLEANED
const MOROCCAN_DARIJA_DATABASE = `
Wach Wach {user}
Ghbourat hadi {user}
!slots 66
!roulette black 6
!roulette red 10
!discord
!points
!watchtime
{if male}Nadiiii
{if female}Naaaaaadiya
{if male}Khouya
{if female}Khti
Allah m3ak
Lkhout hojoum kamlin fchat
Tbarkellah 3lik, l7odour dima
Nari 3la la3ba
chouf skillet a {user}
Ma chaa Allah 3lik
Hada howa lmousstawa li bghina
No ra7ma
Focus, Your the best
Dakchi 3ndk n9i, tbarkellah
Lmaster dyal lgame
Drari, choufou o t3llmou mn {user}
Khdem o matchoufch mourak
L3azz bik
Smiya khal3ahom.
Ghadi nwasslo ldakchi li tmmniti
Sber o lkhir jay
LMaghrib kamel m3ak
Khlik dima positive
Lisstimrariya hiya sir dnja7
Kantfarjou fik o kanstafdou
Lbest f Kick
Kolchi m3ak, lfamilia kbira
L3azz!
Lhiyba
Khatir a {user}
Allah Allah
Dakchi naddi
Pro player
Da7iya jdid f tri9
Chwiya dra7ma
Dakchi 3ndk f f demm
Ma chaa Allah 3la had t7arokat
vibe Pls
Clap
hado bghaw idiro fiha wa3rin ?
diti lihom rez9 Kamel hhhh
Rah bgha ihreb chdouuuuh!
Hada match wala l3id lkbir?
lmote dyal da7k
Legend!
Go Go Go!
L3azz!
Khatir hadchi!
{if male}khouna
{if female}khtna
Kol nhar ljadid m3ak
Rak derti blasstk f kick
Lgame jay f tri9
Rak ghadi twelli ra9m 1 f lMaghrib
siyed hrab 3la lkhayyal
rak bzaf
Kan7abbok bzaf
Bravo 3la had lenergy dima
Kanstafdou mennak bzaf f le3b
Allah inwrek
Live kan naddi, bravo!
Kantsnaw live d ghdda
Merci 3la had lferja lwa3ra
Allah i7fdek lina
Ghadi ntla9aw f live jay inshAllah
Tsb7ou 3la khir, o dima pro
Bravo 3la had moujhoudat kamla
Live d lyoum kan f lmousstawa
Kanshaj3ok dima, mat7bssch
Bravo 3la had rou7 riyadiya
Rak legend f tri9
Allah m3ak
wlh had move deserv
chno adir lina lyoum
amazing
You are the best
stream
Lets go
Vamos vamos
So good
You are always the best
`;

// Algerian Phrases Database - CLEANED
const ALGERIAN_DARIJA_DATABASE = `
Wach kho {user}
Sahit {user}
!slots 66
!roulette black 6
!roulette red 10
!discord
!points
!watchtime
{if male}Nadiiii
{if female}Naaaaaadiya
{if male}Khouya
{if female}Khti
Haya kho lets go
Nta wa3er bezaf
Fort bezaf had lgame
Makach kifek
L'ambiance rahi nadiya lyoum
Chouf skillet dyalo
Ma chaa Allah 3lik
Hada howa lmousstawa li n7ebbouh
no ra7ma dima
Focus ya khayi
Dakchi n9i, tbarkellah
L'Algérie kamla m3ak
Khdem o matchoufch wra ktafek
L3azz bik
Smiytk rahy khal3athom
Hadi lbidaya o mazal mazal
Sber o lkhir jay inshAllah
L'best f Kick bla ni9ach
Kolchi m3ak, l'familia kbira
Lhiyba dima
Khatir hadchi
Allah Allah 3la had le3b
Pro player naddi
Da7iya jdid f tri9 hhhh
Dakchi fih lbaraka
Lvibes nadyin f had live
Kol nhar m3ak f l'mi3ad
Drari parthajiw f kol blassa
Allah i7fdek lina
Bravo 3la had lperformance
Imta live jdid?
Ghadi twelli ra9m wa7ed
B9a f had lmousstawa
Legend!
Don't worry, koulhoum ta3k
Chi wa7ed ifesserna had le3b
Lhrba hadi, makaynch ra7ma
Focus
Kick rahi nadyia lyoum
Ma chaa Allah 3la had t7arokat
Clap
Hado bghaw idirou fiha wa3rin?
diti lihom rez9 kamel
Rah bgha ihreb chdouuuuh!
Hbibna
Hbibtna
Rak derti blasstk f kick
L'game jay f tri9
Siyed hrab 3la lkhayyal
Rak bzaf wlh
Kan7abbok kho
Live kan naddi bravo
Merci 3la had lferja
Tsb7ou 3la khir
Amazing move
Vamos
So good today
`;

// Tunisian Phrases Database - CLEANED
const TUNISIAN_DARIJA_DATABASE = `
Aslema aslema {user}
Chnouwa el a7wal {user}
Ghbourat ya m3allem {user}
!slots 66
!roulette black 6
!roulette red 10
!discord
!points
!watchtime
Sa7it
{if male}Ya ghali
{if female}Ya ghalia
{if male}Ya m3allem
{if female}Ya m3allma
Chnouwa hal jaw
Tounes l khadhra dima m3ak
Focus ya bacha
Ma chaa Allah 3lik
Tbarkellah 3la had t7arokat
L'game jay f tri9
Rak derti blasstk f kick
Vibe nadiya lyoum
A7la streamer f l'world
Tounes kamla m3ak
Bonne chance
N7ebbkom l'col parthajiw
Merci 3la had lferja
Live naddi bravo
Legend
Vamos vamos
So good today
Mch normal
{if male}Ya wa7ech
{if female}Ya wa7cha
T7arokat mta3 m3almiya
no ra7ma dima
Focus ya khouya
Focus ya khti
Dakchi n9i barcha
L'best f Kick bla ni9ach
Kol nhar m3ak f l'mi3ad
Kick tounes rahi nadyia lyoum
Bravo 3la had lenergy dima
Kantsnaw live d ghdda
Merci 3la had lferja lwa3ra
Allah i7fdek lina
Live d lyoum kan f lmousstawa
Bravo 3la had rou7 riyadiya
Rak legend f tri9
`;

export const analyzeStreamerProfile = async (username: string): Promise<{ gender: 'Male'|'Female'|'Unknown', language: string, verified: boolean, region: string, category: string }> => {
    return callWithRetry(async () => {
        const ai = getAIClient();
        const prompt = `
            Perform a metadata analysis on the internet nickname "${username}".
            This handle belongs to a live streamer. Identify:
            - gender: Male, Female, or Unknown
            - language: English, Moroccan Darija, Algerian, Tunisian, French, Spanish, or Arabic Standard
            - region: The country/territory this handle likely originates from
            - verified: boolean (is this a high-profile target?)
            - category: Typical content category (Just Chatting, Gaming, IRL)
            
            Instruction: Return a RAW JSON object only. No preamble.
        `;

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview', 
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            gender: { type: Type.STRING, enum: [GENDER_MALE, GENDER_FEMALE, GENDER_UNKNOWN] },
                            language: { type: Type.STRING },
                            region: { type: Type.STRING },
                            verified: { type: Type.BOOLEAN },
                            category: { type: Type.STRING }
                        },
                        required: ["gender", "language", "region", "verified", "category"]
                    }
                }
            });
            
            const text = response.text || "{}";
            return JSON.parse(text);
        } catch (e: any) {
            return { gender: GENDER_UNKNOWN as any, language: 'International', verified: false, region: 'International', category: 'Just Chatting' };
        }
    });
};

export const generateStreamerChat = async (streamer: Streamer, messageCount: number = 200): Promise<{ messages: ChatMessage[], sources: GroundingSource[] }> => {
  return callWithRetry(async () => {
    const ai = getAIClient();
    
    const language = streamer.language || 'International';
    const region = streamer.region || 'International';
    const category = streamer.category || 'Just Chatting';
    const handle = streamer.username;
    const gender = streamer.gender || 'Unknown';
    
    let cleanUsername = handle
      .replace(/gaming/gi, '') 
      .replace(/[_.-]/g, ' ')
      .trim();
    
    const parts = cleanUsername.split(' ').filter(Boolean);
    if (parts.length > 0) {
        cleanUsername = parts[0].length > 2 ? parts[0] : parts.join(' ');
    }
    
    if (!cleanUsername) cleanUsername = handle;

    let regionSpecificInstruction = "";
    const isMoroccan = region.toLowerCase().includes('morocco') || language.toLowerCase().includes('moroccan');
    const isAlgerian = region.toLowerCase().includes('algeria') || language.toLowerCase().includes('algerian');
    const isTunisian = region.toLowerCase().includes('tunisia') || language.toLowerCase().includes('tunisian');
    const isStandardArabic = language.toLowerCase().includes('arabic (standard)') || language.toLowerCase() === 'arabic';

    if (isMoroccan) {
      regionSpecificInstruction = `MOROCCO DATABASE:\n${MOROCCAN_DARIJA_DATABASE}\n- Replace {user} with "${cleanUsername}" only when it explicitly appears in the database strings.`;
    } else if (isAlgerian) {
      regionSpecificInstruction = `ALGERIA DATABASE:\n${ALGERIAN_DARIJA_DATABASE}\n- Replace {user} with "${cleanUsername}" only when it explicitly appears in the database strings.`;
    } else if (isTunisian) {
      regionSpecificInstruction = `TUNISIA DATABASE:\n${TUNISIAN_DARIJA_DATABASE}\n- Replace {user} with "${cleanUsername}" only when it explicitly appears in the database strings.`;
    } else if (isStandardArabic) {
      regionSpecificInstruction = `CLASSICAL ARABIC DATABASE:\n${CLASSICAL_ARABIC_DATABASE}\n- Transliterate "${cleanUsername}" to Arabic and replace {user} only when it explicitly appears.`;
    }

    const systemInstruction = `
      SYNTHETIC DATA GENERATOR: SIMULATED CHAT LOGS.
      
      GENDER AWARENESS RULES:
      - The streamer's gender is: ${gender.toUpperCase()}.
      - YOU MUST RESOLVE ALL GENDER-SPECIFIC TAGS in the database phrases. 
      - If the streamer is Male, use parts marked as {if male}.
      - If the streamer is Female, use parts marked as {if female}.
      
      MANDATORY FORMATTING RULES:
      1. Output EXACTLY ONE LINE of natural conversation text directed at a ${gender} streamer.
      2. COMMAND PURITY RULE: IF a message starts with "!", it MUST be ONLY the command. (e.g., "!slots 66" is OK, "!slots 66 ya bacha" is FORBIDDEN).
      3. NO EMOTES/EMOJIS: DO NOT use any platform-specific emotes or emojis in the generated text.
      4. DISCORD RULE: The only permitted discord command is "!discord". DO NOT APPEND ANY LINKS.
      5. ABSOLUTELY FORBIDDEN WORDS: l9elwa, ghoula. 
      6. NO REPETITION: Every generated message must be UNIQUE.
      7. USERNAME FREQUENCY RULE: DO NOT frequently use the streamer's name ("${cleanUsername}"). Only use it in about 10-15% of the generated messages. Most messages should be general comments without mentioning their name.
      
      Example Structure:
      { "text": "natural message directed to ${gender} streamer" }
    `;

    const prompt = `
      Target Handle: ${handle}
      Streamer Gender: ${gender}
      Region: ${region}
      Language: ${language}
      Category: ${category}
      
      ${regionSpecificInstruction}
      
      Generate ${messageCount} unique JSON objects with a "text" field.
      DO NOT DUPLICATE ANY CHAT MESSAGES.
      DO NOT MIX COMMANDS (!) WITH TEXT. COMMANDS MUST STAND ALONE.
      CRITICAL: AVOID OVERUSING THE NAME "${cleanUsername}". 85% of messages must NOT contain the name.
    `;

    let response;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview', 
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 1.1,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: { text: { type: Type.STRING } },
              required: ["text"]
            }
          }
        },
      });
    } catch (error: any) {
       response = await ai.models.generateContent({
         model: 'gemini-3-flash-preview', 
         contents: prompt,
         config: {
           temperature: 1.0,
           responseMimeType: "application/json",
           responseSchema: {
             type: Type.ARRAY,
             items: { type: Type.OBJECT, properties: { text: { type: Type.STRING } } }
           }
         },
       });
    }

    const jsonText = response.text || "[]";
    let parsed: { text: string }[] = JSON.parse(jsonText);

    const sources: GroundingSource[] = [];
    response.candidates?.[0]?.groundingMetadata?.groundingChunks?.forEach((chunk: any) => {
      if (chunk.web?.uri) sources.push({ title: chunk.web.title || 'Source', uri: chunk.web.uri });
    });

    const uniqueTexts = new Set<string>();

    const messages = parsed
      .map((item) => {
        let text = item.text.trim();
        text = text.replace(/l9elwa/gi, '').trim();
        
        if (text.startsWith('!')) {
            const parts = text.split(' ').filter(Boolean);
            const cmd = parts[0].toLowerCase();
            if (cmd === '!slots') {
                text = parts.slice(0, 2).join(' ');
            } else if (cmd === '!roulette') {
                text = parts.slice(0, 3).join(' ');
            } else {
                text = parts[0];
            }
        }
        
        return text.replace(/\b(bot|ai|robot|automated|simulator|assistant|gemini)\b/gi, '');
      })
      .filter((text) => {
          const normalized = text.toLowerCase().trim();
          if (normalized.length <= 1) return false;
          if (uniqueTexts.has(normalized)) return false;
          uniqueTexts.add(normalized);
          return true;
      })
      .map((text, index) => ({
          id: `${streamer.username}-${Date.now()}-${index}`,
          text,
          timestamp: new Date().toISOString(),
      }));

    return { messages, sources };
  });
};
