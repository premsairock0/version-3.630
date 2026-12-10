import React from 'react';

/* Small inline SVG icon set (stroke = currentColor, so icons follow each button's text colour). */
const base = {
  viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.1,
  strokeLinecap: 'round', strokeLinejoin: 'round', className: 'ico', 'aria-hidden': true, focusable: 'false'
};
const make = children => props => <svg {...base} {...props}>{children}</svg>;

export const IconClose = make(<path d="M6 6l12 12M18 6L6 18" />);
export const IconBack = make(<path d="M19 12H5M11 6l-6 6 6 6" />);
export const IconCheck = make(<path d="M5 12.5l4.5 4.5L19 7.5" />);
export const IconLock = make(<><rect x="5" y="11" width="14" height="9" rx="2.2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>);
export const IconDots = make(<><circle cx="5" cy="12" r="1.2" fill="currentColor" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /><circle cx="19" cy="12" r="1.2" fill="currentColor" /></>);
export const IconMove = make(<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4" />);
export const IconGavel = make(<><path d="M14.5 3.5l6 6M12 6l6 6M13.2 4.8l-6.4 6.4 6 6 6.4-6.4" /><path d="M9.8 14.2L3.5 20.5" /><path d="M13 21h8" /></>);