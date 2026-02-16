
import { Streamer } from './types';

export const GENDER_MALE = 'Male';
export const GENDER_FEMALE = 'Female';
export const GENDER_UNKNOWN = 'Unknown';
export const FALLBACK_AVATAR = "https://kick.com/favicon.ico";

export const KICK_EMOTES = [
  'beeBobble', 'peepoRiot', 'HYPERCLAP', 'KEKW', 'peepoDJ', 
  'asmonSmash', 'WeSmart', 'mericCat', 'duckPls', 'catKISS', 
  'DanceDance', 'SUSSY', 'Kappa', 'BBoomer', 'emojiDJ', 'PogU'
];

const rawUrls = `
*FEMALE*
*MUJERES*
*ARABIC*
https://kick.com/evettcogaming "300","50"
*TUNISIAN*
https://kick.com/markeezza "600","60"
*ALGERIA*
https://kick.com/yous_diiga "250","50"
https://kick.com/niinaid "400","50"
https://kick.com/beshou-mk "300","50"
*SPAIN*
https://kick.com/heygene "1000","100" 
*MOROCCO*
https://kick.com/moniagaming1 "250","50"
https://kick.com/samragaming "1200","420"
https://kick.com/m3eesba "400","80"
https://kick.com/spicywoman "300","50"
https://kick.com/skairipagaming "400","50" 
https://kick.com/doujagaming "400","60"   
*MALE*
*HOMBRES*
*ARABIC*
https://kick.com/gladiokick "400","60"
https://kick.com/hamzawixjo "200","40" 
https://kick.com/alias74 "400","60" 
https://kick.com/m7mad-3ode "300","50" 
https://kick.com/luay21 "400","50" 
https://kick.com/adeeboss "450","50" 
https://kick.com/diablogamingg "200","40" 
https://kick.com/izypubgm "400","50" 
*UNITED STATES*
https://kick.com/soultravels "3600","200"
*TUNISIAN*
https://kick.com/ara_gon "300","50"
https://kick.com/ignito-ftw "300","45"
https://kick.com/mattuzi "400","50"
https://kick.com/spiffy04 "1200","200" 
*ALGERIA*
https://kick.com/yungvixus "300","80"
https://kick.com/psychodz "654","87"
https://kick.com/dzpanda "3500","90"
https://kick.com/tchaklita "400","35"
https://kick.com/the-haycha "200","40"
https://kick.com/alntw "500","60"
https://kick.com/gamingdz27 "250","50"
https://kick.com/kayjay-gaming "600","60"
https://kick.com/badr_gaming "250","60"
https://kick.com/fresk4 "400","50" 
https://kick.com/dabi-gg "300","50" 
https://kick.com/bizadz "350","30" 
https://kick.com/fouaddekgg "200","20"
https://kick.com/mrl0ot "400","120"
https://kick.com/ali_gaming16 "600","120"
https://kick.com/danilzd "400","60" 
*SPANISH*
https://kick.com/theogargaming "100","50" 
https://kick.com/andadronextrem "250","50" 
https://kick.com/isdjjulian "300","50" 
https://kick.com/monkeyadri1 "300","30" 
https://kick.com/kano-gamer "1200","30" 
https://kick.com/kaisercano "1800","180" 
https://kick.com/pelagod "300","50" 
https://kick.com/bigmanolo "300","30" 
https://kick.com/Kanogamerr "1200","30" 
*MOROCCO*
https://kick.com/badrik28 "30","10"
https://kick.com/omegagaming77 "450","70"
https://kick.com/achrafbou_6 "1100","600"
https://kick.com/nouritv93 "500","50"
https://kick.com/marouane09 "150","50"
https://kick.com/lokidesu "300","50"
https://kick.com/patra666 "600","100"
https://kick.com/proto94 "1200","100"
https://kick.com/cyberkall "200","50" 
https://kick.com/lh_aj "250","55"
https://kick.com/milanogaming1 "250","60"
https://kick.com/mohaff2000 "250","50"
https://kick.com/nulvo "300","50"
https://kick.com/lilyoux "300","50"
https://kick.com/chamkars2 "1000","300"
https://kick.com/mehdi_gaming "400","50"
https://kick.com/slaycouper "400","50"
https://kick.com/rayandark "270","60"
https://kick.com/smayka4 "200","50"
https://kick.com/sefa7_maghribi "750","80"
https://kick.com/karimsarfr1 "200","50"
https://kick.com/moradzero "200","50"
https://kick.com/mingo_gaming "250","60"
https://kick.com/zaka4ia "300","50"
https://kick.com/nadal_05 "250","60"
https://kick.com/skefkeftv "300","60"
https://kick.com/xfor_gamer "500","50"
https://kick.com/coudino "260","60"
https://kick.com/chaballgg "350","50"
https://kick.com/evaallo12 "600","100"
https://kick.com/theeboss10 "300","50"
https://kick.com/down_gamer "700","100"
https://kick.com/khesus_adel "600","60"
https://kick.com/picoca "500","50"
https://kick.com/souiri07 "400","55"
https://kick.com/zakigamingfamily "250","50"
https://kick.com/dribina "250","50"
https://kick.com/7akim23 "200","50"
https://kick.com/sekmani "350","40"
https://kick.com/halimi30 "500","55"
https://kick.com/lbahjawi06 "400","60"
https://kick.com/vndta "350","30"
https://kick.com/hisoka1kick1 "250","50"
https://kick.com/lotfiez "300","50"
https://kick.com/pevoxx "300","40" 
https://kick.com/teddy_omg "100","30"
https://kick.com/zadnane "450","65"
https://kick.com/buolanza "250","30" 
https://kick.com/bambo-05 "300","50"
https://kick.com/badb00y06 "200","35"
https://kick.com/luffyredd "550","50"
https://kick.com/savagee777 "300","50"
https://kick.com/youzar_x "360","50"
https://kick.com/zakariaa007 "270","60"
https://kick.com/simosophe "350","100"
https://kick.com/ultimogaming "300","50"
https://kick.com/itsguzmantv "320","55"
https://kick.com/its4youb "200","50"
https://kick.com/hushixx37 "450","60"
https://kick.com/king-robot "400","55"
https://kick.com/ghiiox "200","80"
https://kick.com/ayoub_tyga "300","50"
https://kick.com/mhandq2 "50","40"
https://kick.com/fiansouf "550","80"
https://kick.com/ismail00el "200","50"
https://kick.com/lbahja-1 "500","50"
https://kick.com/pytoux "600","200"
https://kick.com/imrane-tanjawi "250","50"
https://kick.com/elmartoub-777 "250","55"
https://kick.com/paranoie "300","50"
https://kick.com/kinja4 "650","55"
https://kick.com/raed_xxx "500","30"
https://kick.com/kaslan99 "300","60"
https://kick.com/gherbitv "250","50"
https://kick.com/wld-midelt "300","50"
https://kick.com/fluxtoxic "200","55"
https://kick.com/astrogaming1 "400","55"
https://kick.com/flashsousi-33 "350","50"
https://kick.com/elzombo "300","50"
https://kick.com/bo7nika "300","50"
https://kick.com/shanks99x "300","50"
https://kick.com/caryo1 "350","90"
https://kick.com/neroxvk "350","50"
https://kick.com/shiyouden "300","50" 
https://kick.com/parano0 "450","60"
https://kick.com/mc9a9a "300","50"
https://kick.com/z4khunt "120","50"
https://kick.com/lamartiina04 "250","70"
https://kick.com/za3eem-gaming "350","50"
https://kick.com/ra7imgaming "300","50"
https://kick.com/orrka "500","70"
https://kick.com/rwaniff "350","50"
https://kick.com/rofexje "400","50"
https://kick.com/yj-teloos "350","50"
https://kick.com/ka7lanzi11 "250","50"
https://kick.com/hichemuus "300","80"
https://kick.com/dingogg "250","50"
https://kick.com/debdoub-f9 "300","50"
https://kick.com/BouLaHYA_Gaming "1000","120"
https://kick.com/ajerrad "300","50"
https://kick.com/medzone93 "450","50" 
https://kick.com/elmeziani "300","50"
https://kick.com/jnidox "600","140"
https://kick.com/nabilluxgaming "300","50"
https://kick.com/refissagaming "200","50"
https://kick.com/sleh-leh "300","50"
https://kick.com/l9irxxv2 "400","30" 
https://kick.com/cesargaming "500","50"
https://kick.com/7alwrld "300","50"
https://kick.com/mhayagaming "350","60"
https://kick.com/abdllah-msl05 "400","50"
https://kick.com/salvator-7 "450","50"
https://kick.com/hatim124 "450","50"
https://kick.com/peedro_1937 "400","40" 
https://kick.com/souhailgaming "1200","400" 
https://kick.com/lmajnon7 "800","120"
https://kick.com/chrono_awax "600","120"
https://kick.com/mamour1 "200","50"
https://kick.com/boulanza "300","40"
https://kick.com/ratos10 "350","30" 
https://kick.com/protocolzero "400","50" 
https://kick.com/moussa909 "700","70" 
https://kick.com/seffa7gamingx "350","60" 
https://kick.com/almoghtareb18 "600","120" 
https://kick.com/zib4t "400","50" 
https://kick.com/zmansoor "400","50" 
https://kick.com/mariokaraboss "800","120" 
https://kick.com/gemolive "400","50" 
https://kick.com/akiradz98 "250","50"
https://kick.com/lhaj_omari "200","50"
https://kick.com/mr-ijla "400","45"
https://kick.com/snix213 "350","50"
https://kick.com/torerogamingg "400","55"
https://kick.com/7rwah "200","50" 
https://kick.com/stark-ar "400","50"
https://kick.com/jahimco "500","50" 
https://kick.com/grgaming1 "300","50" 
https://kick.com/06gaming "250","60"
`;

const parseStreamers = (input: string): (Streamer & { isCore?: boolean })[] => {
  const lines = input.trim().split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const result: (Streamer & { isCore?: boolean })[] = [];
  
  let currentGender: 'Male' | 'Female' | 'Unknown' = 'Unknown';
  let currentRegion = 'International';
  let currentLanguage = 'International';

  const regionMap: Record<string, { region: string, language: string }> = {
    'ARABIC': { region: 'Arabic', language: 'Arabic (Standard)' },
    'TUNISIAN': { region: 'Tunisia', language: 'Tunisian' },
    'ALGERIA': { region: 'Algeria', language: 'Algerian' },
    'SPAIN': { region: 'Spain', language: 'Spanish' },
    'SPANISH': { region: 'Spain', language: 'Spanish' },
    'MOROCCO': { region: 'Morocco', language: 'Moroccan Darija' },
    'UNITED STATES': { region: 'United States', language: 'English' }
  };

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    if (trimmedLine.startsWith('*') && trimmedLine.endsWith('*')) {
      const tag = trimmedLine.replace(/\*/g, '').trim().toUpperCase();
      if (tag === 'FEMALE' || tag === 'MUJERES') {
        currentGender = 'Female';
      } else if (tag === 'MALE' || tag === 'HOMBRES') {
        currentGender = 'Male';
      } else if (regionMap[tag]) {
        currentRegion = regionMap[tag].region;
        currentLanguage = regionMap[tag].language;
      }
      return;
    } 
    
    if (trimmedLine.toLowerCase().startsWith('https://kick.com/')) {
      const parts = trimmedLine.split(' ');
      const url = parts[0];
      const exportParams = parts.length > 1 ? parts.slice(1).join(' ') : '"300","50"';
      
      const username = url.split('/').pop() || `Unknown-${index}`;
      result.push({
        id: `s-${index}`,
        username,
        url,
        avatar: 'https://kick.com/favicon.ico',
        status: 'unknown',
        verified: false,
        gender: currentGender,
        region: currentRegion,
        language: currentLanguage,
        category: 'Just Chatting',
        exportParams,
        isCore: true
      });
    }
  });

  return result;
};

export const STREAMERS: (Streamer & { isCore?: boolean })[] = parseStreamers(rawUrls);
