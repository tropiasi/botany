import type { AppState } from '../types';
import { addDays, today } from '../lib/dates';

/** A lived-in sample garden so the app feels alive on first launch. Dates are relative to today. */
export function demoState(): Omit<AppState, 'settings' | 'version'> {
  const t = today();
  const d = (n: number) => addDays(t, n);
  return {
    favorites: ['mangosteen', 'jabuticaba', 'dragon-fruit', 'finger-lime'],
    plants: [
      {
        id: 'p-dragon', speciesId: 'dragon-fruit', nickname: 'Luna', location: 'Sunny terrace',
        plantedAt: d(-640), stage: 5, stageDates: { 0: d(-640), 2: d(-600), 3: d(-520), 4: d(-60), 5: d(-25) },
        waterEvery: 7, fertilizeEvery: 30, lastWatered: d(-6), lastFertilized: d(-31), health: 'Thriving',
        notes: 'Hand-pollinated three flowers last month. Trained over a ring on a cedar post.', createdAt: d(-640),
      },
      {
        id: 'p-jabu', speciesId: 'jabuticaba', nickname: 'Old Trunk', location: 'Greenhouse',
        plantedAt: d(-1900), stage: 4, stageDates: { 0: d(-1900), 3: d(-1500), 4: d(-10) },
        waterEvery: 2, fertilizeEvery: 30, lastWatered: d(-2), lastFertilized: d(-12), health: 'Thriving',
        notes: 'Trunk covered in white flower buds!', createdAt: d(-1900),
      },
      {
        id: 'p-lychee', speciesId: 'lychee', nickname: 'Mauritius', location: 'Greenhouse',
        plantedAt: d(-900), stage: 3, stageDates: { 0: d(-900), 3: d(-800) },
        waterEvery: 4, fertilizeEvery: 60, lastWatered: d(-5), lastFertilized: d(-40), health: 'Good',
        notes: 'Air-layered plant. Planning a dry rest in autumn.', createdAt: d(-900),
      },
      {
        id: 'p-passion', speciesId: 'passion-fruit', nickname: 'Frederick', location: 'Sunny terrace',
        plantedAt: d(-420), stage: 6, stageDates: { 0: d(-420), 1: d(-400), 2: d(-380), 3: d(-300), 4: d(-120), 5: d(-80), 6: d(-20) },
        waterEvery: 3, fertilizeEvery: 21, lastWatered: d(-1), lastFertilized: d(-22), health: 'Thriving',
        notes: 'Prolific! Covering the whole fence now.', createdAt: d(-420),
      },
      {
        id: 'p-mango', speciesId: 'mangosteen', nickname: 'The Queen', location: 'Living room',
        plantedAt: d(-380), stage: 2, stageDates: { 0: d(-380), 1: d(-340), 2: d(-300) },
        waterEvery: 3, fertilizeEvery: 60, lastWatered: d(-3), lastFertilized: d(-20), health: 'Needs attention',
        notes: 'Slight leaf browning; added a humidifier.', createdAt: d(-380),
      },
      {
        id: 'p-miracle', speciesId: 'miracle-fruit', nickname: 'Sweet Trick', location: 'Living room',
        plantedAt: d(-1300), stage: 5, stageDates: { 0: d(-1300), 3: d(-900), 4: d(-90), 5: d(-40) },
        waterEvery: 3, fertilizeEvery: 30, lastWatered: d(-1), lastFertilized: d(-15), health: 'Good',
        notes: 'Rainwater only.', createdAt: d(-1300),
      },
      {
        id: 'p-papaya', speciesId: 'papaya', nickname: 'Solo', location: 'Back garden',
        plantedAt: d(-45), stage: 2, stageDates: { 0: d(-45), 1: d(-30), 2: d(-14) },
        waterEvery: 3, fertilizeEvery: 14, lastWatered: d(-4), lastFertilized: d(-14), health: 'Good',
        notes: 'Three seedlings in one pot; will thin out.', createdAt: d(-45),
      },
    ],
    logs: [
      { id: 'l1', plantId: 'p-dragon', type: 'pollinate', date: d(-26), note: 'Night pollination at 10 pm, 3 flowers.' },
      { id: 'l2', plantId: 'p-dragon', type: 'water', date: d(-6) },
      { id: 'l3', plantId: 'p-jabu', type: 'fertilize', date: d(-12), note: 'Acid feed + chelated iron.' },
      { id: 'l4', plantId: 'p-passion', type: 'prune', date: d(-60), note: 'Cut back laterals after the first flush.' },
      { id: 'l5', plantId: 'p-mango', type: 'treat', date: d(-9), note: 'Wiped leaves, raised humidity to 75%.' },
      { id: 'l6', plantId: 'p-papaya', type: 'repot', date: d(-14), note: 'Moved into a 30 L fabric pot.' },
    ],
    tasks: [
      { id: 't1', title: 'Hand-pollinate dragon fruit flowers', date: d(1), type: 'pollinate', plantId: 'p-dragon', done: false },
      { id: 't2', title: 'Thin papaya seedlings to the strongest one', date: d(3), type: 'other', plantId: 'p-papaya', done: false },
      { id: 't3', title: 'Check mangosteen for scale insects', date: d(0), type: 'treat', plantId: 'p-mango', done: false },
      { id: 't4', title: 'Order a soil-moisture meter', date: d(6), type: 'other', done: false },
      { id: 't5', title: 'Prune passion vine laterals', date: d(-2), type: 'prune', plantId: 'p-passion', done: true, doneAt: d(-2) },
    ],
    harvests: [
      { id: 'h1', plantId: 'p-passion', speciesId: 'passion-fruit', date: d(-18), quantity: 14, unit: 'fruits', rating: 5, notes: 'Wrinkly and incredibly sweet.' },
      { id: 'h2', plantId: 'p-passion', speciesId: 'passion-fruit', date: d(-9), quantity: 21, unit: 'fruits', rating: 4 },
      { id: 'h3', plantId: 'p-miracle', speciesId: 'miracle-fruit', date: d(-30), quantity: 60, unit: 'g', rating: 5, notes: 'Tasting party with lemons.' },
      { id: 'h4', plantId: 'p-dragon', speciesId: 'dragon-fruit', date: d(-95), quantity: 1.8, unit: 'kg', rating: 4, notes: 'Four fruits from the first flush.' },
      { id: 'h5', plantId: 'p-passion', speciesId: 'passion-fruit', date: d(-62), quantity: 0.9, unit: 'kg', rating: 4 },
      { id: 'h6', plantId: 'p-jabu', speciesId: 'jabuticaba', date: d(-150), quantity: 1.2, unit: 'kg', rating: 5, notes: 'Made jabuticaba jam.' },
    ],
    journal: [
      {
        id: 'j1', date: d(-1), title: 'Jabuticaba is blooming', mood: 'Joyful', weather: 'Humid',
        body: 'Woke up to the whole trunk dusted with tiny white flowers, and the greenhouse smells faintly of honey. After a deep watering last week this is exactly what I hoped for.',
        tags: ['flowering', 'greenhouse'], plantId: 'p-jabu',
      },
      {
        id: 'j2', date: d(-9), title: 'Mangosteen rescue plan', mood: 'Worried', weather: 'Cold',
        body: 'Some brown leaf edges on The Queen. Likely dry air from the heating. Moved the humidifier closer and switched to rainwater. Will check again in a week.',
        tags: ['care', 'humidity'], plantId: 'p-mango',
      },
      {
        id: 'j3', date: d(-26), title: 'Midnight pollination', mood: 'Curious', weather: 'Sunny',
        body: 'Three dragon fruit flowers opened at once. Spent an hour with a paintbrush and a headlamp. The flowers are as big as dinner plates and smell like vanilla.',
        tags: ['pollination'], plantId: 'p-dragon',
      },
    ],
  };
}
