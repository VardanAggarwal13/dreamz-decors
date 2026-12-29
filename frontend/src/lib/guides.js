/*
 * Buying guides. Read by the pages AND by scripts/prerender.mjs: no imports.
 * Sizes and framing must match backend/src/config/priceList.js.
 */
const FRAMED = ['18×24', '20×30', '24×36', '30×40', '30×48', '36×48', '48×60', '60×36'];
const UNFRAMED_ONLY = ['72×36', '72×48', '84×48', '96×48', '96×60', '108×60'];

const toCm = (size) => size.split('×').map((n) => Math.round(Number(n) * 2.54)).join(' × ');

export const SIZE_GUIDE = {
  title: 'Canvas Painting Size Guide (Inches & cm) | DreamzDecors',
  heading: 'Canvas Painting Size Guide',
  description:
    'All DreamzDecors canvas sizes in inches and cm, which sizes can be framed, and how to choose the right size for your wall.',
  intro:
    'Measure the wall before you choose. These are the sizes our single artworks come in, and the frame options for each.',
  sizes: [
    ...FRAMED.map((size) => ({ size, cm: toCm(size), frames: 'Without Frame, Black, Antique, Stretched' })),
    ...UNFRAMED_ONLY.map((size) => ({ size, cm: toCm(size), frames: 'Without Frame only' })),
  ],
  tips: [
    {
      title: 'Above a sofa or bed',
      text: 'A common design rule is to make the artwork about two thirds as wide as the furniture below it. For a sofa 72 inches wide, look for art close to 48 inches wide.',
    },
    {
      title: 'Hanging height',
      text: 'On an open wall, hang the centre of the painting at about eye level, roughly 57 to 60 inches from the floor. Above furniture, leave a gap of 6 to 10 inches.',
    },
    {
      title: 'Check before ordering',
      text: 'Mark the outline on the wall with tape. It shows the real size better than any photo. A frame adds to the outer size, so leave some room around the mark.',
    },
  ],
};
