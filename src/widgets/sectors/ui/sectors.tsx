'use client';

import clsx from 'clsx';
import { Sector } from '@/entities/sector';
import { PaddingWrapper } from '@/shared/ui';
import { useSectorsViewModel } from '../model/use-sectors-view-model';

export interface SectorsProps {
  className?: string;
}

export default function Sectors({ className }: SectorsProps) {
  const { sectors } = useSectorsViewModel();

  return (
    <PaddingWrapper
      className={clsx(
        'relative flex flex-wrap',
        'mx-1 max-[960px]:landscape:mb-1',
        'border-2 border-border bg-playfield',
        className
      )}
    >
      {sectors.map((sector) => (
        <Sector
          key={sector.position}
          position={sector.position}
          displayType={sector.displayType}
          animationDuration={sector.animationDuration}
          animationKey={sector.animationKey}
        />
      ))}
    </PaddingWrapper>
  );
}
