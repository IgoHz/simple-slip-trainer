import { ComponentProps, CSSProperties, memo } from 'react';
import clsx from 'clsx';
import styles from './slider.module.css';

export interface SliderProps extends Omit<ComponentProps<'input'>, 'type'> {}

function calcProgressPercent(
  value: ComponentProps<'input'>['value'],
  defaultValue: ComponentProps<'input'>['defaultValue'],
  min: ComponentProps<'input'>['min'],
  max: ComponentProps<'input'>['max']
): number {
  const numericMin = min !== undefined ? Number(min) : 0;
  const numericMax = max !== undefined ? Number(max) : 100;
  const rawValue = value ?? defaultValue ?? numericMin;
  const numericValue = Number(rawValue);

  if (
    !Number.isFinite(numericMin) ||
    !Number.isFinite(numericMax) ||
    !Number.isFinite(numericValue) ||
    numericMax <= numericMin
  ) {
    return 0;
  }

  const ratio = (numericValue - numericMin) / (numericMax - numericMin);
  return Math.min(100, Math.max(0, ratio * 100));
}

function Slider({
  className,
  style,
  min = 0,
  max = 100,
  value,
  defaultValue,
  ...restProps
}: SliderProps) {
  const progressPercent = calcProgressPercent(value, defaultValue, min, max);
  const mergedStyle = {
    '--slider-progress': `${progressPercent}%`,
    ...style
  } as CSSProperties;

  return (
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      defaultValue={defaultValue}
      style={mergedStyle}
      className={clsx(styles.slider, className)}
      {...restProps}
    />
  );
}

export default memo(Slider);
