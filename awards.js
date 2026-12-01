// Current workshop awards. READY PLAYER retains its existing ID; day awards
// use day-specific IDs so future days can reuse labels independently.
export const AWARDS = [
  {id:'ready-player', name:'READY PLAYER', module:'board', file:'ready-player-launch-v2.png'},
  {id:'tag-1-impuls', name:'IMPULS', module:'tag-1', file:'tag-1-impuls.png'},
  {id:'tag-1-ki-entdeckerin', name:'KI-ENTDECKER:IN', module:'tag-1', file:'tag-1-ki-entdeckerin.png'},
  {id:'tag-1-prompt', name:'PROMPT', module:'tag-1', file:'tag-1-prompt.png'},
  {id:'tag-1-feedback-profi', name:'FEEDBACK-PROFI', module:'tag-1', file:'tag-1-feedback-profi.png'},
  {id:'tag-2-future-scout', name:'FUTURE SCOUT', module:'tag-2', file:'tag-2-future-scout.png'},
  {id:'tag-2-tool-pilot', name:'TOOL PILOT', module:'tag-2', file:'tag-2-tool-pilot.png'},
  {id:'tag-2-projekt-starter', name:'PROJEKT STARTER', module:'tag-2', file:'tag-2-projekt-starter.png'},
  {id:'tag-2-feedback-profi', name:'FEEDBACK PROFI', module:'tag-2', file:'tag-2-feedback-profi.png'},
  {id:'tag-3-art-explorer', name:'ART EXPLORER', module:'tag-3', file:'tag-3-art-explorer.png'},
  {id:'tag-3-logo-legend', name:'LOGO LEGEND', module:'tag-3', file:'tag-3-logo-legend.png'},
  {id:'tag-3-brand-builder', name:'BRAND BUILDER', module:'tag-3', file:'tag-3-brand-builder.png'},
  {id:'tag-3-vibe-coder', name:'VIBE CODER', module:'tag-3', file:'tag-3-vibe-coder.png'},
];

// Hidden legacy catalogue: only for recognizing/repairing already-awarded
// Miro cards. Old awards cannot be assigned from the new panel.
const LEGACY_AWARDS = [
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
export const ALL_AWARDS = [...AWARDS, ...LEGACY_AWARDS];
export function awardAssetUrl(award) {
  return new URL(`./assets/awards/${award.file}`, import.meta.url).href;
}
