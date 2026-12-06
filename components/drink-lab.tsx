"use client";

import "@fontsource/dela-gothic-one/latin-400.css";
import "@fontsource-variable/archivo";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Menu, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import {
  holdDuration, indexForStep, labDrinks, labImageSize, nearestStep, orbitPoses,
  reducedHoldDuration, turnAngles, turnDuration, turnEasing, turnStep,
} from "@/lib/drink-lab";
import { publicAsset } from "@/lib/public-asset";
import { CartLink } from "./cart-link";
import styles from "./drink-lab.module.css";

type Spin = { animations: Animation[]; angles: number[]; target: number };
type Drag = {
  id: number;
  startX: number;
  startY: number;
  anglePerPixel: number;
  startAngle: number | null;
  lastX: number;
  lastTime: number;
  velocity: number;
};

const initialPoses = orbitPoses(0);
const textureTransform = (angle: number) => `rotate(${-angle}deg)`;
const countLabel = (index: number) => String(index).padStart(2, "0");

export function DrinkLab() {
  const [active, setActive] = useState(0);
  const [caption, setCaption] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const carousel = useRef<HTMLElement>(null);
  const captionIndex = useRef(0);
  const copy = useRef<HTMLDivElement>(null);
  const captionMotion = useRef<Animation | null>(null);
  const captionTimer = useRef<number | null>(null);
  const texture = useRef<HTMLDivElement>(null);
  const vessels = useRef<(HTMLButtonElement | null)[]>([]);
  const angle = useRef(0);
  const targetStep = useRef(0);
  const spin = useRef<Spin | null>(null);
  const drag = useRef<Drag | null>(null);
  const dragFrame = useRef<number | null>(null);
  const pendingAngle = useRef(0);
  const wasDragged = useRef(false);
  const reducedMotion = useRef(false);

  function draw(position: number) {
    angle.current = position;
    if (texture.current) texture.current.style.transform = textureTransform(position);
    orbitPoses(position).forEach(({ transform, zIndex }, index) => {
      const vessel = vessels.current[index];
      if (!vessel) return;
      vessel.style.transform = transform;
      vessel.style.zIndex = String(zIndex);
    });
  }

  function cancelSpin() {
    spin.current?.animations.forEach((animation) => animation.cancel());
    spin.current = null;
  }

  function visibleAngle() {
    const current = spin.current;
    if (!current) return angle.current;
    if (current.animations[0].playState === "finished") return current.target;

    const progress = current.animations[0].effect?.getComputedTiming().progress ?? 0;
    const frame = progress * (current.angles.length - 1);
    const index = Math.floor(frame);
    const start = current.angles[index];
    const end = current.angles[Math.min(index + 1, current.angles.length - 1)];
    return start + (end - start) * (frame - index);
  }

  function setVisibleCaption(index: number) {
    captionIndex.current = index;
    setCaption(index);
  }

  function cancelCaptionMotion() {
    if (captionTimer.current !== null) window.clearTimeout(captionTimer.current);
    captionTimer.current = null;
    captionMotion.current?.cancel();
    captionMotion.current = null;
  }

  function changeCaption(index: number, animate: boolean) {
    const element = copy.current;
    if (!element || !animate) {
      cancelCaptionMotion();
      setVisibleCaption(index);
      return;
    }

    const current = getComputedStyle(element);
    const start = { opacity: Number(current.opacity), transform: current.transform };
    const finish = { opacity: 1, transform: "translateY(0)" };
    cancelCaptionMotion();

    const needsSwap = captionIndex.current !== index;
    const animation = element.animate(needsSwap ? [
      start,
      { opacity: 0, transform: "translateY(-8px)", offset: 0.49 },
      { opacity: 0, transform: "translateY(8px)", offset: 0.51 },
      finish,
    ] : [start, finish], {
      duration: needsSwap ? turnDuration : turnDuration / 2,
      easing: "linear",
    });
    captionMotion.current = animation;
    if (needsSwap) {
      captionTimer.current = window.setTimeout(() => {
        captionTimer.current = null;
        setVisibleCaption(index);
      }, turnDuration / 2);
    }
    animation.onfinish = () => {
      if (captionMotion.current === animation) captionMotion.current = null;
    };
  }

  useEffect(() => {
    let mounted = true;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updatePreference() {
      reducedMotion.current = preference.matches;
      setReduced(preference.matches);
      if (preference.matches && spin.current) {
        const destination = spin.current.target;
        cancelSpin();
        draw(destination);
        changeCaption(indexForStep(targetStep.current), false);
      }
    }

    const images = vessels.current.flatMap((vessel) => {
      const photo = vessel?.querySelector("img");
      return photo ? [photo.decode()] : [];
    });
    void Promise.allSettled([...images, document.fonts.ready]).then(() => {
      if (mounted) setReady(true);
    });

    updatePreference();
    preference.addEventListener("change", updatePreference);

    return () => {
      mounted = false;
      preference.removeEventListener("change", updatePreference);
      cancelSpin();
      cancelCaptionMotion();
      if (dragFrame.current !== null) cancelAnimationFrame(dragFrame.current);
    };
  }, []);

  useEffect(() => {
    if (!playing || !ready) return;
    let timer: number | undefined;
    let inView = false;
    const hold = reduced ? reducedHoldDuration : holdDuration;
    const cycle = reduced ? hold : hold + turnDuration;

    function advance() {
      if (document.hidden || !inView) return;
      turnTo(targetStep.current + 1);
      timer = window.setTimeout(advance, cycle);
    }

    function resetClock() {
      window.clearTimeout(timer);
      if (!document.hidden && inView) timer = window.setTimeout(advance, hold);
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.1;
      resetClock();
    }, { threshold: 0.1 });
    if (carousel.current) observer.observe(carousel.current);

    document.addEventListener("visibilitychange", resetClock);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", resetClock);
    };
  }, [playing, ready, reduced]);

  function turnTo(step: number, velocity?: number) {
    const from = visibleAngle();
    const to = -step * turnStep;
    const next = indexForStep(step);
    const canAnimate = !reducedMotion.current && Math.abs(to - from) >= 0.1 && Boolean(texture.current?.animate);
    targetStep.current = step;
    setActive(next);
    cancelSpin();
    draw(from);
    changeCaption(next, canAnimate);

    if (!canAnimate || !texture.current) {
      draw(to);
      return;
    }

    const angles = turnAngles(from, to, velocity);
    const poses = angles.map(orbitPoses);
    const timing = {
      duration: turnDuration,
      easing: velocity === undefined ? turnEasing : "linear",
      fill: "both",
    } as const;

    const driver = texture.current.animate(angles.map((position) => ({ transform: textureTransform(position) })), timing);
    const animations = [driver];
    vessels.current.forEach((element, index) => {
      if (element) animations.push(element.animate(poses.map((frame) => frame[index]), timing));
    });

    const current = { animations, angles, target: to };
    spin.current = current;
    driver.onfinish = () => {
      if (spin.current !== current) return;
      draw(to);
      cancelSpin();
    };
  }

  function choose(index: number) {
    setPlaying(false);
    if (indexForStep(targetStep.current) !== index) turnTo(nearestStep(index, visibleAngle()));
  }

  function move(direction: number) {
    setPlaying(false);
    turnTo(targetStep.current + direction);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowRight" ? 1 : -1);
    }
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    wasDragged.current = false;
    drag.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      anglePerPixel: turnStep / (event.currentTarget.clientWidth * 0.24),
      startAngle: null,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
    };
  }

  function updateDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const x = event.clientX - current.startX;
    const y = event.clientY - current.startY;

    if (current.startAngle === null) {
      if (Math.abs(y) > 8 && Math.abs(y) > Math.abs(x)) {
        drag.current = null;
        return;
      }
      if (Math.abs(x) < 8) return;
      current.startAngle = visibleAngle();
      setPlaying(false);
      cancelSpin();
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "true";
      wasDragged.current = true;
    }

    const elapsed = event.timeStamp - current.lastTime;
    if (elapsed > 0) {
      const speed = (event.clientX - current.lastX) / elapsed * current.anglePerPixel;
      current.velocity = current.velocity * 0.35 + speed * 0.65;
    }
    current.lastX = event.clientX;
    current.lastTime = event.timeStamp;
    pendingAngle.current = current.startAngle + x * current.anglePerPixel;
    if (dragFrame.current === null) {
      dragFrame.current = requestAnimationFrame(() => {
        dragFrame.current = null;
        draw(pendingAngle.current);
      });
    }
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>, commit: boolean) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    if (current.startAngle === null) return;

    delete event.currentTarget.dataset.dragging;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (dragFrame.current !== null) {
      cancelAnimationFrame(dragFrame.current);
      dragFrame.current = null;
    }
    const position = commit
      ? current.startAngle + (event.clientX - current.startX) * current.anglePerPixel
      : angle.current;
    draw(position);

    const speed = commit && !reducedMotion.current && event.timeStamp - current.lastTime < 80
      ? Math.max(-0.9, Math.min(0.9, current.velocity))
      : 0;
    const step = commit ? Math.round(-(position + speed * 95) / turnStep) : targetStep.current;
    turnTo(step, speed);
  }

  return (
    <section
      ref={carousel} className={styles.lab} aria-roledescription="карусель" aria-labelledby="drink-lab-title"
      style={{ "--lab-ink": labDrinks[active].ink } as CSSProperties}
      onKeyDown={onKeyDown}
    >
      <a className="skip-link" href="#signature">К содержанию сайта</a>
      <div className={styles.tints} aria-hidden="true">
        {labDrinks.map(({ image, tint }, index) => (
          <div key={image} className={styles.tint} style={{ backgroundColor: tint }} data-active={index === active} />
        ))}
      </div>
      <div className={styles.field} aria-hidden="true" />
      <nav className={styles.navigation} aria-label="Основная навигация">
        <Link className={styles.corner} href="/menu/" aria-label="Меню"><Menu size={23} strokeWidth={1.6} aria-hidden="true" /></Link>
        <CartLink className={styles.corner} />
      </nav>
      <div className={styles.layout}>
        <div
          className={styles.stage}
          onPointerDown={startDrag}
          onPointerMove={updateDrag}
          onPointerUp={(event) => stopDrag(event, true)}
          onPointerCancel={(event) => stopDrag(event, false)}
          onLostPointerCapture={(event) => stopDrag(event, false)}
          onPointerLeave={(event) => { if (drag.current?.startAngle === null) stopDrag(event, false); }}
          onClickCapture={(event) => {
            if (wasDragged.current && event.detail > 0) {
              event.preventDefault();
              event.stopPropagation();
              wasDragged.current = false;
            }
          }}
        >
          <div className={styles.platform} aria-hidden="true">
            <div className={styles.platformRim} />
            <div className={styles.platformFace}>
              <div ref={texture} className={styles.marble} style={{ backgroundImage: `url(${publicAsset("/images/drink-lab/marble.webp")})` }} />
            </div>
          </div>
          {labDrinks.map(({ image, name }, index) => (
            <button
              ref={(element) => { vessels.current[index] = element; }}
              className={styles.vessel}
              type="button"
              key={image}
              tabIndex={-1}
              aria-label={`Поставить на передний план: ${name}`}
              aria-pressed={index === active}
              style={initialPoses[index]}
              onClick={() => choose(index)}
            >
              <Image
                src={publicAsset(`/images/drink-lab/top-view/${image}`)}
                alt=""
                width={labImageSize}
                height={labImageSize}
                preload={index === 0}
                loading={index === 0 ? undefined : "eager"}
                draggable={false}
              />
            </button>
          ))}
        </div>

        <div className={styles.panel}>
          <h1 className={styles.title} id="drink-lab-title">Drink <span>Lab</span></h1>
          <div className={styles.selection}>
            <p className={styles.eyebrow}>Coffee &amp; Tea</p>
            <div className={styles.copy} ref={copy}>
              {labDrinks.map(({ name, description }, index) => (
                <div className={styles.details} key={name} data-active={index === caption} aria-hidden={index !== caption}>
                  <h2>{name}</h2>
                  <p>{description}</p>
                </div>
              ))}
            </div>

            <Link className={styles.menuLink} href="/menu/">Открыть меню <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <div className={styles.controls}>
              <button className={styles.control} type="button" aria-label="Предыдущий напиток" onClick={() => move(-1)}>
                <ArrowLeft size={19} strokeWidth={1.7} aria-hidden="true" />
              </button>
              <button
                className={styles.control} type="button"
                aria-label={playing ? "Приостановить карусель" : "Запустить карусель"}
                onClick={() => setPlaying(!playing)}
              >
                {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
              </button>
              <button className={styles.control} type="button" aria-label="Следующий напиток" onClick={() => move(1)}>
                <ArrowRight size={19} strokeWidth={1.7} aria-hidden="true" />
              </button>
              <p className={styles.counter} aria-hidden="true">{countLabel(caption + 1)} / {countLabel(labDrinks.length)}</p>
            </div>
          </div>
        </div>

        <div className={styles.cinnamon} style={{ backgroundImage: `url(${publicAsset("/images/drink-lab/cinnamon.webp")})` }} aria-hidden="true" />
        <div className={styles.citrus} style={{ backgroundImage: `url(${publicAsset("/images/drink-lab/citrus.webp")})` }} aria-hidden="true" />
        <a className={styles.downLink} href="#signature" aria-label="К авторским напиткам"><ArrowDown size={18} aria-hidden="true" /></a>
        <p className="sr-only" aria-live={playing ? "off" : "polite"} aria-atomic="true">{`${labDrinks[caption].name}, ${caption + 1} из ${labDrinks.length}`}</p>
      </div>
    </section>
  );
}
