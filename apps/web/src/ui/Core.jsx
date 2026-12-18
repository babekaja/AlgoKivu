import React from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { art } from './assets.js';

export const Pic = ({ name, alt = '', className = '', ...props }) => (
  <img src={art[name]} alt={alt} className={className} draggable="false" {...props} />
);
export function Brand() {
  return (
    <div className="brand">
      <Pic name="logo" />
      <strong>AlgoKivu</strong>
      <span className="rays" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
export function Badge({ value }) {
  return (
    <span className="xp" key={value}>
      <Pic name="star" />
      <strong>{value} XP</strong>
    </span>
  );
}
export function Primary({ children, onClick, disabled = false, solid = false }) {
  return (
    <button
      type="button"
      className={'primary' + (solid ? ' dark' : '')}
      onClick={onClick}
      disabled={disabled}
    >
      <span>{children}</span>
      <ArrowRight weight="bold" size={25} aria-hidden="true" />
    </button>
  );
}
export function Title({ children, icon, level = 1 }) {
  const H = 'h' + level;
  return (
    <div className="title-line">
      {icon && <Pic name={icon} />}
      <H>{children}</H>
      <span className="rays" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
export function Segments({ now, total, green = false }) {
  return (
    <div
      className={'segments' + (green ? ' green' : '')}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={now}
      aria-label="Progression"
    >
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i < now ? 'filled' : ''} />
      ))}
    </div>
  );
}
