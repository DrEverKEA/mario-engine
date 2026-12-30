import { SpriteSheet } from '../../../engine/renderer/SpriteSheet';

const PALETTE = {
    '.': null,       // Transparent
    A: '#C8E8FF',    // Cloud Highlight / Shadow
    R: '#E52521',    // Mario Red / Mushroom Cap
    B: '#6B4423',    // Brown (Hair, Shoes, Goomba, Ground)
    S: '#FBD000',    // Gold / Coin / Question Block
    P: '#FFCC99',    // Skin / Peach
    U: '#049CD8',    // Blue Overalls
    W: '#FFFFFF',    // White
    K: '#1A1A1A',    // Black Outline / Eyes
    G: '#43B047',    // Pipe Green
    L: '#7CE87E',    // Pipe Highlight
    D: '#256D27',    // Pipe Shadow
    C: '#B84A39',    // Brick Red
    M: '#8B3325',    // Brick Mortar / Dark
    T: '#D9A066',    // Tan / Goomba Feet / Ground Highlight
    X: '#8C7B75',    // Used Block Grey
    Y: '#FBD000',    // Used when in Star mode
};

const SPRITE_GRIDS = {
    mario_idle: [
        '.....RRRRR......',
        '....RRRRRRRRR...',
        '....BBBPPKP.....',
        '...BPBPPPKPP....',
        '...BPBBPPPKPPP..',
        '...BBPPPPKKKK...',
        '.....PPPPPPP....',
        '....RRURR.......',
        '...RRRURRR......',
        '..RRRRURRRR.....',
        '..PPRUSURPP.....',
        '..PPPUUUPPP.....',
        '..PPUUUUUPP.....',
        '....UU.UU.......',
        '...BBB.BBB......',
        '..BBBB.BBBB.....',
    ],
    mario_walk_1: [
        '.....RRRRR......',
        '....RRRRRRRRR...',
        '....BBBPPKP.....',
        '...BPBPPPKPP....',
        '...BPBBPPPKPPP..',
        '...BBPPPPKKKK...',
        '.....PPPPPPP....',
        '....RRURR.......',
        '...RRRURRRP.....',
        '..PRRRURRRPP....',
        '..PPRUSURR......',
        '....UUUUU.......',
        '...UUU.UUU......',
        '..BBB...BBB.....',
        '.BBBB....BBB....',
        '................',
    ],
    mario_walk_2: [
        '.....RRRRR......',
        '....RRRRRRRRR...',
        '....BBBPPKP.....',
        '...BPBPPPKPP....',
        '...BPBBPPPKPPP..',
        '...BBPPPPKKKK...',
        '.....PPPPPPP....',
        '....RRURR.......',
        '....RRURRR......',
        '...RRRURRR......',
        '...PRUSURP......',
        '....UUUUU.......',
        '....UUUUU.......',
        '....BBBBB.......',
        '...BBBBBB.......',
        '................',
    ],
    mario_jump: [
        '.....RRRRR..PP..',
        '....RRRRRRRRPP..',
        '....BBBPPKPRR...',
        '...BPBPPPKPRR...',
        '...BPBBPPPKPR...',
        '...BBPPPPKKKK...',
        '.....PPPPPPP....',
        '...RRRURRRR.....',
        '..PRRRURRR......',
        '..PPRUSUUU......',
        '....UUUUUUU.....',
        '...UUUU..UUU....',
        '..BBB.....BBB...',
        '.BBBB.....BBBB..',
        '................',
        '................',
    ],
    mario_crouch: [
        '................',
        '................',
        '................',
        '................',
        '.....RRRRR......',
        '....RRRRRRRRR...',
        '....BBBPPKP.....',
        '...BPBPPPKPP....',
        '...BPBBPPPKPPP..',
        '...BBPPPPKKKK...',
        '...RRPPPPPPP....',
        '..RRRRUSURRR....',
        '..PPRUUUUURPP...',
        '...UUUUUUUUU....',
        '..BBBB...BBBB...',
        '.BBBBB...BBBBB..',
    ],
    goomba_walk_1: [
        '......BBBB......',
        '.....BBBBBB.....',
        '....BBBBBBBB....',
        '...BBBBBBBBBB...',
        '..BBKKBBBBKKBB..',
        '..BWWKBBBBKWWB..',
        '..BWWKBBBBKWWB..',
        '.BBBBBBBBBBBBBB.',
        '.BBBBBBBBBBBBBB.',
        '..BBBBTTTTBBBB..',
        '....TTTTTTTT....',
        '....TTTTTTTT....',
        '...KKKTTTT......',
        '..KKKKK..KKK....',
        '..KKKKK..KKKK...',
        '................',
    ],
    goomba_walk_2: [
        '......BBBB......',
        '.....BBBBBB.....',
        '....BBBBBBBB....',
        '...BBBBBBBBBB...',
        '..BBKKBBBBKKBB..',
        '..BWWKBBBBKWWB..',
        '..BWWKBBBBKWWB..',
        '.BBBBBBBBBBBBBB.',
        '.BBBBBBBBBBBBBB.',
        '..BBBBTTTTBBBB..',
        '....TTTTTTTT....',
        '....TTTTTTTT....',
        '......TTTTKKK...',
        '....KKK..KKKKK..',
        '...KKKK..KKKKK..',
        '................',
    ],
    mushroom: [
        '.....KKKKKK.....',
        '...KKRRRRRRKK...',
        '..KRRWWWRRWWKK..',
        '.KRRRWWWRRWWWRK.',
        '.KRRWWWWRRRWWRK.',
        'KRRRRWWWRRRRRRRK',
        'KWWWRRRRRRRRWWWK',
        'KWWWRRRRRRRRWWWK',
        'KRRRRRRRRRRRRRRK',
        '.KKKKKKKKKKKKKK.',
        '...KPPPPPPPPK...',
        '...KPPKPPKPPK...',
        '...KPPKPPKPPK...',
        '...KPPPPPPPPK...',
        '....KKKKKKKK....',
        '................',
    ],
    tile_ground: [
        'TTTTTTTTTTTTTTTT',
        'TBBBBBBTBBBBBBBT',
        'TBBBBBBTBBBBBBBT',
        'TBBBBBBKBBBBBBBK',
        'TBBBBBBKBBBBBBBK',
        'TKKKKKKKTKKKKKKK',
        'BBBBKTTTTTTKBBBB',
        'BBBBKBBBBBBKBBBB',
        'BBBBKBBBBBBKBBBB',
        'BBBBKBBBBBBKBBBB',
        'KKKKTKKKKKKTKKKK',
        'TBBBBBBKBBBBBBBT',
        'TBBBBBBKBBBBBBBT',
        'TBBBBBBKBBBBBBBT',
        'TBBBBBBKBBBBBBBT',
        'KKKKKKKKKKKKKKKK',
    ],
    tile_brick: [
        'CCCCCCCCCCCCCCCC',
        'CCCCCCCMCCCCCCCM',
        'CCCCCCCMCCCCCCCM',
        'MMMMMMMMMMMMMMMM',
        'CCCMCCCCCCCMCCCC',
        'CCCMCCCCCCCMCCCC',
        'CCCMCCCCCCCMCCCC',
        'MMMMMMMMMMMMMMMM',
        'CCCCCCCMCCCCCCCM',
        'CCCCCCCMCCCCCCCM',
        'CCCCCCCMCCCCCCCM',
        'MMMMMMMMMMMMMMMM',
        'CCCMCCCCCCCMCCCC',
        'CCCMCCCCCCCMCCCC',
        'CCCMCCCCCCCMCCCC',
        'MMMMMMMMMMMMMMMM',
    ],
    tile_question: [
        'KKKKKKKKKKKKKKKK',
        'KSSSSSSSSSSSSSSK',
        'KSKSSSSSSSSSSKSK',
        'KSSSSKKKKKKSSSSK',
        'KSSSKKWWWWKKSSSK',
        'KSSSKWWKKWWKSSSK',
        'KSSSKWWKKWWKSSSK',
        'KSSSSKKSSWWKSSSK',
        'KSSSSSSSSWWKSSSK',
        'KSSSSSSKWWKSSSSK',
        'KSSSSSSKWWKSSSSK',
        'KSSSSSSKKKKSSSSK',
        'KSSSSSSKWWKSSSSK',
        'KSKSSSSKKKKSSKSK',
        'KSSSSSSSSSSSSSSK',
        'KKKKKKKKKKKKKKKK',
    ],
    tile_used: [
        'KKKKKKKKKKKKKKKK',
        'KXXXXXXXXXXXXXXK',
        'KXKXXXXXXXXXXKXK',
        'KXXXXXXXXXXXXXXK',
        'KXXXXXXXXXXXXXXK',
        'KXXXXXXXXXXXXXXK',
        'KXXXXXXXXXXXXXXK',
        'KXXXXXXXXXXXXXXK',
        'KXXXXXXXXXXXXXXK',
        'KXXXXXXXXXXXXXXK',
        'KXXXXXXXXXXXXXXK',
        'KXXXXXXXXXXXXXXK',
        'KXXXXXXXXXXXXXXK',
        'KXKXXXXXXXXXXKXK',
        'KXXXXXXXXXXXXXXK',
        'KKKKKKKKKKKKKKKK',
    ],
    tile_pipe: [
        'KKKKKKKKKKKKKKKK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
        'KGGLLLGGGGGGGDDK',
    ],
    fire_flower: [
        '....KKKKKKKK....',
        '..KKRRRRRRRRKK..',
        '.KRRSSSSSSSSRRK.',
        'KRRSSWWWWWWSSRRK',
        'KRRSSWKWWKWSSRRK',
        'KRRSSWKWWKWSSRRK',
        'KRRSSWWWWWWSSRRK',
        '.KRRSSSSSSSSRRK.',
        '..KKRRRRRRRRKK..',
        '....KKKKKKKK....',
        '..KK...GG...KK..',
        '.KGGK..GG..KGGK.',
        '.KGGGK.GG.KGGGK.',
        '..KGGGGGGGGGGK..',
        '....KKKGGKKK....',
        '......KKKK......',
    ],
    fireball: [
        '................',
        '................',
        '.....RRRRRR.....',
        '....RRRRRRRR....',
        '...RRSSSSSSRR...',
        '..RRSSWWWWSSRR..',
        '..RRSWWWWWWSSR..',
        '..RRSWWWWWWSSR..',
        '..RRSSWWWWSSRR..',
        '...RRSSSSSSRR...',
        '....RRRRRRRR....',
        '.....RRRRRR.....',
        '................',
        '................',
        '................',
        '................',
    ],
    koopa_walk_1: [
        '........KKKK....',
        '.......KSSSSK...',
        '......KSSWWSSK..',
        '......KSSWKSSK..',
        '.......KSSSSSK..',
        '....KKKKKSSKK...',
        '..KKGGGGKSSK....',
        '.KGGLLGGKSSK....',
        '.KGGLLGGKSSK....',
        '.KGGGGGGKSSK....',
        '..KGGGGKKWK.....',
        '...KKKKKWWK.....',
        '....KSSKKSSK....',
        '...KSSK..KSSK...',
        '...KKKK..KKKK...',
        '................',
    ],
    koopa_walk_2: [
        '........KKKK....',
        '.......KSSSSK...',
        '......KSSWWSSK..',
        '......KSSWKSSK..',
        '.......KSSSSSK..',
        '....KKKKKSSKK...',
        '..KKGGGGKSSK....',
        '.KGGLLGGKSSK....',
        '.KGGLLGGKSSK....',
        '.KGGGGGGKSSK....',
        '..KGGGGKKWK.....',
        '...KKKKKWWK.....',
        '.....KSSK.......',
        '....KSSKK.......',
        '....KKKK........',
        '................',
    ],
    koopa_shell: [
        '................',
        '................',
        '....KKKKKKKK....',
        '..KKGGGGGGGGKK..',
        '.KGGLLGGGGLLGGK.',
        '.KGGLLGGGGLLGGK.',
        'KGGGGGGGGGGGGGGK',
        'KGGDDDDGGDDDDGGK',
        'KGGGGGGGGGGGGGGK',
        'KGGLLGGGGGGLLGGK',
        '.KGGGGGGGGGGGGK.',
        '.KWWWWWWWWWWWWK.',
        '..KKKKKKKKKKKK..',
        '................',
        '................',
        '................',
    ],
    scenery_cloud: [
        '................',
        '................',
        '.....KKKKKK.....',
        '...KKWWWWWWKK...',
        '..KWWWWWWWWWWK..',
        '.KWWWWWWWWWWWWK.',
        'KWWWWWWWWWWWWWWK',
        'KWWWWWWWWWWWWWWK',
        'KAWWWWWWWWWWWWAK',
        'KAAWWWWWWWWWWAAK',
        '.KAAAAAAAAAAAAK.',
        '..KKKKKKKKKKKK..',
        '................',
        '................',
        '................',
        '................',
    ],
    scenery_hill: [
        '......KKKK......',
        '.....KGGGGK.....',
        '....KGGLLGGK....',
        '...KGGGLLGGGK...',
        '..KGGGGGGGGGGK..',
        '..KGGDDGGGGGGK..',
        '.KGGGDDGGGGGGGK.',
        '.KGGGGGGGGDDGGK.',
        'KGGGGGGGGGDDGGGK',
        'KGGGGGGGGGGGGGGK',
        'KGGDDGGGGGGGGGGK',
        'KGGDDGGGGGGDDGGK',
        'KGGGGGGGGGGDDGGK',
        'KGGGGGGGGGGGGGGK',
        'KGGGGGGGGGGGGGGK',
        'KKKKKKKKKKKKKKKK',
    ],
    scenery_bush: [
        '................',
        '................',
        '................',
        '................',
        '................',
        '.....KKKKKK.....',
        '...KKGGGGGGKK...',
        '..KGGLLGGGGGGK..',
        '.KGGLLGGGGLLGGK.',
        'KGGGGGGGGLLGGGGK',
        'KGGGGGGGGGGGGGGK',
        'KGGDDGGGGGGDDGGK',
        'KGGGGGGGGGGGGGGK',
        '.KGGGGGGGGGGGGK.',
        '..KKKKKKKKKKKK..',
        '................',
    ],
    starman: [
        '.......KK.......',
        '......KYYK......',
        '......KYYK......',
        '.....KYYYYK.....',
        '.KKKKKYYYYKKKKK.',
        'KYYYYYYYYYYYYYYK',
        '.KYYYYKYYKYYYYK.',
        '..KYYYKYYKYYYK..',
        '...KYYKYYKYYK...',
        '...KYYYYYYYYK...',
        '..KYYYYYYYYYYK..',
        '..KYYYYKKYYYYK..',
        '.KYYKK....KKYYK.',
        '.KKK........KKK.',
        '................',
        '................',
    ],
};

/**
 * Generates an in-memory 8-bit pixel-art SpriteSheet using an offscreen Canvas.
 * Returns null in headless environments (e.g., Node/Vitest).
 *
 * @returns {SpriteSheet | null}
 */
export function createProceduralAtlas(targetSize = 40) {
    if (typeof document === 'undefined') return null;

    const spriteNames = Object.keys(SPRITE_GRIDS);
    const srcSize = 16;

    // 1. Paint raw 16x16 pixel art onto a tiny scratch canvas
    const scratch = document.createElement('canvas');
    scratch.width = srcSize;
    scratch.height = srcSize;
    const sCtx = scratch.getContext('2d');

    // 2. Pre-scale each sprite once onto the final 1:1 atlas canvas
    const canvas = document.createElement('canvas');
    canvas.width = spriteNames.length * targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const sheet = new SpriteSheet(canvas);

    spriteNames.forEach((name, index) => {
        const offsetX = index * targetSize;
        const grid = SPRITE_GRIDS[name];

        sCtx.clearRect(0, 0, srcSize, srcSize);
        for (let row = 0; row < grid.length; row++) {
            for (let col = 0; col < grid[row].length; col++) {
                const color = PALETTE[grid[row][col]];
                if (color) {
                    sCtx.fillStyle = color;
                    sCtx.fillRect(col, row, 1, 1);
                }
            }
        }

        ctx.drawImage(scratch, 0, 0, srcSize, srcSize, offsetX, 0, targetSize, targetSize);
        sheet.define(name, offsetX, 0, targetSize, targetSize);
    });

    return sheet;
}