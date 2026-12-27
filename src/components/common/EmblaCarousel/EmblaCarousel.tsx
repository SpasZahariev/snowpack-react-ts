import { useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { Slide } from '../../../content/projects';

interface Props {
  slides: Slide[];
  /** Accessible name of the gallery */
  label: string;
  sizes: string;
}

const buttonClasses =
  'flex h-10 w-10 items-center justify-center rounded-lg border border-surface1 text-text hover:border-pink hover:text-pink transition-colors duration-200 cursor-pointer';

function EmblaCarousel({ slides, label, sizes }: Props) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label}>
      <div
        className="overflow-hidden rounded-lg border border-surface0"
        ref={emblaRef}
      >
        <div className="flex touch-pan-y">
          {slides.map(({ image, caption, alt = caption }, index) => (
            <a
              key={image}
              href={`images/projects/${image}-1600.webp`}
              target="_blank"
              rel="noopener noreferrer"
              inert={index !== selected}
              className="group relative block aspect-video min-w-0 flex-[0_0_100%] bg-crust focus-visible:-outline-offset-2"
            >
              <img
                src={`images/projects/${image}-800.webp`}
                srcSet={`images/projects/${image}-480.webp 480w, images/projects/${image}-800.webp 800w, images/projects/${image}-1600.webp 1600w`}
                sizes={sizes}
                alt={`${alt} (open full size)`}
                width={1600}
                height={900}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain"
              />
              <span
                className="absolute right-2 bottom-2 flex items-center gap-1.5 rounded bg-crust/85 px-2 py-1 text-[0.8rem] text-text group-hover:text-pink"
                aria-hidden
              >
                <Maximize2 size={12} />
                Full size
              </span>
            </a>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <p
          className="m-0 min-w-0 flex-1 text-sm text-subtext0"
          aria-live="polite"
        >
          <span className="mr-2 font-mono text-mauve">
            {selected + 1}/{slides.length}
          </span>
          {slides[selected].caption}
        </p>
        <button
          type="button"
          className={buttonClasses}
          onClick={() => emblaApi?.scrollPrev()}
          aria-label="Previous screenshot"
        >
          <ChevronLeft size={18} aria-hidden />
        </button>
        <button
          type="button"
          className={buttonClasses}
          onClick={() => emblaApi?.scrollNext()}
          aria-label="Next screenshot"
        >
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>
    </div>
  );
}

export default EmblaCarousel;
