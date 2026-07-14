import memoryOne from './assets/memories/1000091577.jpg';
import memoryTwo from './assets/memories/1000091574.jpg';
import memoryThree from './assets/memories/1000091572.jpg';
import memoryFour from './assets/memories/1000091579.jpg';
import memoryFive from './assets/memories/1000091575.jpg';

const finalSurpriseImages = import.meta.glob('./assets/memories/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

export const finalSurprisePhotos = Object.entries(finalSurpriseImages)
  .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath))
  .map(([path, image]) => ({
    image,
    caption: path.split('/').pop(),
  }));

export const galleryPhotos = [
  {
    image: memoryOne,
    caption: 'our little adventure',
    rotation: '-4deg',
  },
  {
    image: memoryTwo,
    caption: 'a night to remember',
    rotation: '3deg',
  },
  {
    image: memoryThree,
    caption: 'side by side',
    rotation: '-2deg',
  },
  {
    image: memoryFour,
    caption: 'the sweetest moments',
    rotation: '5deg',
  },
  {
    image: memoryFive,
    caption: 'an adventure with you',
    rotation: '-5deg',
  },
];

export const milestones = [
  { date: 'The first hello', title: 'A little spark', text: 'The beginning of a story I never wanted to put down.' },
  { date: 'Our first adventure', title: 'The good kind of lost', text: 'Every detour felt right, because it was with you.' },
  { date: 'All the small things', title: 'A thousand tiny reasons', text: 'The laughs, late nights, and ordinary moments that became everything.' },
  { date: '09 Nov 2024', title: 'Our 1st anniversary', text: 'One beautiful year of choosing each other and making memories together.' },
  { date: '09 Nov 2025', title: 'Our 2nd anniversary', text: 'Two years of love, laughter, and every little moment that feels like home.' },
  { date: '15 July', title: 'Chapter twenty-one', text: 'A brand-new year for the woman who makes every year brighter.' },
  { date: '09 Nov 2026', title: 'Our 3rd anniversary', text: 'An incoming third year of loving you, with so much more still ahead of us.' },
  { date: 'Always ahead', title: 'Still choosing you', text: 'For every beautiful place we have not seen yet.' },
];

export const loveReasons = [
  { front: '01', title: 'Your laugh', back: 'It is the sound I want echoing through every room we ever call home.' },
  { front: '02', title: 'Your heart', back: 'You care so deeply, and make people feel beautifully seen.' },
  { front: '03', title: 'Your light', back: 'You make the everyday feel warm, hopeful, and a little more golden.' },
  { front: '04', title: 'Your courage', back: 'You meet the world with a strength that makes me endlessly proud.' },
  { front: '05', title: 'Your little ways', back: 'All the tiny things only I notice, and never want to forget.' },
  { front: '06', title: 'Being us', back: 'Because loving you feels like finding my favorite place in the world.' },
];

export const birthdayWishes = [
  'May 21 bring you soft mornings, loud laughter, and every kind of lovely surprise.',
  'May you always see yourself through the eyes of the people who adore you.',
  'May every dream you whisper to the stars find its way back to you.',
  'May this next chapter be as radiant, brave, and unforgettable as you are.',
  'May love keep finding you in all the little corners of ordinary days.',
  'May your heart stay wildly hopeful and your world feel wonderfully yours.',
];

export const demoMessages = [
  {
    id: 'demo-1',
    name: 'A friend who adores you',
    message: 'Wishing the brightest birthday to someone who makes every room kinder. Keep shining!',
    date: '15 Jul',
  },
  {
    id: 'demo-2',
    name: 'Your biggest cheerleader',
    message: 'Twenty-one looks so beautiful on you. May this year bring every good thing your heart has been hoping for.',
    date: '15 Jul',
  },
];
