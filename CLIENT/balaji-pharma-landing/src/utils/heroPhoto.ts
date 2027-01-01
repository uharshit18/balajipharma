// The faint photo behind a page's title: a small file for phones, a large one for wide screens.
const heroPhoto = (id: string) => {
    const url = `https://images.unsplash.com/${id}?auto=format&fit=crop&q=30&fm=webp`;
    return {
        src: `${url}&w=1200`,
        srcSet: `${url}&w=400 400w, ${url}&w=800 800w, ${url}&w=1200 1200w`,
        sizes: '(max-width: 1024px) 100vw, 1200px',
    };
};

export const WAREHOUSE_PHOTO = heroPhoto('photo-1586528116311-ad8dd3c8310d');
export const PHARMACY_PHOTO = heroPhoto('photo-1631549916768-4119b2e5f926');
