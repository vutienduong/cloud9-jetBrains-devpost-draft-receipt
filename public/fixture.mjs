export const roles = ['TOP','JUNGLE','MID','BOT','SUPPORT'];
export const metrics = ['Initiation','Early pressure','Late pressure'];
// Entire dataset, including attributes, is fictional. Numbers are scenario inputs, not player or champion statistics.
export const roster = Object.fromEntries([
 ['Stonewake','TOP',2,3,2],['Ashkeel','JUNGLE',4,3,2],['Pilgrim','MID',1,4,2],['Tidewire','BOT',1,2,4],['Brightwell','SUPPORT',3,1,4],
 ['Glasshorn','TOP',3,3,1],['Rift Finch','JUNGLE',3,4,1],['Bell Keeper','MID',3,1,4],['Moon Quill','BOT',1,2,4],['Sable','SUPPORT',4,2,1],
 ['Mossguard','TOP',3,1,4],['Hollow Jack','JUNGLE',4,2,2],['Flarekey','MID',2,5,2],['Reedrunner','BOT',1,4,2],['Lantern','SUPPORT',5,2,1],
 ['Bronze Brook','TOP',2,3,3],['Vale Hound','JUNGLE',4,3,2],['Iris Bolt','MID',1,2,5],['Daybreak','BOT',1,4,3],['Wickwing','SUPPORT',2,3,3],
 ['Gale Harbor','TOP',4,4,1],['Copper Vast','JUNGLE',5,4,1],['Prism Vale','MID',2,5,1],['Rush Rail','BOT',2,5,2],['Foghorn','SUPPORT',5,3,1],
 ['Hearthrift','TOP',3,2,5],['Red Runnel','JUNGLE',3,3,4],['Silver Current','MID',1,2,5],['Echo Loom','BOT',1,3,5],['Still Anchor','SUPPORT',4,1,5],
 ['Mire Stone','TOP',2,3,4],['Loamcat','JUNGLE',3,4,2],['Silk Bell','MID',2,3,3],['Cinder Quay','BOT',2,4,3],['Vellum','SUPPORT',4,2,3],
].map(([name,role,...scores])=>[name,{role,scores}]));
export const games = [
 {number:1,source:'synthetic/series-a/game-1',teams:{Harbor:['Stonewake','Ashkeel','Pilgrim','Tidewire','Brightwell'],Forge:['Glasshorn','Rift Finch','Bell Keeper','Moon Quill','Sable']},bans:['Foghorn','Hearthrift']},
 {number:2,source:'synthetic/series-a/game-2',teams:{Harbor:['Mossguard','Hollow Jack','Flarekey','Reedrunner','Lantern'],Forge:['Bronze Brook','Vale Hound','Iris Bolt','Daybreak','Wickwing']},bans:['Echo Loom','Copper Vast']}
];
export const samplePlans = [
 ['Gale Harbor','Copper Vast','Prism Vale','Rush Rail','Foghorn'],
 ['Hearthrift','Red Runnel','Silver Current','Echo Loom','Still Anchor'],
];
export const currentBans = ['Mire Stone','Loamcat','Silk Bell','Cinder Quay','Vellum'];
