import { beforeEach, describe, expect, it } from 'vitest';
import { itemMockService } from '@/services/mock/itemMockService';
import {
  resetMockDb,
  setMockLatencyMs,
  switchMockRole,
} from '@/services/mock/mockDb';
import { ApiError } from '@/types';

describe('itemMockService', () => {
  beforeEach(() => {
    setMockLatencyMs(0);
    resetMockDb();
  });

  it('returns only approved/in-progress FOUND items with non-sensitive fields for Guests', async () => {
    const result = await itemMockService.getPublicFoundItems({ limit: 50 });

    expect(result.data.length).toBeGreaterThan(0);

    for (const item of result.data) {
      expect(['APPROVED', 'CLAIM_IN_PROGRESS']).toContain(item.status);
      expect(item).not.toHaveProperty('reporter');
      expect(item).not.toHaveProperty('verificationPrompt');
      expect(item).not.toHaveProperty('rejectionReason');
      expect(item).not.toHaveProperty('claimsCount');
      expect(item).not.toHaveProperty('type');
    }

    // Pending found item (itm_108) and lost item (itm_106) must be hidden from Guests
    const ids = result.data.map((i) => i.id);
    expect(ids).not.toContain('itm_108');
    expect(ids).not.toContain('itm_106');
    expect(ids).not.toContain('itm_109');
  });

  it('rejects Guest access to getItems when unauthenticated', async () => {
    await expect(itemMockService.getItems()).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHENTICATED',
    });
  });

  it('filters, sorts, and paginates authenticated item listings', async () => {
    switchMockRole('STUDENT_STAFF');

    const lostElectronics = await itemMockService.getItems({
      type: 'LOST',
      categoryId: 'cat_elec',
    });
    expect(lostElectronics.data.length).toBeGreaterThan(0);
    expect(
      lostElectronics.data.every(
        (i) => i.type === 'LOST' && i.categoryId === 'cat_elec',
      ),
    ).toBe(true);

    const searchRes = await itemMockService.getItems({ search: 'casio' });
    expect(searchRes.data.map((i) => i.id)).toContain('itm_102');

    const page1 = await itemMockService.getItems({
      page: 1,
      limit: 4,
      sortBy: 'title',
      sortOrder: 'asc',
    });
    expect(page1.data).toHaveLength(4);
    expect(page1.meta.totalPages).toBeGreaterThan(1);
    expect(
      page1.data[0].title.localeCompare(page1.data[1].title),
    ).toBeLessThanOrEqual(0);
  });

  it('throws 404 when Guest requests a LOST or pending item publicly', async () => {
    await expect(itemMockService.getPublicFoundItemById('itm_106')).rejects.toBeInstanceOf(
      ApiError,
    );
    await expect(itemMockService.getPublicFoundItemById('itm_108')).rejects.toMatchObject({
      status: 404,
    });
  });
});
