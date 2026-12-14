                                                    
import { escapeHtml } from '../ui/i18n.js';
import { HD2D_THEME } from './palette.js';
import { PixelBuffer, getCachedPixelDataUrl } from './pixelEngine.js';

                   

                                   
                
                 
                
                                                                        
 

function drawGoblin(b             , _el              , f       ) {
  const bob = f === 1 ? 1 : 0;
  // Pointed ears + goblin head
  b.tri(6, 10 + bob, 11, 8 + bob, 11, 13 + bob, '#5a943c');
  b.tri(25, 10 + bob, 20, 8 + bob, 20, 13 + bob, '#5a943c');
  b.ellipse(16, 11 + bob, 5, 4.5, '#6ca94a');
  b.rect(13, 8 + bob, 4, 2, '#8ccf60');
  b.px(14, 11 + bob, '#fde047');
  b.px(18, 11 + bob, '#fde047');
  b.rect(14, 14 + bob, 4, 1, '#fef3c7');
  // Scrappy tunic
  b.rect(12, 16 + bob, 8, 8, '#6b4226');
  b.rect(14, 16 + bob, 4, 8, '#855331');
  b.rect(12, 21 + bob, 8, 1, '#d97706');
  // Legs
  b.rect(12, 24, 3, 5, '#5a943c');
  b.rect(17, 24, 3, 5, '#5a943c');
  b.rect(11, 28, 4, 2, '#3a2010');
  b.rect(17, 28, 4, 2, '#3a2010');
  // Raised jagged dagger
  const dy = f === 1 ? -1 : 0;
  b.line(23, 18 + dy, 28, 9 + dy, '#cbd5e1');
  b.line(24, 18 + dy, 28, 11 + dy, '#ffffff');
  b.rect(22, 18 + dy, 3, 2, '#b45309');
  b.autoOutline(HD2D_THEME.outline);
}

function drawBoneArcher(b             , _el              , f       ) {
  const bob = f === 1 ? -1 : 0;
  // Hooded cloak & skull
  b.ellipse(16, 9 + bob, 5, 4.5, '#e8dfc9');
  b.rect(13, 6 + bob, 4, 2, '#fffdf5');
  b.rect(13, 9 + bob, 2, 2, '#1c1221');
  b.rect(17, 9 + bob, 2, 2, '#1c1221');
  b.px(14, 10 + bob, '#60a5fa');
  b.px(18, 10 + bob, '#60a5fa');
  b.rect(14, 12 + bob, 4, 2, '#cfc3a7');
  // Ribcage & ragged cloak
  b.rect(11, 15 + bob, 10, 10, '#273043');
  b.line(13, 17 + bob, 19, 17 + bob, '#e8dfc9');
  b.line(13, 19 + bob, 19, 19 + bob, '#e8dfc9');
  b.line(14, 21 + bob, 18, 21 + bob, '#cfc3a7');
  b.rect(12, 25, 3, 4, '#cfc3a7');
  b.rect(17, 25, 3, 4, '#cfc3a7');
  // Drawn Longbow & Frost Arrow
  const drawShift = f === 1 ? -1 : 0;
  b.line(7, 7 + bob, 4, 16 + bob, '#92400e');
  b.line(4, 16 + bob, 7, 25 + bob, '#92400e');
  b.line(7, 7 + bob, 7, 25 + bob, '#cbd5e1');
  b.line(7 + drawShift, 16 + bob, 2, 16 + bob, '#7dd3fc');
  b.px(2 + drawShift, 16 + bob, '#ffffff');
  b.autoOutline(HD2D_THEME.outline);
}

function drawTavernBrute(b             , _el              , f       ) {
  const bob = f === 1 ? 1 : 0;
  // Massive ogre shoulders + barrel chest
  b.ellipse(15, 19 + bob, 8.5, 6.5, '#7c3a25');
  b.rect(10, 14 + bob, 10, 10, '#9a4b2d');
  b.rect(12, 18 + bob, 6, 7, '#573a25');
  b.rect(9, 23 + bob, 12, 2, '#b45309');
  // Brute head & tusks
  b.ellipse(15, 10 + bob, 5, 4.5, '#a85334');
  b.rect(11, 7 + bob, 8, 2, '#5c2616');
  b.px(13, 10 + bob, '#fca5a5');
  b.px(17, 10 + bob, '#fca5a5');
  b.px(12, 13 + bob, '#fef3c7');
  b.px(18, 13 + bob, '#fef3c7');
  // Heavy boots
  b.rect(9, 25, 4, 5, '#422818');
  b.rect(17, 25, 4, 5, '#422818');
  // Iron-spiked wooden club
  const cy = f === 1 ? -2 : 0;
  b.rect(24, 6 + cy, 4, 13, '#6b4226');
  b.rect(25, 18 + cy, 2, 5, '#452b18');
  b.px(23, 8 + cy, '#e2e8f0');
  b.px(28, 11 + cy, '#e2e8f0');
  b.px(23, 14 + cy, '#e2e8f0');
  b.autoOutline(HD2D_THEME.outline);
}

function drawBloodHound(b             , _el              , f       ) {
  const bob = f === 1 ? -1 : 0;
  // Muscular hound body + fire ridge
  b.ellipse(17, 19 + bob, 8, 4.5, '#7f1d1d');
  b.rect(12, 15 + bob, 10, 3, '#b91c1c');
  b.px(15, 13 + bob, '#f97316');
  b.px(19, 14 + bob, '#fbbf24');
  // Horned canine head + open fangs
  b.ellipse(9, 15 + bob, 4.5, 4, '#991b1b');
  b.tri(9, 7 + bob, 7, 12 + bob, 11, 12 + bob, '#dc2626');
  b.tri(13, 8 + bob, 11, 12 + bob, 14, 12 + bob, '#dc2626');
  b.px(8, 14 + bob, '#fde047');
  b.rect(4, 16 + bob, 4, 2, '#991b1b');
  b.px(5, 18 + bob, '#fff1f2');
  b.px(7, 18 + bob, '#fff1f2');
  // Stride legs + flame tail
  b.line(11, 22, 9 + (f === 1 ? -1 : 1), 28, '#7f1d1d');
  b.line(14, 22, 14, 28, '#991b1b');
  b.line(21, 22, 23 + (f === 1 ? 1 : -1), 28, '#7f1d1d');
  b.line(24, 18 + bob, 28, 13 + bob, '#ef4444');
  b.px(28, 12 + bob, '#fde047');
  b.autoOutline(HD2D_THEME.outline);
}

function drawGildedMimic(b             , _el              , f       ) {
  const open = f === 1 ? -2 : 0;
  // Chest base (36x36)
  b.rect(7, 19, 22, 12, '#78421b');
  b.rect(9, 21, 18, 8, '#965622');
  b.rect(7, 23, 22, 2, '#d4a02c');
  // Lid hinged open
  b.rect(6, 8 + open, 24, 9, '#965622');
  b.rect(8, 9 + open, 20, 4, '#b86e2d');
  b.rect(6, 15 + open, 24, 2, '#f2cb6f');
  b.rect(16, 15 + open, 4, 3, '#fde047');
  // Glowing mimic eyes inside shadow mouth
  b.rect(8, 17 + open, 20, 4 - open, '#1a0a07');
  b.rect(12, 16 + open, 3, 2, '#38bdf8');
  b.rect(21, 16 + open, 3, 2, '#38bdf8');
  // Razor fangs + sprawling red tongue
  for (let x = 9; x <= 25; x += 4) {
    b.tri(x, 19, x + 2, 19, x + 1, 22, '#fffbeb');
    b.tri(x + 1, 17 + open, x + 3, 17 + open, x + 2, 20 + open, '#fffbeb');
  }
  b.ellipse(18, 22, 4, 2.2, '#e11d48');
  b.px(19, 22, '#fda4af');
  // Coins peeking out
  b.px(10, 31, '#facc15');
  b.px(26, 31, '#facc15');
  b.autoOutline(HD2D_THEME.outline);
}

function drawCryptKnight(b             , _el              , f       ) {
  const bob = f === 1 ? -1 : 0;
  // Horned Dread Helm (36x36)
  b.tri(9, 4 + bob, 12, 10 + bob, 14, 8 + bob, '#cbd5e1');
  b.tri(27, 4 + bob, 24, 10 + bob, 22, 8 + bob, '#cbd5e1');
  b.rect(12, 6 + bob, 12, 10, '#475569');
  b.rect(14, 7 + bob, 8, 3, '#94a3b8');
  b.rect(14, 11 + bob, 8, 2, '#0f172a');
  b.px(15, 11 + bob, '#c084fc');
  b.px(20, 11 + bob, '#c084fc');
  // Plated Torso & Tattered Undead Cloak
  b.rect(10, 16 + bob, 16, 11, '#334155');
  b.rect(13, 17 + bob, 10, 7, '#475569');
  b.line(18, 17 + bob, 18, 26 + bob, '#64748b');
  b.rect(11, 27, 5, 6, '#1e293b');
  b.rect(20, 27, 5, 6, '#1e293b');
  // Kite Shield + Spectral Broadsword
  b.rect(4, 15 + bob, 7, 10, '#3f3f46');
  b.tri(4, 25 + bob, 10, 25 + bob, 7, 30 + bob, '#27272a');
  b.rect(6, 17 + bob, 3, 6, '#a855f7');
  const sy = f === 1 ? -2 : 0;
  b.rect(28, 7 + sy, 2, 14, '#cbd5e1');
  b.rect(26, 20 + sy, 6, 2, '#94a3b8');
  b.px(29, 6 + sy, '#c084fc');
  b.autoOutline(HD2D_THEME.outline);
}

function drawObsidianCroupier(b             , _el              , f       ) {
  const hover = f === 1 ? -1 : 0;
  // 44x44 Act 1 Boss
  // Tall gilded top hat
  b.rect(15, 3 + hover, 14, 9, '#18141c');
  b.rect(17, 4 + hover, 4, 7, '#2c2432');
  b.rect(15, 10 + hover, 14, 2, '#d4af37');
  b.rect(11, 12 + hover, 22, 2, '#241c2c');
  b.rect(12, 12 + hover, 20, 1, '#facc15');
  // Skeletal Mask + Glowing Crimson Eyes
  b.ellipse(22, 18 + hover, 6, 5, '#e2d9c8');
  b.px(19, 17 + hover, '#dc2626');
  b.px(25, 17 + hover, '#dc2626');
  b.rect(19, 20 + hover, 6, 1, '#18141c');
  // Flowing Obsidian Tailcoat with Golden Trim
  b.tri(22, 22 + hover, 11, 40, 33, 40, '#18141c');
  b.rect(17, 23 + hover, 10, 13, '#2d1c2e');
  b.rect(20, 24 + hover, 4, 9, '#991b1b');
  b.line(18, 23 + hover, 12, 39, '#d4af37');
  b.line(26, 23 + hover, 32, 39, '#d4af37');
  // Floating Cursed Fate Cards & Dice around both hands
  const fy = f === 1 ? -2 : 0;
  b.rect(5, 17 + fy, 6, 8, '#fff7ed');
  b.rect(6, 19 + fy, 4, 4, '#dc2626');
  b.rect(33, 18 - fy, 7, 7, '#1e1b4b');
  b.rect(34, 19 - fy, 5, 5, '#facc15');
  b.px(36, 21 - fy, '#ef4444');
  b.autoOutline(HD2D_THEME.outline);
}

function drawClockworkSentinel(b             , _el              , f       ) {
  const hover = f === 1 ? -1 : 0;
  // Brass Gear Halo & Domed Hull (32x32)
  b.disc(16, 14 + hover, 9, '#b45309');
  b.disc(16, 14 + hover, 7, '#382214');
  b.rect(11, 8 + hover, 10, 11, '#7c3e24');
  b.rect(12, 9 + hover, 4, 6, '#d97706');
  // Central Glowing Sapphire Eye Lens
  b.disc(16, 13 + hover, 3, '#38bdf8');
  b.px(15, 12 + hover, '#ffffff');
  // Bronze Gear Pauldrons
  b.rect(4, 11 + hover, 4, 7, '#d4a02c');
  b.rect(24, 11 + hover, 4, 7, '#d4a02c');
  b.px(3, 14 + hover, '#fef08a');
  b.px(28, 14 + hover, '#fef08a');
  // Piston Legs
  b.rect(11, 22, 3, 6, '#64748b');
  b.rect(18, 22, 3, 6, '#64748b');
  b.rect(10, 27, 5, 2, '#334155');
  b.rect(17, 27, 5, 2, '#334155');
  b.autoOutline(HD2D_THEME.outline);
}

function drawPlagueAlchemist(b             , _el              , f       ) {
  const bob = f === 1 ? -1 : 0;
  // Broad Alchemist Hat & Brass Beak Mask (32x32)
  b.ellipse(16, 7 + bob, 8, 2, '#2d201a');
  b.rect(12, 3 + bob, 8, 4, '#3d2b22');
  b.rect(12, 6 + bob, 8, 1, '#d4a02c');
  b.rect(12, 8 + bob, 8, 6, '#d6c3a5');
  b.line(18, 11 + bob, 23, 13 + bob, '#e7dcc8');
  b.px(15, 10 + bob, '#4ade80');
  // Emerald Cloak & Bandolier
  b.tri(16, 14 + bob, 8, 29, 24, 29, '#14532d');
  b.rect(13, 15 + bob, 6, 12, '#15803d');
  b.line(12, 16 + bob, 20, 23 + bob, '#78350f');
  b.px(14, 18 + bob, '#ef4444');
  b.px(17, 20 + bob, '#38bdf8');
  // Bubbling Acid Flask held out
  const fy = f === 1 ? -1 : 0;
  b.rect(4, 15 + fy, 5, 6, '#4ade80');
  b.rect(5, 13 + fy, 3, 2, '#d9f99d');
  b.px(6, 11 + fy, '#86efac');
  b.autoOutline(HD2D_THEME.outline);
}

function drawGargoyle(b             , el              , f       ) {
  const flap = f === 1 ? -2 : 0;
  const isFire = el === 'fire';
  const stone = isFire ? '#452b29' : '#475569';
  const stoneHi = isFire ? '#7c3f34' : '#64748b';
  const accent = isFire ? '#fb923c' : '#7dd3fc';
  // Swept Bat Wings
  b.tri(11, 15, 2, 7 + flap, 6, 20, stone);
  b.tri(20, 15, 29, 7 + flap, 25, 20, stone);
  b.line(3, 8 + flap, 10, 14, accent);
  b.line(28, 8 + flap, 21, 14, accent);
  // Distinct Crests: Ice-Crown Spikes vs Curved Magma Horns + Ember Tail
  if (isFire) {
    b.line(12, 9, 8, 4, '#ef4444');
    b.line(20, 9, 24, 4, '#ef4444');
    b.px(8, 4, '#fde047');
    b.px(24, 4, '#fde047');
    b.line(19, 24, 27, 26, '#ef4444');
    b.px(28, 25, '#fde047');
  } else {
    b.tri(16, 3, 14, 9, 18, 9, '#7dd3fc');
    b.tri(12, 5, 14, 10, 10, 10, stoneHi);
    b.tri(20, 5, 18, 10, 22, 10, stoneHi);
  }
  b.ellipse(16, 12, 4.5, 4, stoneHi);
  b.px(14, 12, accent);
  b.px(18, 12, accent);
  b.ellipse(16, 20, 5, 6, stone);
  b.line(16, 16, 16, 24, accent);
  b.rect(11, 25, 3, 4, stoneHi);
  b.rect(18, 25, 3, 4, stoneHi);
  b.autoOutline(HD2D_THEME.outline);
}

function drawForgeWisp(b             , _el              , f       ) {
  const flicker = f === 1 ? -1 : 0;
  // Swirling Fire Elemental Silhouette (32x32)
  b.tri(16, 4 + flicker, 9, 17, 23, 17, '#dc2626');
  b.ellipse(16, 18, 7, 7, '#ef4444');
  b.ellipse(16, 19, 4.5, 4.5, '#f97316');
  b.ellipse(16, 20, 2.5, 2.5, '#fde047');
  b.px(14, 16, '#fffbeb');
  b.px(18, 16, '#fffbeb');
  b.px(10, 10 - flicker, '#fb923c');
  b.px(22, 9 + flicker, '#fde047');
  b.autoOutline(HD2D_THEME.outline);
}

function drawIronJuggernaut(b             , _el              , f       ) {
  const bob = f === 1 ? 1 : 0;
  // 36x36 Hydro-Steel Colossus
  b.rect(8, 12 + bob, 20, 15, '#1d4ed8');
  b.rect(10, 14 + bob, 16, 11, '#2563eb');
  b.rect(12, 5 + bob, 12, 8, '#334155');
  b.rect(13, 6 + bob, 10, 3, '#64748b');
  b.rect(14, 9 + bob, 8, 2, '#7dd3fc');
  b.rect(14, 16 + bob, 8, 5, '#e2e8f0');
  b.px(18, 18 + bob, '#38bdf8');
  // Massive Fortress Shield Left Arm
  b.rect(2, 11 + bob, 7, 15, '#475569');
  b.rect(3, 12 + bob, 5, 13, '#94a3b8');
  b.rect(4, 15 + bob, 3, 5, '#f2cb6f');
  // Steam Hammer Right Arm
  b.rect(28, 12 + bob, 5, 12, '#64748b');
  b.rect(27, 9 + bob, 7, 5, '#f59e0b');
  // Boots
  b.rect(10, 27, 6, 6, '#1e293b');
  b.rect(20, 27, 6, 6, '#1e293b');
  b.autoOutline(HD2D_THEME.outline);
}

function drawAshenLich(b             , _el              , f       ) {
  const hover = f === 1 ? -1 : 0;
  // 36x36 Necromancer Lich
  b.rect(15, 2 + hover, 6, 3, '#facc15');
  b.px(14, 3 + hover, '#facc15');
  b.px(21, 3 + hover, '#facc15');
  b.ellipse(18, 10 + hover, 5, 5, '#e2e8f0');
  b.px(16, 10 + hover, '#a855f7');
  b.px(20, 10 + hover, '#a855f7');
  b.rect(16, 13 + hover, 4, 2, '#94a3b8');
  // Ragged Violet Ash Mantle
  b.tri(18, 14 + hover, 8, 32, 28, 32, '#2e1065');
  b.rect(14, 15 + hover, 8, 13, '#581c87');
  b.line(18, 15 + hover, 18, 30, '#cbd5e1');
  // Necro Staff + Floating Phylactery Orb
  b.line(6, 8 + hover, 7, 32, '#573a25');
  b.disc(6, 7 + hover, 2.5, '#c084fc');
  b.px(6, 6 + hover, '#ffffff');
  b.disc(29, 16 - hover, 3, '#a855f7');
  b.px(29, 15 - hover, '#f3e8ff');
  b.autoOutline(HD2D_THEME.outline);
}

function drawPolyhedralAutomaton(b             , _el              , f       ) {
  const rot = f === 1 ? -1 : 0;
  // 44x44 Act 2 Boss: Brass & Emerald D20 Colossus with orbiting rings
  b.ellipse(22, 22, 18, 18, '#58422b');
  b.ellipse(22, 22, 16, 16, '#140c08');
  // Outer brass mechanical cog ring
  b.disc(22, 22 + rot, 13, '#d4a02c');
  b.disc(22, 22 + rot, 11, '#4b331d');
  // D20 Emerald Core facets
  b.tri(22, 11 + rot, 12, 21 + rot, 32, 21 + rot, '#15803d');
  b.tri(12, 21 + rot, 32, 21 + rot, 22, 33 + rot, '#166534');
  b.tri(22, 13 + rot, 16, 22 + rot, 28, 22 + rot, '#4ade80');
  // Glowing Golden Core Eye
  b.disc(22, 21 + rot, 3.2, '#fde047');
  b.px(21, 20 + rot, '#ffffff');
  // Orbiting Floating Gauntlet Pylons
  b.rect(4, 17 - rot, 5, 9, '#c7933b');
  b.rect(35, 17 + rot, 5, 9, '#c7933b');
  b.px(6, 21 - rot, '#86efac');
  b.px(37, 21 + rot, '#86efac');
  b.autoOutline(HD2D_THEME.outline);
}

function drawVoidReaper(b             , _el              , f       ) {
  const hover = f === 1 ? -1 : 0;
  // 32x32 Flame Wraith with Sweeping Crescent Scythe
  b.ellipse(15, 9 + hover, 5, 5, '#1e1b2e');
  b.px(13, 9 + hover, '#fb923c');
  b.px(17, 9 + hover, '#fb923c');
  b.tri(15, 13 + hover, 8, 29, 22, 29, '#2a122e');
  b.rect(12, 14 + hover, 6, 12, '#7f1d1d');
  // Giant Glowing Scythe
  b.line(23, 6 + hover, 23, 29, '#78350f');
  b.line(15, 4 + hover, 25, 6 + hover, '#e2e8f0');
  b.line(11, 7 + hover, 22, 5 + hover, '#fb923c');
  b.px(10, 8 + hover, '#fef08a');
  b.autoOutline(HD2D_THEME.outline);
}

function drawHexer(b             , el              , f       ) {
  const hover = f === 1 ? -1 : 0;
  const isWater = el === 'water';
  const main = isWater ? '#1d4ed8' : '#15803d';
  const bright = isWater ? '#38bdf8' : '#4ade80';
  const dark = isWater ? '#1e3a8a' : '#14532d';
  // Coral Crown / Stag Antlers + Warlock Robe
  if (isWater) {
    b.tri(11, 3 + hover, 13, 9 + hover, 10, 9 + hover, '#7dd3fc');
    b.tri(21, 3 + hover, 19, 9 + hover, 22, 9 + hover, '#7dd3fc');
  } else {
    b.line(13, 8 + hover, 9, 3 + hover, '#a16207');
    b.line(19, 8 + hover, 23, 3 + hover, '#a16207');
    b.px(10, 3 + hover, '#86efac');
    b.px(22, 3 + hover, '#86efac');
  }
  b.ellipse(16, 10 + hover, 4.5, 4, dark);
  b.px(14, 10 + hover, bright);
  b.px(18, 10 + hover, bright);
  b.tri(16, 14 + hover, 9, 29, 23, 29, main);
  b.rect(14, 15 + hover, 4, 12, bright);
  // Tidal/Briar Orb held on right
  b.disc(25, 16 - hover, 3, bright);
  b.px(24, 15 - hover, '#ffffff');
  b.autoOutline(HD2D_THEME.outline);
}

function drawShadowStalker(b             , _el              , f       ) {
  const crouch = f === 1 ? 1 : 0;
  // 32x32 Agile Wood Shadow Stalker with Twin Leaf Blades
  b.ellipse(16, 10 + crouch, 4.5, 4, '#0f172a');
  b.tri(12, 6 + crouch, 14, 9 + crouch, 11, 10 + crouch, '#166534');
  b.tri(20, 6 + crouch, 18, 9 + crouch, 21, 10 + crouch, '#166534');
  b.px(14, 10 + crouch, '#4ade80');
  b.px(18, 10 + crouch, '#4ade80');
  b.rect(12, 14 + crouch, 8, 8, '#1e293b');
  b.rect(11, 22, 4, 7, '#0f172a');
  b.rect(17, 22, 4, 7, '#0f172a');
  b.line(10, 17 + crouch, 4, 21 + crouch, '#86efac');
  b.line(22, 17 + crouch, 28, 21 + crouch, '#86efac');
  b.autoOutline(HD2D_THEME.outline);
}

function drawCrimsonWarden(b             , _el              , f       ) {
  const bob = f === 1 ? -1 : 0;
  // 36x36 Act 3 Elite: Crimson Royal Paladin
  b.tri(13, 3 + bob, 15, 9 + bob, 11, 9 + bob, '#facc15');
  b.tri(23, 3 + bob, 21, 9 + bob, 25, 9 + bob, '#facc15');
  b.rect(13, 6 + bob, 10, 9, '#7f1d1d');
  b.rect(15, 10 + bob, 6, 2, '#fde047');
  b.rect(9, 15 + bob, 18, 13, '#b91c1c');
  b.rect(13, 16 + bob, 10, 10, '#f3cb65');
  b.rect(15, 18 + bob, 6, 6, '#991b1b');
  // Spiked Tower Shield + Halberd
  b.rect(3, 13 + bob, 6, 15, '#475569');
  b.rect(4, 14 + bob, 4, 13, '#f3cb65');
  b.line(30, 4 + bob, 30, 32, '#cbd5e1');
  b.tri(27, 6 + bob, 33, 6 + bob, 30, 2 + bob, '#ef4444');
  b.rect(11, 28, 5, 5, '#450a0a');
  b.rect(20, 28, 5, 5, '#450a0a');
  b.autoOutline(HD2D_THEME.outline);
}

function drawVoidHarbinger(b             , _el              , f       ) {
  const hover = f === 1 ? -1 : 0;
  // 36x36 Floating 4-Armed Abyssal Void Spirit
  b.disc(18, 15 + hover, 9, '#3b0764');
  b.disc(18, 15 + hover, 7, '#1e1b4b');
  b.ellipse(18, 12 + hover, 4.5, 4.5, '#090512');
  b.px(16, 12 + hover, '#f472b6');
  b.px(20, 12 + hover, '#f472b6');
  b.px(18, 10 + hover, '#fde047');
  b.tri(18, 16 + hover, 10, 33, 26, 33, '#4c1d95');
  b.line(18, 18 + hover, 18, 31, '#c084fc');
  // 4 floating spectral claw arms
  b.line(11, 16 + hover, 5, 11 - hover, '#a855f7');
  b.line(25, 16 + hover, 31, 11 - hover, '#a855f7');
  b.line(12, 22 + hover, 6, 25 + hover, '#7e22ce');
  b.line(24, 22 + hover, 30, 25 + hover, '#7e22ce');
  b.autoOutline(HD2D_THEME.outline);
}

function drawOctaviaBoss(b             , _el              , f       ) {
  const hover = f === 1 ? -1 : 0;
  // 44x44 Final Boss: Empress of Fate with Golden Halo Wheel + Twin Fate Crystals
  // Outer Astral Fate Ring segments
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + (f === 1 ? 0.15 : 0);
    const rx = Math.round(22 + Math.cos(a) * 16);
    const ry = Math.round(20 + Math.sin(a) * 16);
    b.px(rx, ry, i % 2 === 0 ? '#facc15' : '#a855f7');
  }
  // Golden Spire Crown
  b.tri(16, 9 + hover, 18, 4 + hover, 20, 9 + hover, '#f3cb65');
  b.tri(20, 9 + hover, 22, 2 + hover, 24, 9 + hover, '#fef08a');
  b.tri(24, 9 + hover, 26, 4 + hover, 28, 9 + hover, '#f3cb65');
  // Pale Empress Face + Royal Purple Gaze
  b.ellipse(22, 13 + hover, 5, 4.5, '#f5ebd6');
  b.px(20, 13 + hover, '#dc2626');
  b.px(24, 13 + hover, '#dc2626');
  // Celestial Indigo + Crimson Gown
  b.tri(22, 17 + hover, 10, 40, 34, 40, '#31152b');
  b.rect(17, 18 + hover, 10, 20, '#6b1d45');
  b.rect(20, 18 + hover, 4, 21, '#f3cb65');
  b.rect(13, 18 + hover, 4, 14, '#7f1d1d');
  b.rect(27, 18 + hover, 4, 14, '#1e3a8a');
  // Floating Left Ruby & Right Sapphire Fate Diamonds
  const cy = f === 1 ? -1 : 1;
  b.tri(8, 17 + cy, 5, 22 + cy, 11, 22 + cy, '#ef4444');
  b.tri(8, 27 + cy, 5, 22 + cy, 11, 22 + cy, '#991b1b');
  b.px(8, 21 + cy, '#fecaca');
  b.tri(36, 17 - cy, 33, 22 - cy, 39, 22 - cy, '#38bdf8');
  b.tri(36, 27 - cy, 33, 22 - cy, 39, 22 - cy, '#1d4ed8');
  b.px(36, 21 - cy, '#e0f2fe');
  b.autoOutline(HD2D_THEME.outline);
}

function drawFateTotem(b             , el              , f       ) {
  const floatY = f === 1 ? -1 : 0;
  const pal = HD2D_THEME.elements[el];
  // Floating Rune Obelisk Totem (32x32)
  b.rect(11, 7 + floatY, 10, 18, '#334155');
  if (el === 'fire') {
    // Brazier Flame Crown
    b.tri(16, 1 + floatY, 12, 7 + floatY, 20, 7 + floatY, '#ef4444');
    b.tri(16, 3 + floatY, 14, 7 + floatY, 18, 7 + floatY, '#fde047');
  } else if (el === 'water') {
    // Flowing Chalice Wings
    b.rect(9, 5 + floatY, 14, 2, '#38bdf8');
    b.line(9, 7 + floatY, 9, 13 + floatY, '#7dd3fc');
    b.line(22, 7 + floatY, 22, 13 + floatY, '#7dd3fc');
  } else {
    // Thorny Vine Crown
    b.line(13, 7 + floatY, 9, 3 + floatY, '#22c55e');
    b.line(19, 7 + floatY, 23, 3 + floatY, '#22c55e');
    b.rect(12, 5 + floatY, 8, 2, '#4ade80');
  }
  b.rect(13, 9 + floatY, 6, 14, '#1e293b');
  b.disc(16, 14 + floatY, 3, pal.primary);
  b.px(15, 13 + floatY, pal.secondary);
  b.line(14, 19 + floatY, 18, 19 + floatY, pal.secondary);
  b.line(14, 21 + floatY, 18, 21 + floatY, pal.primary);
  // Stone pedestal base
  b.rect(10, 27, 12, 3, '#475569');
  b.autoOutline(HD2D_THEME.outline);
}

export const ENEMY_SPRITE_REGISTRY                                   = {
  goblin_cutthroat: { width: 32, height: 32, scale: 4, draw: drawGoblin },
  bone_archer: { width: 32, height: 32, scale: 4, draw: drawBoneArcher },
  tavern_brute: { width: 32, height: 32, scale: 4, draw: drawTavernBrute },
  blood_hound: { width: 32, height: 32, scale: 4, draw: drawBloodHound },
  gilded_mimic: { width: 36, height: 36, scale: 4, draw: drawGildedMimic },
  crypt_knight: { width: 36, height: 36, scale: 4, draw: drawCryptKnight },
  obsidian_croupier: { width: 44, height: 44, scale: 4, draw: drawObsidianCroupier },
  clockwork_sentinel: { width: 32, height: 32, scale: 4, draw: drawClockworkSentinel },
  plague_alchemist: { width: 32, height: 32, scale: 4, draw: drawPlagueAlchemist },
  gargoyle_frost: { width: 32, height: 32, scale: 4, draw: drawGargoyle },
  gargoyle_ember: { width: 32, height: 32, scale: 4, draw: drawGargoyle },
  forge_wisp: { width: 32, height: 32, scale: 4, draw: drawForgeWisp },
  iron_juggernaut: { width: 36, height: 36, scale: 4, draw: drawIronJuggernaut },
  ashen_lich: { width: 36, height: 36, scale: 4, draw: drawAshenLich },
  polyhedral_automaton: { width: 44, height: 44, scale: 4, draw: drawPolyhedralAutomaton },
  void_reaper: { width: 32, height: 32, scale: 4, draw: drawVoidReaper },
  hexer_tide: { width: 32, height: 32, scale: 4, draw: drawHexer },
  hexer_briar: { width: 32, height: 32, scale: 4, draw: drawHexer },
  shadow_stalker: { width: 32, height: 32, scale: 4, draw: drawShadowStalker },
  crimson_warden: { width: 36, height: 36, scale: 4, draw: drawCrimsonWarden },
  void_harbinger: { width: 36, height: 36, scale: 4, draw: drawVoidHarbinger },
  octavia_boss: { width: 44, height: 44, scale: 4, draw: drawOctaviaBoss },
  fate_totem_fire: { width: 32, height: 32, scale: 4, draw: drawFateTotem },
  fate_totem_water: { width: 32, height: 32, scale: 4, draw: drawFateTotem },
  fate_totem_wood: { width: 32, height: 32, scale: 4, draw: drawFateTotem },
};

const ARTWORK_ALIAS                         = {
  goblin: 'goblin_cutthroat',
  skeleton: 'crypt_knight',
  brute: 'tavern_brute',
  hound: 'blood_hound',
  mimic: 'gilded_mimic',
  croupier: 'obsidian_croupier',
  sentinel: 'clockwork_sentinel',
  alchemist: 'plague_alchemist',
  gargoyle: 'gargoyle_frost',
  gargoyle_fire: 'gargoyle_ember',
  wisp: 'forge_wisp',
  juggernaut: 'iron_juggernaut',
  reaper: 'void_reaper',
  automaton: 'polyhedral_automaton',
  hexer_water: 'hexer_tide',
  hexer_wood: 'hexer_briar',
  stalker: 'shadow_stalker',
  warden: 'crimson_warden',
  octavia: 'octavia_boss',
  totem: 'fate_totem_fire',
  totem_water: 'fate_totem_water',
  totem_wood: 'fate_totem_wood',
};

export function resolveEnemySpriteKey(templateId        , artworkId        )         {
  if (ENEMY_SPRITE_REGISTRY[templateId]) return templateId;
  const alias = ARTWORK_ALIAS[artworkId];
  if (alias && ENEMY_SPRITE_REGISTRY[alias]) return alias;
  return 'goblin_cutthroat';
}

export function getEnemySpriteDataUrls(
  templateId        ,
  artworkId        ,
  element              ,
)                   {
  const key = resolveEnemySpriteKey(templateId, artworkId);
  const entry = ENEMY_SPRITE_REGISTRY[key];
  const f0 = getCachedPixelDataUrl(`enemy|${key}|${element}|0`, entry.width, entry.height, entry.scale, (b) =>
    entry.draw(b, element, 0),
  );
  const f1 = getCachedPixelDataUrl(`enemy|${key}|${element}|1`, entry.width, entry.height, entry.scale, (b) =>
    entry.draw(b, element, 1),
  );
  return [f0, f1];
}

export function renderEnemyPixelSpriteHtml(
  templateId        ,
  artworkId        ,
  element              ,
  isBoss = false,
)         {
  const [f0, f1] = getEnemySpriteDataUrls(templateId, artworkId, element);
  const key = resolveEnemySpriteKey(templateId, artworkId);
  const aura = HD2D_THEME.elements[element]?.glow ?? HD2D_THEME.elements.fire.glow;
  return `
    <div class="enemy-artwork-svg px-enemy-stage ${isBoss ? 'is-boss-sprite' : ''} elem-aura-${escapeHtml(element)}" style="--enemy-aura:${aura}" aria-hidden="true">
      ${isBoss ? '<span class="px-boss-sigil-floor"></span>' : ''}
      <span class="px-enemy-backlight"></span>
      <span class="px-ground-shadow"></span>
      <span class="px-sprite-wrap px-enemy-wrap" data-sprite-key="${escapeHtml(key)}">
        <img class="px-sprite-img px-frame-a" src="${f0}" alt="" />
        <img class="px-sprite-img px-frame-b" src="${f1}" alt="" />
      </span>
    </div>
  `;
}
