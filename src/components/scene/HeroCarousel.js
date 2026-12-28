import { useCallback, useEffect, useState } from 'react';
import { IconButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';

const slides = [
  { label: 'Cattle in pasture', image: '/images/marketplace-hero.webp', alt: 'A Hereford cow and calf in a golden pasture' },
  { label: 'At the farm', image: '/images/animal-hero.png', alt: 'A brown cow in an open field' },
  { label: 'Farm produce', image: '/images/farmer-hero.png', alt: 'A farmer working among crops' },
];
const interval = 6000;

export default function HeroCarousel() {
  const [slide, setSlide] = useState({ current: 0, previous: null, direction: 1 });
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hovered, setHovered] = useState(false);
  const playing = !paused && !hovered;

  const move = useCallback((direction) => {
    setSlide(({ current }) => ({
      current: (current + direction + slides.length) % slides.length,
      previous: current,
      direction,
    }));
  }, []);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionPreference = ({ matches }) => {
      if (matches) setPaused(true);
    };
    motion.addEventListener('change', handleMotionPreference);
    return () => motion.removeEventListener('change', handleMotionPreference);
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setTimeout(() => move(1), interval);
    return () => window.clearTimeout(timer);
  }, [move, playing, slide]);

  return (
    <div className="fm-hero-carousel" role="region" aria-roledescription="carousel" aria-label="FarmMart hero gallery">
      <div className="fm-carousel-viewport" data-direction={slide.direction === 1 ? 'next' : 'previous'}
        onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
        onPointerLeave={(event) => { if (event.pointerType === 'mouse') setHovered(false); }}>
        {slides.map(({ label, image, alt }, index) => {
          const active = index === slide.current;
          const state = active ? (slide.previous === null ? 'initial' : 'current') :
            index === slide.previous ? 'outgoing' : 'hidden';

          return (
            <div key={label} className="fm-carousel-slide" data-state={state} inert={!active}
              role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${slides.length}: ${label}`}>
              <img className="fm-carousel-photo" src={image} alt={alt} draggable={false}
                fetchPriority={index === 0 ? 'high' : 'auto'} />
            </div>
          );
        })}
      </div>
      <div className="fm-wrap fm-carousel-toolbar">
        <span aria-live={paused ? 'polite' : 'off'}>{slides[slide.current].label} · {slide.current + 1} / {slides.length}</span>
        <div className="fm-carousel-controls" role="group" aria-label="Slideshow controls">
          <IconButton aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setPaused((value) => !value)}>
            {paused ? <PlayArrowIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
          </IconButton>
          <IconButton aria-label="Previous slide" onClick={() => move(-1)}><ChevronLeftIcon /></IconButton>
          <IconButton aria-label="Next slide" onClick={() => move(1)}><ChevronRightIcon /></IconButton>
        </div>
      </div>
    </div>
  );
}
