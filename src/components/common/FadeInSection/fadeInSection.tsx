import { useEffect, useRef, ReactNode } from 'react';

/** Content is visible by default, so it still shows without JavaScript; only sections below the fold animate. */
function FadeInSection({ children }: { children: ReactNode }) {
  const domRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = domRef.current;
    if (!element) return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    element.classList.add('reveal-pending');
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.classList.remove('reveal-pending');
        observer.disconnect();
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.classList.remove('reveal-pending');
    };
  }, []);

  return (
    <div ref={domRef} className="reveal">
      {children}
    </div>
  );
}

export default FadeInSection;
