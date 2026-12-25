import React from 'react';
import { m } from 'framer-motion';

interface PageTransitionProps {
    children: React.ReactNode;
}

const pageVariants = {
    initial: {
        opacity: 0,
    },
    in: {
        opacity: 1,
    },
};

const pageTransition = {
    type: 'tween',
    ease: 'easeInOut',
    duration: 0.15, // short, and no fade-out: the next page must not wait for an animation
};

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => {
    return (
        <m.div
            initial="initial"
            animate="in"
            variants={pageVariants}
            transition={pageTransition as any}
            className="w-full"
        >
            {children}
        </m.div>
    );
};

export default PageTransition;
