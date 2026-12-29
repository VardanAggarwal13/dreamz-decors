/** Pictures every product page shows after the product's own photos. */
const BASE = 'https://res.cloudinary.com/dif6u5314/image/upload';

const SHARED = [
  {
    url: `${BASE}/v1798513238/dreamzdecors/shared/frame-options.webp`,
    alt: 'Canvas and frame options: rolled canvas, stretched canvas, black frame, white frame and antique engraved frame',
  },
  {
    url: `${BASE}/v1798513239/dreamzdecors/shared/secure-packaging.webp`,
    alt: 'Secure packaging: bubble wrapped frame and cardboard boxes for shipment',
  },
];

// Earlier copies of the same two pictures, saved on four products.
const OLD_COPIES = new Set(
  [
    'yjhciefit6cwgbcat7fw', 'y4pyqv4lbcz9qcmqj6kp', 'q3gsarif15btzjjv6pz1', 'gdhczhfg3yyj0dyokchh',
    'tmy4af2lrw5txbvnf3jo', 'etchdpckiypnmpxdwak4', 'xyrhprm3aopavbefmpum', 'gtwqrpo31dvkwosu0zfr',
  ].map((id) => `dreamzdecors/${id}`)
);

export const withSharedImages = (images) => [...images.filter((i) => !OLD_COPIES.has(i.publicId)), ...SHARED];
