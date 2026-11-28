// Module-specific awards: every PDF entry stays distinct even when the name
// or artwork is reused. IDs are immutable so awards from different modules
// can coexist on a single avatar. PDF art is stored as transparent PNG.
export const AWARDS = [
  {id:'ready-player', name:'READY PLAYER', module:'board', file:'ready-player.png'},
  {id:'m02-impulsgeber', name:'IMPULSGEBER:IN', module:'02', file:'impulsgeber.png'},
  {id:'m02-quest-builder', name:'QUEST-BUILDER', module:'02', file:'quest-builder.png'},
  {id:'m02-playtester', name:'PLAYTESTER', module:'02', file:'playtester.png'},
  {id:'m02-transfer-profi', name:'TRANSFER-PROFI', module:'02', file:'transfer-profi.png'},
  {id:'m03-impulsgeber', name:'IMPULSGEBER:IN', module:'03', file:'impulsgeber.png'},
  {id:'m03-spurensucher', name:'SPURENSUCHER:IN', module:'03', file:'spurensucher.png'},
  {id:'m03-faktencheck', name:'FAKTENCHECK', module:'03', file:'faktencheck-m03-durchblick-m04.png'},
  {id:'m03-egg-designer', name:'EGG-DESIGNER', module:'03', file:'egg-designer.png'},
  {id:'m04-impulsgeber', name:'IMPULSGEBER:IN', module:'04', file:'impulsgeber.png'},
  {id:'m04-lachflash', name:'LACHFLASH', module:'04', file:'lachflash.png'},
  {id:'m04-durchblick', name:'DURCHBLICK', module:'04', file:'faktencheck-m03-durchblick-m04.png'},
  {id:'m04-koenigskrone', name:'KÖNIGSKRONE', module:'04', file:'koenigskrone.png'},
  {id:'m05-impulsgeber', name:'IMPULSGEBER:IN', module:'05', file:'impulsgeber.png'},
  {id:'m05-medien-spuernase', name:'MEDIEN-SPÜRNASE', module:'05', file:'medien-spuernase.png'},
  {id:'m05-faktencheck', name:'FAKTENCHECK', module:'05', file:'faktencheck-m05.png'},
  {id:'m05-viral-rakete', name:'VIRAL-RAKETE', module:'05', file:'viral-rakete.png'},
  {id:'m06-impulsgeber', name:'IMPULSGEBER:IN', module:'06', file:'impulsgeber.png'},
  {id:'m06-adlerauge', name:'ADLERAUGE', module:'06', file:'adlerauge.png'},
  {id:'m06-blickwechsel', name:'BLICKWECHSEL', module:'06', file:'blickwechsel.png'},
  {id:'m06-fund-des-tages', name:'FUND DES TAGES', module:'06', file:'fund-des-tages.png'},
];

// Only the current DBU award catalogue is needed by this separate app.
export const ALL_AWARDS=AWARDS;
export function awardAssetUrl(award) {
  return new URL(`./assets/awards/${award.file}`, import.meta.url).href;
}
