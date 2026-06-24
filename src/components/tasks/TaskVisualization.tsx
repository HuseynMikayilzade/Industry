import type { VizType } from '../../data/tasksData';
import type { TaskSimState } from '../../store/createTaskStore';
import {
  ConveyorViz, TankDualPumpViz, TemperatureViz, TankMixerViz,
  BottleConveyorViz, PressureViz, DualTankViz, AutoDoorViz
} from './visualizations';

interface TaskVisualizationProps {
  vizType: VizType;
  useTaskStore: () => TaskSimState;
}

export function TaskVisualization({ vizType, useTaskStore }: TaskVisualizationProps) {
  const store = useTaskStore();
  
  switch (vizType) {
    case 'conveyor': return <ConveyorViz tags={store.tags} />;
    case 'tank-dual-pump': return <TankDualPumpViz tags={store.tags} />;
    case 'temperature': return <TemperatureViz tags={store.tags} />;
    case 'tank-fill-mix-drain': return <TankMixerViz tags={store.tags} />;
    case 'bottle-conveyor': return <BottleConveyorViz tags={store.tags} />;
    case 'pressure-compressor': return <PressureViz tags={store.tags} />;
    case 'dual-tank-transfer': return <DualTankViz tags={store.tags} />;
    case 'auto-door': return <AutoDoorViz tags={store.tags} />;
    default: return <div className="p-4 text-slate-500">Vizualizasiya tapılmadı</div>;
  }
}
