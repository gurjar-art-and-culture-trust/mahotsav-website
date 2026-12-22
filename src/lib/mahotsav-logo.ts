import raw from '../assets/brand/gurjar-mahotsav-logo.svg?raw';

/**
 * The Gurjar Mahotsav logo as inline SVG markup, for use inside a link that names it.
 * Inline (not <img>) so CSS can write its words in and open its leaves. The title is dropped and
 * the SVG hidden from screen readers, so the header and footer copies never share an id.
 */
export const mahotsavLogoSvg = raw
  .replace(/ role="img" aria-labelledby="gm-logo-title"/, ' aria-hidden="true" focusable="false"')
  .replace(/<title[^>]*>.*?<\/title>\s*/s, '');
