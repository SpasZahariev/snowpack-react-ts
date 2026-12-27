import { Heart } from 'lucide-react';

interface Props {
  /** Relative path to the site root; empty on the home page */
  root?: string;
}

function Footer({ root = '' }: Props) {
  return (
    <footer className="group px-5 pb-10 text-center text-sm text-subtext0">
      Built with{' '}
      <Heart
        size={14}
        className="mx-1 inline-block -translate-y-[2px] text-pink transition-all duration-300 group-hover:fill-mauve group-hover:text-mauve"
        role="img"
        aria-label="love"
      />{' '}
      by Spas Zahariev
      {' · '}
      <a
        href={`${root}2021/index.html`}
        className="underline underline-offset-4 hover:text-mauve"
      >
        Go back to the 2021 version
      </a>
    </footer>
  );
}

export default Footer;
