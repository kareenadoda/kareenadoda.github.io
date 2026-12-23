/**
 * Personal Life photo wall, row by row.
 *
 * Add images to /public/images/personal/ and list them below with their real
 * width and height, so they show at their own shape. The first row sets the photo size; a shorter
 * last row keeps that size and leaves the rest of the row empty.
 */
export type LifePhoto = { image: string; alt: string; size: [number, number] };

export const personalLifeRows: LifePhoto[][] = [
  [
    { image: "/images/personal/personal-4.png", alt: "Me holding an iguana in a tiny sombrero", size: [768, 1024] },
    { image: "/images/personal/personal-9.jpg", alt: "Me by the water at golden hour", size: [1050, 1400] },
    { image: "/images/personal/personal-11.jpg", alt: "Me hanging off the Senior St sign", size: [787, 1400] },
    { image: "/images/personal/personal-7.png", alt: "A coffee on a wooden table", size: [576, 1024] },
    { image: "/images/personal/personal-13.jpg", alt: "Sunrise through an airport terminal", size: [787, 1400] },
    { image: "/images/personal/personal-3.png", alt: "A roller coaster seen through arched windows", size: [576, 1024] },
  ],
  [
    { image: "/images/personal/personal-10.jpg", alt: "City skyline under a pink sunset", size: [1400, 787] },
    { image: "/images/personal/personal-5.png", alt: "A red and pink heart-checked tin", size: [768, 1024] },
    { image: "/images/personal/personal-6.png", alt: "My reflection in an office window", size: [576, 1024] },
    { image: "/images/personal/personal-14.jpg", alt: "Corn toast with friends, seen from above", size: [787, 1400] },
    { image: "/images/personal/personal-2.png", alt: "Evening sky from the car", size: [576, 1024] },
  ],
  [
    { image: "/images/personal/personal-8.jpg", alt: "Hanging glass bubbles lit up in the dark", size: [1400, 432] },
    { image: "/images/personal/personal-12.jpg", alt: "Halloween skeletons with a sign: disco isn't dead", size: [1050, 1400] },
  ],
];
