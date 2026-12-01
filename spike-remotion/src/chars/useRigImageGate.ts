import {useLayoutEffect, type RefObject} from 'react';
import {useDelayRender} from 'remotion';

const decoded = new Map<string, Promise<HTMLImageElement>>();

const decodeSprite = (src: string) => {
  const cached = decoded.get(src);
  if (cached) return cached;
  const image = new Image();
  image.src = src;
  const ready = image.decode().then(() => image);
  decoded.set(src, ready);
  return ready;
};

// Native SVG <image> has no Remotion loading gate.
export const useRigImageGate = (root: RefObject<Element>, shot: unknown) => {
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  useLayoutEffect(() => {
    const sources = new Set(Array.from(root.current?.querySelectorAll('image') ?? [], image => image.href.baseVal));
    if (sources.size === 0) return;
    const handle = delayRender('Decode sprite rig PNGs');
    let active = true;
    Promise.all(Array.from(sources, decodeSprite)).then(() => {
      if (!active) return;
      active = false;
      continueRender(handle);
    }, error => {
      if (!active) return;
      active = false;
      cancelRender(error);
    });
    return () => {
      if (!active) return;
      active = false;
      continueRender(handle);
    };
  }, [root, shot, delayRender, continueRender, cancelRender]);
};
