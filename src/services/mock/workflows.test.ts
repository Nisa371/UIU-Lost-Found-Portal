import { beforeEach, describe, expect, it } from 'vitest';
import { adminMockService } from '@/services/mock/adminMockService';
import { authMockService } from '@/services/mock/authMockService';
import { categoryMockService } from '@/services/mock/categoryMockService';
import { chatMockService } from '@/services/mock/chatMockService';
import { claimMockService } from '@/services/mock/claimMockService';
import { itemMockService } from '@/services/mock/itemMockService';
import {
  resetMockDb,
  setMockCurrentUser,
  setMockLatencyMs,
  switchMockRole,
} from '@/services/mock/mockDb';
import { uploadMockService } from '@/services/mock/uploadMockService';

describe('Mock domain workflows', () => {
  beforeEach(() => {
    setMockLatencyMs(0);
    resetMockDb();
  });

  it('runs item submission -> admin rejection reason check -> approval', async () => {
    await authMockService.login({
      identifier: 'student@uiu.ac.bd',
      password: 'demo',
    });

    const uploaded = await uploadMockService.uploadImage(
      new File([new Uint8Array(128)], 'notebook.png', { type: 'image/png' }),
      'item',
    );
    expect(uploaded.url.startsWith('data:image/png;base64,')).toBe(true);

    const created = await itemMockService.createItem({
      type: 'FOUND',
      title: 'Orange Spiral Notebook',
      categoryId: 'cat_books',
      description: 'Found on the reading table near the window.',
      location: 'UIU Library Floor 4',
      dateOccurred: '2026-12-17',
      imageIds: [uploaded.id],
      verificationPrompt: 'What course code is written on page 1?',
    });
    expect(created.status).toBe('PENDING_APPROVAL');
    expect(created.images).toHaveLength(1);
    expect(created.images[0].url).toBe(uploaded.url);

    // Non-admins cannot moderate
    await expect(
      adminMockService.moderateItem(created.id, { decision: 'APPROVE' }),
    ).rejects.toMatchObject({ status: 403 });

    switchMockRole('ADMIN');

    // Rejection requires reason
    await expect(
      adminMockService.moderateItem(created.id, { decision: 'REJECT', reason: '   ' }),
    ).rejects.toMatchObject({ status: 400, code: 'REJECTION_REASON_REQUIRED' });

    const approved = await adminMockService.moderateItem(created.id, {
      decision: 'APPROVE',
    });
    expect(approved.status).toBe('APPROVED');
  });

  it('enforces self-claim and duplicate-claim guards, then completes dual handover', async () => {
    // Self-claim prevention (Nisa owns itm_106)
    switchMockRole('STUDENT_STAFF');
    await expect(
      claimMockService.createClaim('itm_106', {
        verificationAnswer: 'It is my own charger',
        identifyingDetails: 'White 65W adapter',
      }),
    ).rejects.toMatchObject({ status: 400, code: 'SELF_CLAIM_NOT_ALLOWED' });

    // Submit valid claim on itm_101 (owned by staff Tanvir)
    const claim = await claimMockService.createClaim('itm_101', {
      verificationAnswer: 'Soundcore brand inside the lid with a tiny scratch.',
      identifyingDetails: 'Scratch is near the hinge.',
    });
    expect(claim.status).toBe('SUBMITTED');

    // Duplicate active claim blocked
    await expect(
      claimMockService.createClaim('itm_101', {
        verificationAnswer: 'Second attempt',
        identifyingDetails: 'Details',
      }),
    ).rejects.toMatchObject({ status: 409, code: 'DUPLICATE_CLAIM' });

    // Reporter approves claim -> item moves to HANDOVER_PENDING
    setMockCurrentUser('usr_staff_1');
    const approved = await claimMockService.reviewClaim(claim.id, {
      action: 'APPROVE',
      note: 'Matches the lid mark.',
    });
    expect(approved.status).toBe('APPROVED');

    // Reporter confirms handover first
    const afterReporter = await claimMockService.confirmHandover(claim.id);
    expect(afterReporter.status).toBe('APPROVED');
    expect(afterReporter.handoverConfirmedByReporter).toBe(true);

    // Claimant confirms handover -> COMPLETED and item RESOLVED
    setMockCurrentUser('usr_student_1');
    const completed = await claimMockService.confirmHandover(claim.id);
    expect(completed.status).toBe('COMPLETED');
    expect(completed.handoverConfirmedByClaimant).toBe(true);

    const item = await itemMockService.getItemById('itm_101');
    expect(item.status).toBe('RESOLVED');
  });

  it('resolves disputed claims with AWARD_CLAIM and REJECT_ALL', async () => {
    switchMockRole('ADMIN');

    const resolved = await adminMockService.resolveDispute('dsp_301', {
      resolution: 'AWARD_CLAIM',
      winningClaimId: 'clm_202',
      adminNotes: 'Verified UIU library card number.',
    });
    expect(resolved.status).toBe('RESOLVED');
    expect(resolved.winningClaimId).toBe('clm_202');

    const winner = await claimMockService.getClaimById('clm_202');
    const loser = await claimMockService.getClaimById('clm_203');
    const item = await itemMockService.getItemById('itm_103');
    expect(winner.status).toBe('APPROVED');
    expect(loser.status).toBe('REJECTED');
    expect(item.status).toBe('HANDOVER_PENDING');

    // Escalate a new dispute and resolve with REJECT_ALL
    setMockCurrentUser('usr_student_2');
    const newDispute = await claimMockService.escalateDispute('clm_204', {
      reason: 'Requesting admin review.',
    });
    expect(newDispute.status).toBe('OPEN');

    switchMockRole('ADMIN');
    const rejectedAll = await adminMockService.resolveDispute(newDispute.id, {
      resolution: 'REJECT_ALL',
      adminNotes: 'Insufficient ownership proof.',
    });
    expect(rejectedAll.status).toBe('RESOLVED');
    const umbrella = await itemMockService.getItemById('itm_105');
    expect(umbrella.status).toBe('APPROVED');
  });

  it('protects in-use categories from deletion with 409 conflict', async () => {
    switchMockRole('ADMIN');

    await expect(categoryMockService.deleteCategory('cat_elec')).rejects.toMatchObject({
      status: 409,
      code: 'CATEGORY_IN_USE',
    });

    // Unused inactive category can be deleted
    await expect(categoryMockService.deleteCategory('cat_sports')).resolves.toBeUndefined();
  });

  it('handles chat thread creation, sending messages, and marking read', async () => {
    setMockCurrentUser('usr_student_1');

    const threadsBefore = await chatMockService.getThreads();
    const thr401 = threadsBefore.find((t) => t.id === 'thr_401')!;
    expect(thr401.unreadCount).toBe(1);

    await chatMockService.markThreadRead('thr_401');
    const threadsAfter = await chatMockService.getThreads();
    expect(threadsAfter.find((t) => t.id === 'thr_401')!.unreadCount).toBe(0);

    const sent = await chatMockService.sendMessage('thr_401', {
      body: 'On my way to the lobby now!',
    });
    expect(sent.body).toBe('On my way to the lobby now!');

    const createdThread = await chatMockService.getOrCreateThread({
      itemId: 'itm_104',
    });
    expect(createdThread.itemId).toBe('itm_104');
  });

  it('computes dynamic statistics reports for admins', async () => {
    switchMockRole('ADMIN');
    const report = await adminMockService.getStatistics();

    expect(report.summary.totalReported).toBe(12);
    expect(report.summary.totalLost + report.summary.totalFound).toBe(12);
    expect(report.summary.openDisputes).toBe(1);
    expect(report.byCategory.length).toBeGreaterThan(0);
    expect(report.monthlyTrend.length).toBeGreaterThan(0);
    expect(report.byStatus.length).toBeGreaterThan(0);
  });

  it('prevents claiming LOST items and prevents Admins from posting or claiming', async () => {
    setMockCurrentUser('usr_student_2');
    await expect(
      claimMockService.createClaim('itm_106', {
        verificationAnswer: 'I think I saw this charger',
        identifyingDetails: 'White 65W charger in lab',
      }),
    ).rejects.toMatchObject({ status: 400, code: 'ONLY_FOUND_ITEMS_CLAIMABLE' });

    switchMockRole('ADMIN');
    await expect(
      itemMockService.createItem({
        type: 'LOST',
        title: 'Admin Test Phone',
        categoryId: 'cat_elec',
        description: 'Testing admin cannot submit lost item reports.',
        location: 'Main Building - Room 523',
        dateOccurred: '2026-12-20',
      }),
    ).rejects.toMatchObject({ status: 403, code: 'ADMIN_CANNOT_POST' });

    await expect(
      claimMockService.createClaim('itm_101', {
        verificationAnswer: 'Admin claim attempt',
        identifyingDetails: 'Should be blocked by role guard',
      }),
    ).rejects.toMatchObject({ status: 403, code: 'ADMIN_CANNOT_CLAIM' });
  });

  it('allows owner to mark an approved LOST item as RESOLVED and guards misuse', async () => {
    // Non-owner cannot resolve someone else's lost item
    setMockCurrentUser('usr_student_2');
    await expect(itemMockService.resolveLostItem('itm_106')).rejects.toMatchObject({
      status: 403,
      code: 'FORBIDDEN',
    });

    // FOUND items cannot be self-resolved (must use claim handover flow)
    setMockCurrentUser('usr_staff_1');
    await expect(itemMockService.resolveLostItem('itm_101')).rejects.toMatchObject({
      status: 400,
      code: 'ONLY_LOST_ITEMS_SELF_RESOLVABLE',
    });

    // Owner marks approved LOST item as RESOLVED
    setMockCurrentUser('usr_student_1');
    const resolved = await itemMockService.resolveLostItem('itm_106');
    expect(resolved.status).toBe('RESOLVED');
  });

  it('auto-creates and updates an open Admin dispute on 2+ competing FOUND claims', async () => {
    // 1st claim on itm_101 stays SUBMITTED and CLAIM_IN_PROGRESS
    setMockCurrentUser('usr_student_1');
    const first = await claimMockService.createClaim('itm_101', {
      verificationAnswer: 'Soundcore brand with N.R. initials inside.',
      identifyingDetails: 'Small scratch near the hinge.',
    });
    expect(first.status).toBe('SUBMITTED');
    expect((await itemMockService.getItemById('itm_101')).status).toBe(
      'CLAIM_IN_PROGRESS',
    );

    // 2nd competing claim auto-opens a dispute and marks both DISPUTED
    setMockCurrentUser('usr_student_2');
    const second = await claimMockService.createClaim('itm_101', {
      verificationAnswer: 'Matte black earbuds case with blue sticker.',
      identifyingDetails: 'Bought last semester near campus.',
    });
    expect(second.status).toBe('DISPUTED');
    expect((await itemMockService.getItemById('itm_101')).status).toBe(
      'DISPUTED',
    );

    switchMockRole('ADMIN');
    expect((await claimMockService.getClaimById(first.id)).status).toBe(
      'DISPUTED',
    );
    const openDisputes = await adminMockService.getDisputes({ status: 'OPEN' });
    const earbudsDispute = openDisputes.find((d) => d.itemId === 'itm_101');
    expect(earbudsDispute).toBeDefined();
    expect(earbudsDispute?.competingClaims).toHaveLength(2);

    // 3rd competing claim joins the same OPEN dispute
    setMockCurrentUser('usr_student_3');
    const third = await claimMockService.createClaim('itm_101', {
      verificationAnswer: 'Black wireless earbuds charging case.',
      identifyingDetails: 'Has a faint scuff on the back.',
    });
    expect(third.status).toBe('DISPUTED');

    switchMockRole('ADMIN');
    const updatedDispute = await adminMockService.getDisputeById(
      earbudsDispute!.id,
    );
    expect(updatedDispute.competingClaims).toHaveLength(3);

    // Rejected prior claim should NOT trigger an auto-dispute on a new claim
    setMockCurrentUser('usr_staff_1');
    await claimMockService.reviewClaim('clm_204', {
      action: 'REJECT',
      note: 'Incorrect brand description.',
    });

    setMockCurrentUser('usr_student_1');
    const umbrellaClaim = await claimMockService.createClaim('itm_105', {
      verificationAnswer: 'Wooden handle with dark blue canopy.',
      identifyingDetails: 'Brand tag says Atlas inside.',
    });
    expect(umbrellaClaim.status).toBe('SUBMITTED');
    expect((await itemMockService.getItemById('itm_105')).status).toBe(
      'CLAIM_IN_PROGRESS',
    );
  });
});
