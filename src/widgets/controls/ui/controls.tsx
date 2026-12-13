'use client';

import { useCallback, useId, useState } from 'react';
import clsx from 'clsx';
import styles from './controls.module.css';
import { Divider } from '@/shared/ui';
import { ModeSelector } from '@/features/select-mode';
import { RateCounter } from '@/features/adjust-rate';
import { SequenceDelayControl } from '@/features/configure-delay';
import { Stopwatch } from '@/features/manage-stopwatch';
import { CombinationManager, MenuButton } from '@/features/manage-combinations';
import ExpandButton from './expand-button';
import ThemeToggle from './theme-toggle';

export interface ControlsProps {
  className?: string;
}

export default function Controls({ className }: ControlsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const configPanelId = useId();

  const handleExpandClick = useCallback(() => {
    setIsExpanded((prevIsExpanded) => !prevIsExpanded);
  }, []);

  const handleOpenManager = useCallback(() => {
    setIsManagerOpen(true);
  }, []);

  const handleCloseManager = useCallback(() => {
    setIsManagerOpen(false);
  }, []);

  return (
    <>
      <div className={clsx(styles.controlsRoot, className)}>
        <div className={clsx(styles.controls, isExpanded && styles.expanded)}>
          <div className={styles.brandGroup}>
            <MenuButton
              className={styles.menuButton}
              onClick={handleOpenManager}
            />
            <h1 className={styles.title} aria-label="Simple Slip Trainer">
              <span className={styles.titleCompact} aria-hidden="true">
                SST
              </span>
              <span className={styles.titleFull} aria-hidden="true">
                Simple Slip Trainer
              </span>
            </h1>
          </div>

          <div
            className={styles.executionGroup}
            role="group"
            aria-label="Training execution"
          >
            <Stopwatch labelClassName={styles.stopwatchLabel} />
            <ExpandButton
              className={styles.expandButton}
              isExpanded={isExpanded}
              ariaControls={configPanelId}
              onClick={handleExpandClick}
            />
          </div>

          <div
            id={configPanelId}
            className={styles.configGroup}
            role="group"
            aria-label="Training configuration"
          >
            <ModeSelector className={styles.modeSelector} />
            <Divider orientation="vertical" className={styles.groupDivider} />
            <RateCounter className={styles.rateCounter} />
            <Divider orientation="vertical" className={styles.groupDivider} />
            <SequenceDelayControl className={styles.delayControl} />
            <Divider orientation="vertical" className={styles.groupDivider} />
            <Divider className={styles.mobileSectionDivider} />
            <ThemeToggle
              className={styles.themeToggle}
              labelClassName={styles.themeLabel}
            />
          </div>
        </div>
      </div>
      <CombinationManager isOpen={isManagerOpen} onClose={handleCloseManager} />
    </>
  );
}
