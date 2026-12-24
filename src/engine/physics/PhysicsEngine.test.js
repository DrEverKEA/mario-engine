import { describe, it, expect, vi } from 'vitest';
import { PhysicsEngine } from './PhysicsEngine';
import { TileMap } from '../level/TileMap';

/**
 * Creates a small 4x4 TileMap (each tile 40x40px) for isolated physics tests:
 * Row 0: ceiling brick at col 1
 * Row 1-2: open air, with a wall at col 3
 * Row 3: solid floor across all columns
 */
const createTestMap = () =>
    new TileMap({
        tileSize: 40,
        grid: [
            [0, 2, 0, 0],
            [0, 0, 0, 4],
            [0, 0, 0, 4],
            [1, 1, 1, 1],
        ],
    });

describe('PhysicsEngine (AABB Tile Collisions)', () => {
    it('applies gravity and updates vertical position in open air', () => {
        const physics = new PhysicsEngine({ gravity: 1000, maxFallSpeed: 800 });
        const entity = { x: 0, y: 0, vx: 0, vy: 0, width: 32, height: 32, isGrounded: false };

        physics.applyPhysics(entity, 0.1, createTestMap());

        expect(entity.vy).toBe(100);
        expect(entity.y).toBe(10);
        expect(entity.isGrounded).toBe(false);
    });

    it('caps fall speed at maxFallSpeed (terminal velocity)', () => {
        const physics = new PhysicsEngine({ gravity: 5000, maxFallSpeed: 800 });
        const entity = { x: 0, y: 0, vx: 0, vy: 780, width: 32, height: 32, isGrounded: false };

        physics.applyPhysics(entity, 0.01, createTestMap());

        expect(entity.vy).toBe(800);
    });

    it('lands cleanly on top of a solid floor tile', () => {
        const physics = new PhysicsEngine({ gravity: 1000, maxFallSpeed: 800 });
        // Floor is at row 3 (y = 120). Entity height is 32 -> should snap to y = 88.
        const entity = { x: 40, y: 85, vx: 0, vy: 200, width: 32, height: 32, isGrounded: false };

        physics.applyPhysics(entity, 0.1, createTestMap());

        expect(entity.y).toBe(88);
        expect(entity.vy).toBe(0);
        expect(entity.isGrounded).toBe(true);
    });

    it('stops upward velocity when bumping head on a ceiling brick', () => {
        const physics = new PhysicsEngine({ gravity: 0, maxFallSpeed: 800 });
        // Ceiling brick at col 1, row 0 (bottom = 40)
        const entity = { x: 44, y: 45, vx: 0, vy: -200, width: 32, height: 32, isGrounded: false };

        physics.applyPhysics(entity, 0.1, createTestMap());

        expect(entity.y).toBe(40);
        expect(entity.vy).toBe(0);
        expect(entity.isGrounded).toBe(false);
    });

    it('stops horizontal movement when colliding with a solid wall/pipe', () => {
        const physics = new PhysicsEngine({ gravity: 0, maxFallSpeed: 800 });
        // Pipe wall at col 3 (left = 120). Entity width is 32 -> should snap to x = 88.
        const entity = { x: 85, y: 80, vx: 200, vy: 0, width: 32, height: 32, isGrounded: false };

        physics.applyPhysics(entity, 0.1, createTestMap());

        expect(entity.x).toBe(88);
        expect(entity.vx).toBe(0);
    });

    it('invokes onTileCollision with side "bottom" when bumping a ceiling tile', () => {
        const physics = new PhysicsEngine({ gravity: 0, maxFallSpeed: 800 });
        const entity = { x: 44, y: 45, vx: 0, vy: -200, width: 32, height: 32, isGrounded: false };
        const onTileCollision = vi.fn();

        physics.applyPhysics(entity, 0.1, createTestMap(), onTileCollision);

        expect(onTileCollision).toHaveBeenCalledTimes(1);
        expect(onTileCollision).toHaveBeenCalledWith(
            expect.objectContaining({
                entity,
                side: 'bottom',
                tile: expect.objectContaining({ col: 1, row: 0, tileId: 2 }),
            })
        );
    });

    it('detects AABB overlap between two entities accurately', () => {
        const physics = new PhysicsEngine();
        const player = { x: 100, y: 100, width: 32, height: 32 };
        const overlappingEnemy = { x: 120, y: 110, width: 32, height: 32 };
        const separateEnemy = { x: 200, y: 100, width: 32, height: 32 };

        expect(physics.checkAABBOverlap(player, overlappingEnemy)).toBe(true);
        expect(physics.checkAABBOverlap(player, separateEnemy)).toBe(false);
    });
});