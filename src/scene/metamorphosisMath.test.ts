import test from 'node:test';
import assert from 'node:assert/strict';
import {
  METAMORPHOSIS_STAGES,
  clamp01,
  computeMetamorphosisState,
  dampScalar,
  easeInOutCubic,
  getStageAtProgress,
  smoothstep,
  validateContactForm,
} from './metamorphosisMath';

test('clamp01 handles bounds and non-finite inputs', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
  assert.equal(clamp01(Number.POSITIVE_INFINITY), 0);
});

test('getStageAtProgress maps caterpillar-first lifecycle thresholds accurately', () => {
  assert.equal(getStageAtProgress(0).id, 'caterpillar');
  assert.equal(getStageAtProgress(0.12).id, 'caterpillar');
  assert.equal(getStageAtProgress(0.16).id, 'chrysalis');
  assert.equal(getStageAtProgress(0.40).id, 'emerging');
  assert.equal(getStageAtProgress(0.64).id, 'butterfly');
  assert.equal(getStageAtProgress(0.87).id, 'flight');
  assert.equal(getStageAtProgress(1).id, 'flight');
  assert.equal(METAMORPHOSIS_STAGES.length, 5);
});

test('metamorphosis progression transforms caterpillar -> chrysalis -> emerging -> butterfly -> flight', () => {
  const cat = computeMetamorphosisState(0);
  const weaving = computeMetamorphosisState(0.15);
  const chrysalis = computeMetamorphosisState(0.25);
  const emerging = computeMetamorphosisState(0.50);
  const butterfly = computeMetamorphosisState(0.75);
  const flight = computeMetamorphosisState(1.0);

  // Stage 1: Caterpillar visible, silk & chrysalis & butterfly hidden
  assert.equal(cat.caterpillarReveal, 1);
  assert.equal(cat.silkForm, 0);
  assert.equal(cat.shellForm, 0);
  assert.equal(cat.butterflyReveal, 0);

  // Silk weaves gracefully ahead of shell materialization
  assert.ok(weaving.silkForm > weaving.shellForm);

  // Stage 2: Caterpillar dissolves as chrysalis fully forms
  assert.equal(chrysalis.caterpillarReveal, 0);
  assert.equal(chrysalis.shellForm, 1);
  assert.equal(chrysalis.shellSplit, 0);

  // Stage 3: Chrysalis splits open and adult butterfly emerges
  assert.ok(emerging.shellSplit > chrysalis.shellSplit);
  assert.ok(emerging.butterflyReveal > 0.8);
  assert.ok(emerging.wingUnfold > 0);

  // Stage 4 & 5: Full-grown butterfly with full wingspan soaring upward
  assert.equal(butterfly.shellFade, 1);
  assert.equal(butterfly.wingUnfold, 1);
  assert.equal(butterfly.wingScale, 1);
  assert.ok(flight.flightProgress > butterfly.flightProgress);
  assert.ok(flight.butterflyOffset.y > cat.butterflyOffset.y);
});

test('computeMetamorphosisState stays continuous, right-side unobstructed, and NaN-free across samples', () => {
  let prev = computeMetamorphosisState(0);
  for (let i = 0; i <= 100; i++) {
    const p = i / 100;
    const state = computeMetamorphosisState(p);
    assert.ok(Number.isFinite(state.caterpillarReveal));
    assert.ok(Number.isFinite(state.silkForm));
    assert.ok(Number.isFinite(state.shellForm));
    assert.ok(Number.isFinite(state.shellSplit));
    assert.ok(Number.isFinite(state.shellFade));
    assert.ok(Number.isFinite(state.wingUnfold));
    assert.ok(Number.isFinite(state.cameraPosition.x));
    assert.ok(Number.isFinite(state.cameraPosition.y));
    assert.ok(Number.isFinite(state.cameraPosition.z));
    assert.ok(Number.isFinite(state.butterflyOffset.x));
    assert.ok(Number.isFinite(state.butterflyOffset.y));
    assert.ok(Number.isFinite(state.butterflyOffset.z));
    // Creature stays cleanly in the open right-side sky so text never hides it
    assert.ok(state.butterflyOffset.x >= 1.3);
    // Smooth continuity: no sudden jumps between adjacent samples
    assert.ok(Math.abs(state.butterflyOffset.x - prev.butterflyOffset.x) < 0.08);
    assert.ok(Math.abs(state.butterflyOffset.y - prev.butterflyOffset.y) < 0.12);
    prev = state;
  }
});

test('easing and damping helpers converge smoothly', () => {
  assert.equal(smoothstep(0.2, 0.8, 0.1), 0);
  assert.equal(smoothstep(0.2, 0.8, 0.9), 1);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);

  const step1 = dampScalar(0, 10, 6, 0.016);
  const step2 = dampScalar(step1, 10, 6, 0.016);
  assert.ok(step1 > 0 && step1 < 10);
  assert.ok(step2 > step1 && step2 < 10);
});

test('validateContactForm rejects invalid inputs and accepts valid submissions', () => {
  const emptyErrors = validateContactForm({ name: '', email: '', message: '' });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.message);

  const validErrors = validateContactForm({
    name: 'Asha Rao',
    email: 'asha@example.com',
    message: 'Hello! Reaching out about a creative engineering role.',
  });
  assert.deepEqual(validErrors, {});
});
