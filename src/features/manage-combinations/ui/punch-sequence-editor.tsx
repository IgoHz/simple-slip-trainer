'use client';

import { memo } from 'react';
import clsx from 'clsx';
import { CombinationPunch } from '@/entities/combination';
import { PunchType, SectorPosition } from '@/entities/sector';
import { Button, Icon, Select, SelectOption } from '@/shared/ui';
import {
  ALL_PUNCH_POSITIONS,
  ALL_PUNCH_TYPES,
  PUNCH_LABELS,
  PUNCH_POSITION_LABELS
} from '../config/punch';
import {
  getPunchLevel,
  isStraightPunch,
  toPunchType,
  toSectorPosition
} from '../lib/punch-helpers';
import { PunchLevel } from '../model/types';
import { usePunchSequenceEditorViewModel } from '../model/use-punch-sequence-editor-view-model';

export interface PunchSequenceEditorProps {
  punches: CombinationPunch[];
  onChange: (punches: CombinationPunch[]) => void;
  error?: string;
  className?: string;
}

const PUNCH_SELECT_OPTIONS: Array<SelectOption<SectorPosition>> =
  ALL_PUNCH_POSITIONS.map((pos) => {
    const isUpper = getPunchLevel(pos) === PunchLevel.UPPER;
    const punchType = toPunchType(pos);
    const isStraight = isStraightPunch(punchType);
    const isLeftHook =
      pos === SectorPosition.LEFT_UPPER || pos === SectorPosition.LEFT_LOWER;
    const iconName = isStraight
      ? 'arrowRight'
      : isLeftHook
        ? 'hookLeft'
        : 'hookRight';

    return {
      value: pos,
      label: PUNCH_POSITION_LABELS[pos],
      group: isUpper ? 'High / Upper (Head)' : 'Low / Lower (Body)',
      icon: <Icon iconName={iconName} className="w-3 h-3 opacity-80 shrink-0" />
    };
  });

export function PunchSequenceEditor({
  punches,
  onChange,
  error,
  className
}: PunchSequenceEditorProps) {
  const vm = usePunchSequenceEditorViewModel({ punches, onChange });

  return (
    <div className={clsx('flex flex-col gap-3', className)}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider">
          Punch Sequence ({punches.length})
        </label>
        <span className="text-[11px] text-text-secondary">
          In execution order
        </span>
      </div>

      {/* Sequence List */}
      <div
        className={clsx(
          'flex flex-col gap-1.5 p-2',
          'border-2 border-border bg-surface-secondary',
          'max-h-64 overflow-y-auto'
        )}
      >
        {punches.length === 0 ? (
          <div className="py-4 text-center text-xs text-text-secondary italic">
            No punches added yet. Tap a punch button below to start the
            sequence.
          </div>
        ) : (
          punches.map((punch, index) => {
            const position = toSectorPosition(punch);
            const level = getPunchLevel(punch);
            const isUpper = level === PunchLevel.UPPER;

            return (
              <div
                key={index}
                className={clsx(
                  'flex items-center gap-1.5 p-1.5',
                  'border border-border bg-surface',
                  'transition-colors'
                )}
              >
                <span className="w-5 text-center text-xs font-bold text-text-secondary select-none shrink-0">
                  #{index + 1}
                </span>

                {/* Level Toggle Button */}
                <Button
                  type="button"
                  className={clsx(
                    '!h-control-sm !px-2 text-xs font-bold shrink-0 flex items-center justify-center gap-1 whitespace-nowrap',
                    isUpper
                      ? '!bg-control-background !text-control-text'
                      : '!bg-control-active !border-control-active !text-control-active-text'
                  )}
                  icon={
                    <Icon
                      iconName={isUpper ? 'arrowUp' : 'arrowDown'}
                      className="w-2.5 h-2.5 shrink-0"
                    />
                  }
                  iconPosition="left"
                  label={isUpper ? 'High' : 'Low'}
                  aria-label={`Toggle level for step ${index + 1}`}
                  title={
                    isUpper
                      ? 'Upper/Head punch - Click to switch to Lower/Body'
                      : 'Lower/Body punch - Click to switch to Upper/Head'
                  }
                  onClick={() => vm.toggleLevel(index)}
                />

                {/* Custom Pixel Select Field */}
                <Select
                  value={position}
                  onChange={(newPos) => vm.updatePosition(index, newPos)}
                  options={PUNCH_SELECT_OPTIONS}
                  className="flex-1 min-w-0"
                  aria-label={`Select punch position for step ${index + 1}`}
                />

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    type="button"
                    className="!h-control-sm !w-control-sm !p-0 flex items-center justify-center text-xs"
                    icon={<Icon iconName="arrowUp" />}
                    disabled={index === 0}
                    aria-label={`Move punch ${index + 1} up`}
                    title="Move punch up"
                    onClick={() => vm.movePunchUp(index)}
                  />
                  <Button
                    type="button"
                    className="!h-control-sm !w-control-sm !p-0 flex items-center justify-center text-xs"
                    icon={<Icon iconName="arrowDown" />}
                    disabled={index === punches.length - 1}
                    aria-label={`Move punch ${index + 1} down`}
                    title="Move punch down"
                    onClick={() => vm.movePunchDown(index)}
                  />
                  <Button
                    type="button"
                    className="!h-control-sm !w-control-sm !p-0 flex items-center justify-center text-xs hover:!bg-danger-hover"
                    icon={<Icon iconName="trash" />}
                    aria-label={`Remove punch ${index + 1}`}
                    title="Remove punch"
                    onClick={() => vm.removePunch(index)}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {error && <span className="text-xs text-danger font-bold">{error}</span>}

      {/* Add Punch Controls */}
      <div className="flex flex-col gap-2.5 pt-2.5 border-t border-border/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-text-secondary">
            + Add Punch
          </span>
          <span className="text-[11px] text-text-secondary">
            Select level then punch
          </span>
        </div>

        {/* Level Selector for New Punches: 2-column grid aligned with punch buttons */}
        <div
          className="grid grid-cols-2 gap-2"
          role="group"
          aria-label="Level for new punches"
        >
          <Button
            type="button"
            className={clsx(
              '!h-control-md text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap',
              vm.selectedLevel === PunchLevel.UPPER
                ? '!bg-control-active !border-control-active !text-control-active-text'
                : 'hover:border-border-strong'
            )}
            icon={<Icon iconName="arrowUp" className="w-3 h-3 shrink-0" />}
            iconPosition="left"
            label="High (Head)"
            aria-pressed={vm.selectedLevel === PunchLevel.UPPER}
            onClick={() => vm.selectLevel(PunchLevel.UPPER)}
          />
          <Button
            type="button"
            className={clsx(
              '!h-control-md text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap',
              vm.selectedLevel === PunchLevel.LOWER
                ? '!bg-control-active !border-control-active !text-control-active-text'
                : 'hover:border-border-strong'
            )}
            icon={<Icon iconName="arrowDown" className="w-3 h-3 shrink-0" />}
            iconPosition="left"
            label="Low (Body)"
            aria-pressed={vm.selectedLevel === PunchLevel.LOWER}
            onClick={() => vm.selectLevel(PunchLevel.LOWER)}
          />
        </div>

        {/* Symmetrically Sized Punch Buttons */}
        <div className="grid grid-cols-2 gap-2 auto-rows-fr">
          {ALL_PUNCH_TYPES.map((type) => {
            const iconName = isStraightPunch(type)
              ? 'arrowRight'
              : type === PunchType.LEFT_HOOK
                ? 'hookLeft'
                : 'hookRight';
            return (
              <Button
                key={type}
                type="button"
                className="!h-control-lg !px-2.5 text-xs flex items-center justify-between text-left font-sans"
                onClick={() => vm.addPunch(type)}
                label={`+ ${PUNCH_LABELS[type]}`}
                icon={
                  <Icon
                    iconName={iconName}
                    className="w-3 h-3 opacity-80 shrink-0 ml-1"
                  />
                }
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default memo(PunchSequenceEditor);
