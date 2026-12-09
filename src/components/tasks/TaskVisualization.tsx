import type { ComponentType } from 'react';
import type { VizType } from '../../data/tasksData';
import type { TaskStore } from '../../store/createTaskStore';
import {
  ConveyorViz, TankDualPumpViz, TemperatureViz, TankMixerViz,
  BottleConveyorViz, PressureViz, DualTankViz, AutoDoorViz, VizFrame,
} from './visualizations';
import type { VizProps } from './visualizations/utils';

interface TaskVisualizationProps {
  vizType: VizType;
  useTaskStore: TaskStore;
}

const VIZ: Record<VizType, ComponentType<VizProps>> = {
  conveyor: ConveyorViz,
  'tank-dual-pump': TankDualPumpViz,
  temperature: TemperatureViz,
  'tank-fill-mix-drain': TankMixerViz,
  'bottle-conveyor': BottleConveyorViz,
  'pressure-compressor': PressureViz,
  'dual-tank-transfer': DualTankViz,
  'auto-door': AutoDoorViz,
};

export function TaskVisualization({ vizType, useTaskStore }: TaskVisualizationProps) {
  const tags = useTaskStore((s) => s.tags);
  const timers = useTaskStore((s) => s.timers);
  const Viz = VIZ[vizType];

  return (
    <VizFrame>
      {Viz ? <Viz tags={tags} timers={timers} /> : <div className="p-4 text-slate-500">Vizualizasiya tapılmadı</div>}
    </VizFrame>
  );
}
